# @mdreal/nestjs-discord-testing

[![npm version](https://img.shields.io/npm/v/@mdreal/nestjs-discord-testing)](https://www.npmjs.com/package/@mdreal/nestjs-discord-testing)
[![Downloads](https://img.shields.io/npm/dw/@mdreal/nestjs-discord-testing)](https://www.npmjs.com/package/@mdreal/nestjs-discord-testing)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

> Test the Discord bots of [`@mdreal/nestjs-discord`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord)
> without Discord: simulate slash commands, components, messages and events, and assert on what the bot sent.

Each test bot has a ready discord.js client that never connects to the gateway. Its REST calls go to an in-memory
Discord API, which records them.

Test bots use the same tokens, registry and decorator binder as `DiscordModule`. Handlers, middlewares,
`@InjectClient(name)` and command registration therefore run exactly as in production, and no token or network is
needed.

> **Status:** `0.x`. The API can change between minor versions.

## Installation

```bash
npm install --save-dev @mdreal/nestjs-discord-testing @nestjs/testing
```

- **Peer dependencies:** `@mdreal/nestjs-discord`, `discord.js` 14.22 or later, and `@nestjs/testing` 10, 11 or 12.
- **For the matchers:** Vitest, or the standalone `expect` package.

## Register the matchers

Import your runner's entry once, from its setup file. It registers the matchers and adds their types to that
runner's `expect`.

| Runner        | Import                                            | Where                                    |
| ------------- | ------------------------------------------------- | ---------------------------------------- |
| Vitest        | `import "@mdreal/nestjs-discord-testing/vitest";` | `test.setupFiles`                        |
| Jest          | `import "@mdreal/nestjs-discord-testing/jest";`   | `setupFilesAfterEnv`                     |
| Bun           | `import "@mdreal/nestjs-discord-testing/bun";`    | `preload` in `bunfig.toml`               |
| Other runners | `import "@mdreal/nestjs-discord-testing/expect";` | a setup file; needs the `expect` package |

**Jest with NestJS 12:** NestJS 12 ships only as ESM, and Jest's CommonJS loader can load ESM only on Node 24.9 or
later. On Node 24.9+, run Jest with `NODE_OPTIONS=--experimental-vm-modules`. On Node 22, use Vitest.

## Mode 1: test handlers in isolation

`DiscordTestingModule.forRoot()` registers test bots and the modules you import, nothing else.

```ts
import type { ChatInputCommandInteraction } from "discord.js";

import { Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

import { Ctx, SlashCommand } from "@mdreal/nestjs-discord";
import { DiscordBotTester, DiscordTestingModule } from "@mdreal/nestjs-discord-testing";

@Injectable()
class PingCommand {
  @SlashCommand({ name: "ping", description: "Replies with pong" })
  async ping(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply("pong");
  }
}

@Module({ providers: [PingCommand] })
class CommandsModule {}

it("replies to /ping", async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [DiscordTestingModule.forRoot({ imports: [CommandsModule] })]
  }).compile();
  await moduleRef.init();

  const tester = moduleRef.get(DiscordBotTester);
  await tester.slashCommand("ping");

  expect(tester).toHaveReplied("pong");
  expect(tester).toHaveRegisteredCommands(["ping"]);
  await moduleRef.close();
});
```

- **Without `bots`:** one bot named `"default"` is registered.
- **With `bots`:** each entry is `{ name, botUser?, applicationId?, ...DiscordBotOptions }`. Every field except
  `name` is optional.
- **Testers:** each bot's tester is provided as `DISCORD_TESTER(name)`, and the first bot's also as
  `DiscordBotTester`.

## Mode 2: test the real `AppModule`

`overrideDiscordBots` turns the bots your `AppModule` registers with `DiscordModule` into test bots. They keep
their options and handlers, but never connect to Discord. Apply your own provider overrides to the same builder.

```ts
import { Test } from "@nestjs/testing";

import { getDiscordTester, overrideDiscordBots } from "@mdreal/nestjs-discord-testing";

const moduleRef = await overrideDiscordBots(Test.createTestingModule({ imports: [AppModule] }), "main").compile();
await moduleRef.init();

const tester = getDiscordTester(moduleRef, "main");
```

## Simulating

Each method resolves once every handler it triggered has finished. Events come from the tester's default guild,
channel and user (`tester.guildId`, `tester.channelId` and `tester.user`). To change them, pass
`{ user, guildId, channelId }`; use `guildId: null` for a DM.

| Method                                             | Simulates                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| `slashCommand(path, { options })`                  | A slash command, e.g. `"admin users ban"` with `{ user: { username: "bob" } }` |
| `autocomplete(path, { name, value }, { options })` | An autocomplete request while the user types in option `name`                  |
| `userCommand(name, targetUser)`                    | A user context menu command                                                    |
| `messageCommand(name, targetMessage)`              | A message context menu command                                                 |
| `button(customId)`                                 | A button click                                                                 |
| `selectMenu(customId, values, { componentType })`  | A select menu choice; a string select by default                               |
| `modal(customId, { [fieldId]: value })`            | A modal submission with text inputs                                            |
| `message(content, { message })`                    | A user message (`messageCreate`)                                               |
| `emit(event, ...args)`                             | Any client event                                                               |

Slash command options are checked against the command's registered definition:

- **Object options:** user, role, channel, mentionable and attachment options take IDs or partial API objects. The
  tester completes them and resolves them, as Discord would.
- **Undeclared options:** an option the command does not declare throws.

```ts
await tester.slashCommand("admin users ban", { options: { user: { username: "bob" } } });
await tester.button("order:confirm:42", { user: { username: "alice" } });
await tester.message("!ping", { guildId: null });
```

## Matchers

| Matcher                                     | Passes when the bot...                                    |
| ------------------------------------------- | --------------------------------------------------------- |
| `toHaveReplied(content?)`                   | replied to an interaction, or to a message with `reply()` |
| `toHaveRepliedEphemerally(content?)`        | replied with an ephemeral message                         |
| `toHaveDeferred()`                          | deferred a reply or an update                             |
| `toHaveEditedReply(content?)`               | edited the interaction's reply                            |
| `toHaveFollowedUp(content?)`                | sent a follow-up                                          |
| `toHaveUpdatedMessage(content?)`            | updated a component's message                             |
| `toHaveShownModal(customId?)`               | showed a modal                                            |
| `toHaveRespondedWithChoices(choices?)`      | answered autocomplete                                     |
| `toHaveSentMessage(content?)`               | sent a channel message                                    |
| `toHaveSentMessageTo(channelId, content?)`  | sent a message to that channel                            |
| `toHaveSentEmbed(partialEmbed)`             | sent any message with a matching embed                    |
| `toHaveRegisteredCommands(names, guildId?)` | registered exactly these commands, globally or in a guild |
| `toHaveCalledRest(method, route)`           | called a REST route (string or `RegExp`)                  |
| `toHaveFailed(message?)`                    | had a handler throw                                       |

`content` and `message` are a string (exact) or a `RegExp`.

## Inspecting

- `tester.outgoing`: every message the bot sent, whichever way: interaction responses, follow-ups, reply edits and
  channel messages.
- `tester.interactionResponses`: every interaction response body.
- `tester.errors`: the errors that handlers threw.
- `tester.client`: the bot's discord.js client.
- `tester.rest`: the in-memory API, with `calls`, `callsFor(method, route)` and `registeredCommands(guildId?)`.
- `tester.settle()`: waits for running handlers, e.g. after you emit events on `tester.client` yourself.
- `tester.reset()`: forgets the recorded calls and errors between tests. Registered commands stay.

## The in-memory REST API

It answers these requests:

- command registration;
- interaction responses, follow-ups, reply edits and deletes;
- channel messages.

Any other route answers `404` until you add a responder. A responder returns the response body, or `undefined` to
pass:

```ts
tester.rest.respond(call =>
  call.method === "GET" && call.route === "/users/42" ? { id: "42", username: "x" } : undefined
);
```

## Limitations

- **Gateway:** there is none. Guilds, channels and users exist only when an event or simulation brings them in.
- **REST:** routes beyond those listed above need a responder.
- **discord.js versions:** test clients feed events through discord.js's internal managers. A discord.js release
  that changes them can break the testing package before it breaks your bot.

## License

Licensed under the [Apache License 2.0](./LICENSE).
