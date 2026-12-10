<h1 align="center">@mdreal/nestjs-grammy-testing</h1>

<p align="center">
  <b>Test your NestJS Telegram bots without Telegram.</b><br>
  Send updates through the real grammY pipeline of <code>@mdreal/nestjs-grammy</code>,<br>
  and assert on what the bot did with matchers that read like the behavior you expect.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-grammy-testing"><img alt="npm version" src="https://img.shields.io/npm/v/@mdreal/nestjs-grammy-testing?color=cb3837&label=npm"></a>
  <a href="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-grammy-testing"><img alt="Downloads" src="https://img.shields.io/npm/dw/@mdreal/nestjs-grammy-testing?color=555"></a>
  <img alt="Vitest, Jest, Bun, Playwright, node:test" src="https://img.shields.io/badge/runners-Vitest%20%7C%20Jest%20%7C%20Bun%20%7C%20Playwright%20%7C%20node%3Atest-6e9f18">
  <img alt="Node.js" src="https://img.shields.io/node/v/@mdreal/nestjs-grammy-testing?color=5fa04e">
  <a href="./LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-2ea44f"></a>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#test-the-real-appmodule"><b>Real AppModule</b></a> ·
  <a href="#sending-updates"><b>Sending updates</b></a> ·
  <a href="#matchers"><b>Matchers</b></a> ·
  <a href="#troubleshooting"><b>Troubleshooting</b></a> ·
  <a href="https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy"><b>nestjs-grammy</b></a>
</p>

## Features

|                          |                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| **The real pipeline**    | Updates go through `bot.handleUpdate`, so registration, discovery, middlewares and handlers run as in production. |
| **No token, no network** | Bot API calls are recorded instead of sent.                                                                       |
| **Two ways in**          | Test a few handlers in isolation, or attach to the bots of your real `AppModule`.                                 |
| **Behavior matchers**    | `toHaveRepliedWithText`, `toHaveSentInlineKeyboard`, `toHaveAnsweredCallbackQuery` and 39 more.                   |
| **Any test runner**      | One import for Vitest, Jest, Bun or Playwright, and the standalone `expect` for node:test, Mocha and others.      |
| **Several bots**         | One tester per bot, found by name.                                                                                |

## Quick start

### 1. Install

```bash
npm install --save-dev @mdreal/nestjs-grammy-testing @nestjs/testing
```

It needs `@mdreal/nestjs-grammy` 1 or later, `@nestjs/testing` 10, 11 or 12, and your test runner, or the
standalone `expect` package.

For the grammY 2.0 preview, install both packages from the `next` dist-tag and grammY from JSR (see the [migration guide](https://github.com/MDReal32/nestjs-bots/blob/next/MIGRATION.md) for the registry setup and test changes):

```bash
# npm
npm install -D @mdreal/nestjs-grammy-testing@next
npm install @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8

# yarn
yarn add -D @mdreal/nestjs-grammy-testing@next
yarn add @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8

# pnpm
pnpm add -D @mdreal/nestjs-grammy-testing@next
pnpm add @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8

# bun
bun add -D @mdreal/nestjs-grammy-testing@next
bun add @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8
```

### 2. Register the matchers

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

### 3. Write a test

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
    await ctx.send("Hello");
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

<details>
<summary><b><code>GrammyTestingModule.forRoot()</code> options</b></summary>

| Option    | Default        | Description                                                            |
| --------- | -------------- | ---------------------------------------------------------------------- |
| `imports` | `[]`           | Modules with the handlers under test                                   |
| `botName` | `"default"`    | Name of the test bot, as used by `@Scope` and the injection decorators |
| `token`   | `"test-token"` | Token of the test bot; it is never sent anywhere                       |
| `botInfo` | a test bot     | The bot's `getMe` info                                                 |
| `options` | `{}`           | Other `BotInstanceOptions`, such as `middlewares` or `conversations`   |
| `bots`    |                | Several bots, each with the options above, in place of a single bot    |

</details>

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

## Test the real `AppModule`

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

<details>
<summary><b>All matchers</b></summary>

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

</details>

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

## Troubleshooting

<details>
<summary><b>Jest fails with <i>Must use import to load ES Module</i></b></summary>

NestJS 12 ships only as ESM, and Jest's CommonJS loader can load ESM only on Node 24.9 or later. On Node 24.9+, run
Jest with `NODE_OPTIONS=--experimental-vm-modules`, for example
`"test": "NODE_OPTIONS=--experimental-vm-modules jest"`. On Node 22, use Vitest or another ESM runner. NestJS 10 and
11 need no change.

</details>

<details>
<summary><b>The matchers don't exist, or TypeScript doesn't know them</b></summary>

The runner's entry isn't loaded. Import it from a file your runner loads before the tests, such as Vitest's
`setupFiles` or Jest's `setupFilesAfterEnv`, and make sure that file is part of your TypeScript project.

</details>

<details>
<summary><b>An update is sent, but no handler runs</b></summary>

The handlers bind in `moduleRef.init()`. Call it before sending updates. `GrammyTesting.create()` calls it for you, unless
you pass `init: false`.

</details>

## Packages

| Package                                                                                                                 | For                                    |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`@mdreal/nestjs-grammy`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy)                   | Telegram bots                          |
| **`@mdreal/nestjs-grammy-testing`**                                                                                     | Testing Telegram bots (this package)   |
| [`@mdreal/nestjs-discord`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord)                 | Discord bots                           |
| [`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing) | Testing Discord bots                   |
| [`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots)                       | The shared core, for adding a platform |

## Contributing

Bug reports, ideas and pull requests are welcome in the
[monorepo](https://github.com/MDReal32/nestjs-bots): open an
[issue](https://github.com/MDReal32/nestjs-bots/issues/new) first to discuss a larger change.

## License

[Apache License 2.0](./LICENSE). Copyright © 2025 [MDReal](https://github.com/MDReal32).
