# @mdreal/nestjs-grammy-testing

[![npm version](https://img.shields.io/npm/v/@mdreal/nestjs-grammy-testing)](https://www.npmjs.com/package/@mdreal/nestjs-grammy-testing)
[![Downloads](https://img.shields.io/npm/dw/@mdreal/nestjs-grammy-testing)](https://www.npmjs.com/package/@mdreal/nestjs-grammy-testing)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

> Test the Telegram bots of [`@mdreal/nestjs-grammy`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy)
> without Telegram: send updates through the real bot pipeline and assert on what the bot did.

It is not a fake Telegram framework:

- **Real pipeline:** updates go through `bot.handleUpdate`, so the bot runs the same registration, discovery,
  middlewares and decorated handlers as in production.
- **No network:** Bot API calls are recorded instead of sent, so tests need no token and no network.
- **Matchers:** they describe bot behavior, for example `toHaveRepliedWithText` or `toHaveSentInlineKeyboard`.

## Installation

```bash
npm install --save-dev @mdreal/nestjs-grammy-testing @nestjs/testing
```

- **Peer dependencies:** `@mdreal/nestjs-grammy` 1 or later, and `@nestjs/testing` 10, 11 or 12.
- **For the matchers:** your test runner (Vitest, Jest, Bun or Playwright), or the standalone `expect` package.

## Register the matchers

Import your runner's entry once, from its setup file. It registers the matchers and adds their types to that
runner's `expect`.

| Runner                      | Import                                               | Where                                    |
| --------------------------- | ---------------------------------------------------- | ---------------------------------------- |
| Vitest                      | `import "@mdreal/nestjs-grammy-testing/vitest";`     | `test.setupFiles`                        |
| Jest                        | `import "@mdreal/nestjs-grammy-testing/jest";`       | `setupFilesAfterEnv`                     |
| Bun                         | `import "@mdreal/nestjs-grammy-testing/bun";`        | `preload` in `bunfig.toml`               |
| Playwright Test             | `import "@mdreal/nestjs-grammy-testing/playwright";` | a setup or fixture file                  |
| node:test, Mocha and others | `import "@mdreal/nestjs-grammy-testing/expect";`     | a setup file; needs the `expect` package |

Each entry also exports `registerGrammyMatchers`, `grammyMatchers` and the `GrammyMatcherAssertions` type, for
wiring them up by hand.

**Jest with NestJS 12:** NestJS 12 ships only as ESM, and Jest's CommonJS loader can load ESM only on Node 24.9 or
later. On Node 24.9+, run Jest with `NODE_OPTIONS=--experimental-vm-modules`, for example
`"test": "NODE_OPTIONS=--experimental-vm-modules jest"`. On Node 22, use Vitest or another ESM runner. NestJS 10
and 11 need no change.

## Mode 1: test handlers in isolation

`GrammyTestingModule.forRoot()` registers a test bot and the modules you import, nothing else. Call
`moduleRef.init()` before sending updates: that is when the handlers bind.

```ts
import type { Context } from "grammy";

import { Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

import { Command } from "@mdreal/nestjs-grammy";
import { GrammyBotTester, GrammyTestingModule } from "@mdreal/nestjs-grammy-testing";

@Injectable()
class BotHandlers {
  @Command("start")
  async onStart(ctx: Context) {
    await ctx.reply("Hello");
  }
}

@Module({ providers: [BotHandlers] })
class BotHandlersModule {}

it("handles /start", async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [GrammyTestingModule.forRoot({ imports: [BotHandlersModule] })]
  }).compile();
  await moduleRef.init();

  const tester = moduleRef.get(GrammyBotTester);
  await tester.sendCommand("start");

  expect(tester).toHaveHandledCommand("start");
  expect(tester).toHaveRepliedWithText("Hello");

  await moduleRef.close();
});
```

| Option    | Default        | Description                                                            |
| --------- | -------------- | ---------------------------------------------------------------------- |
| `imports` | `[]`           | Modules with the handlers under test                                   |
| `botName` | `"default"`    | Name of the test bot, as used by `@Scope` and the injection decorators |
| `token`   | `"test-token"` | Token of the test bot; it is never sent anywhere                       |
| `botInfo` | a test bot     | The bot's `getMe` info                                                 |
| `options` | `{}`           | Other `BotInstanceOptions`, such as `middlewares` or `conversations`   |
| `bots`    |                | Several bots, each with the options above, in place of a single bot    |

### Several bots

```ts
import { GrammyBotTester, GrammyTestingModule, getGrammyBotTesterToken } from "@mdreal/nestjs-grammy-testing";

const moduleRef = await Test.createTestingModule({
  imports: [
    GrammyTestingModule.forRoot({
      imports: [BotHandlersModule],
      bots: [{ botName: "main" }, { botName: "support" }]
    })
  ]
}).compile();
await moduleRef.init();

const support = moduleRef.get<GrammyBotTester>(getGrammyBotTesterToken("support"));
```

### Overriding providers

Handlers are normal Nest providers, so the standard `@nestjs/testing` overrides apply:

```ts
const moduleRef = await Test.createTestingModule({
  imports: [GrammyTestingModule.forRoot({ imports: [BotHandlersModule] })]
})
  .overrideProvider(GreetingService)
  .useValue({ getGreeting: () => "Overridden" })
  .compile();
```

## Mode 2: test the real `AppModule`

`GrammyTesting.create(moduleRef, { botName })` attaches to a bot that your `AppModule` registered with
`TelegramModule`. It replaces the bot's Bot API with a recorder, captures contexts, and initializes the module if
needed. Apply provider overrides before `compile()`.

```ts
import { Test } from "@nestjs/testing";

import { GrammyTesting } from "@mdreal/nestjs-grammy-testing";

it("handles /start through AppModule", async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(GreetingService)
    .useValue({ getGreeting: () => "Welcome" })
    .compile();

  const tester = await GrammyTesting.create(moduleRef, { botName: "main" });
  await tester.sendCommand("/start");

  expect(tester).toHaveSentMessageWithText(/welcome/i);
  await moduleRef.close();
});
```

## Sending updates

Each method resolves once the bot handled the update.

| Method                                   | Sends                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `sendCommand(command, { args, ... })`    | A command message; `"start"` and `"/start"` are the same               |
| `sendMessage(text, { user, chat, ... })` | A text message                                                         |
| `sendCallbackQuery(data, { ... })`       | An inline keyboard button press with that `callback_data`              |
| `sendUpdate(update)`                     | Any `Update`, e.g. built with `createMessageUpdate` or written by hand |

Every method also accepts `updateId`, `messageId`, `date`, `user` and `chat`.

```ts
import { createMessageUpdate } from "@mdreal/nestjs-grammy-testing";

await tester.sendMessage("hello", { user: { id: 99, username: "alice" } });
await tester.sendUpdate(createMessageUpdate({ text: "ping", chat: { id: -100 } }));
```

## Matchers

```ts
expect(tester).toHaveHandledCommand("start");
expect(tester).toHaveSentMessageWithText(/hello/i);
expect(tester).toHaveSentMessageToChat(123);
expect(tester).toHaveSentInlineKeyboard();
expect(tester).toHaveAnsweredCallbackQueryWithText("Kept");
```

| Group               | Matchers                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Handled updates     | `toHaveHandledUpdate`, `toHaveHandledCommand`, `toHaveHandledMessage`, `toHaveHandledCallbackQuery`, `toHaveHandledEvent`, `toHaveEvent`, `toHaveEventCount` |
| Messages            | `toHaveSentMessage`, `toHaveSentMessageWithText`, `toHaveSentMessageToChat`, `toHaveSentMessageMatching`, `toHaveSentMessagesCount`                          |
| Replies             | `toHaveReplied`, `toHaveRepliedWithText`, `toHaveRepliedToMessage`                                                                                           |
| Edits               | `toHaveEditedMessage`, `toHaveEditedMessageText`, `toHaveEditedMessageReplyMarkup`, `toHaveEditedMessageCaption`                                             |
| Callback queries    | `toHaveAnsweredCallbackQuery`, `toHaveAnsweredCallbackQueryWithText`, `toHaveAnsweredCallbackQueryWithAlert`, `toHaveAnsweredCallbackQueryWithoutAlert`      |
| Keyboards           | `toHaveSentInlineKeyboard`, `toHaveSentReplyKeyboard`, `toHaveRemovedKeyboard`, `toHaveSentButtonWithText`, `toHaveSentButtonWithCallbackData`               |
| Media               | `toHaveSentPhoto`, `toHaveSentPhotoWithCaption`, `toHaveSentDocument`, `toHaveSentVideo`, `toHaveSentAudio`, `toHaveSentVoice`, `toHaveSentMediaGroup`       |
| Chat and moderation | `toHaveSentChatAction`, `toHaveSentTypingAction`, `toHaveDeletedMessage`, `toHavePinnedMessage`, `toHaveUnpinnedMessage`                                     |
| Any Bot API call    | `toHaveCalledTelegramApi(method)`, `toHaveCalledTelegramApiWith(method, partialPayload)`                                                                     |

## Inspecting

- `tester.lastContext`, `tester.lastUpdate`: the last grammY context and update, captured before the handlers run.
- `tester.events`, `tester.errors`: what the updates contained, and the errors the handlers threw.
- `tester.api`: every recorded Bot API call, for debugging. Prefer the matchers in assertions.
- `tester.clear()`: forgets the recorded calls and contexts between tests.

## Limitations

- **Bot API results:** recorded calls return simple defaults, not real Telegram responses.
- **Updates:** the factories build minimal valid updates, not complete Telegram fixtures.
- **Webhooks:** the HTTP layer is not tested; updates go straight to `bot.handleUpdate`.
- **Plugins:** conversation and session plugins work if your bot configures them, but there are no fixtures for
  them.

## License

Licensed under the [Apache License 2.0](./LICENSE).
