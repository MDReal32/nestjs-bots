# @mdreal/nestjs-discord-testing

Testing utilities for [`@mdreal/nestjs-discord`](../nestjs-discord/README.md). Bots run without connecting to
Discord: each test bot has a ready discord.js client whose REST calls go to an in-memory Discord API that records
them. The tester simulates interactions, messages and events, waits for the handlers, and matchers check what the
bot sent.

Handlers, middlewares and `@InjectClient(name)` work exactly as in production: test bots use the same tokens,
registry and decorator binder as `DiscordModule`.

## Installation

```bash
npm install --save-dev @mdreal/nestjs-discord-testing
```

Peer dependencies: `@mdreal/nestjs-discord`, `@nestjs/testing`, `discord.js`, and `vitest` or `expect` for matchers.

## Matchers

Register them once, in your test runner's setup file:

| Runner         | Setup file entry                        |
| -------------- | --------------------------------------- |
| Vitest         | `@mdreal/nestjs-discord-testing/vitest` |
| Jest           | `@mdreal/nestjs-discord-testing/jest`   |
| Bun            | `@mdreal/nestjs-discord-testing/bun`    |
| `expect` alone | `@mdreal/nestjs-discord-testing/expect` |

Each entry also adds the matcher types to that runner's `expect`.

## Mode 1: test handlers in isolation

```ts
import type { ChatInputCommandInteraction } from "discord.js";

import { Ctx, SlashCommand } from "@mdreal/nestjs-discord";
import { DiscordBotTester, DiscordTestingModule } from "@mdreal/nestjs-discord-testing";
import { Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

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
  await moduleRef.close();
});
```

Without `bots`, one bot named `"default"` is registered. Pass `bots: [{ name, botUser, applicationId, ...options }]`
for others; every `DiscordBotOptions` field is optional. Each bot's tester is exported as `DISCORD_TESTER(name)`,
and the first one as `DiscordBotTester`.

## Mode 2: test the real `AppModule`

`overrideDiscordBots` turns the bots your `AppModule` registers with `DiscordModule` into test bots. They keep their
options and handlers but never connect to Discord.

```ts
import { getDiscordTester, overrideDiscordBots } from "@mdreal/nestjs-discord-testing";

const moduleRef = await overrideDiscordBots(Test.createTestingModule({ imports: [AppModule] }), "main").compile();
await moduleRef.init();

const tester = getDiscordTester(moduleRef, "main");
```

## Simulating

Every method resolves once all handlers it triggered finished. Events come from the tester's default guild,
channel and user (`tester.guildId`, `tester.channelId`, `tester.user`); pass `{ user, guildId, channelId }` to
change them, and `guildId: null` for a DM.

| Method                                             | Simulates                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| `slashCommand(path, { options })`                  | A slash command, e.g. `"admin users ban"` with `{ user: { username: "bob" } }` |
| `autocomplete(path, { name, value }, { options })` | An autocomplete request while the user types `name`                            |
| `userCommand(name, targetUser)`                    | A user context menu command                                                    |
| `messageCommand(name, targetMessage)`              | A message context menu command                                                 |
| `button(customId)`                                 | A button click                                                                 |
| `selectMenu(customId, values, { componentType })`  | A select menu choice (string select by default)                                |
| `modal(customId, { [fieldId]: value })`            | A modal submission with text inputs                                            |
| `message(content, { message })`                    | A user message (`messageCreate`)                                               |
| `emit(event, ...args)`                             | Any client event                                                               |

Slash command options are typed by the command's registered definition: values of user, role, channel,
mentionable and attachment options can be IDs or partial API objects, which the tester completes and resolves.
An option the command does not declare throws.

## Inspecting

- `tester.outgoing`: every message the bot sent (interaction responses, follow-ups, reply edits, channel messages).
- `tester.interactionResponses`: every interaction response body.
- `tester.errors`: errors thrown by handlers.
- `tester.rest.calls`, `tester.rest.callsFor(method, route)`, `tester.rest.registeredCommands(guildId?)`.
- `tester.reset()`: forgets calls and errors between tests.

The REST API answers command registration, interaction responses, follow-ups, reply edits, deletes and channel
messages. Any other route answers `404` until you add a responder:

```ts
tester.rest.respond(call =>
  call.method === "GET" && call.route === "/users/42" ? { id: "42", username: "x" } : undefined
);
```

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
| `toHaveRegisteredCommands(names, guildId?)` | registered exactly these commands                         |
| `toHaveCalledRest(method, route)`           | called a REST route (string or `RegExp`)                  |
| `toHaveFailed(message?)`                    | had a handler throw                                       |

`content` and `message` are a string (exact) or a `RegExp`.

## License

Licensed under the [Apache License 2.0](./LICENSE).
