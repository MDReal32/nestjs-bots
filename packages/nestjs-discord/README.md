# @mdreal/nestjs-discord

[![npm version](https://img.shields.io/npm/v/@mdreal/nestjs-discord)](https://www.npmjs.com/package/@mdreal/nestjs-discord)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

> Run **Discord bots** inside **NestJS** with **[discord.js](https://discord.js.org)** — named bots, client injection, and a managed login and shutdown.

`DiscordModule` registers one or more named discord.js clients. Each client logs in while the application
bootstraps, is ready before your providers start, can be injected anywhere with `@InjectClient(name)`, and is
destroyed when the application shuts down.

> **Status:** `0.x`. This first version manages clients; event and slash-command decorators come next (see
> [Roadmap](#roadmap)).

## Installation

```bash
npm install @mdreal/nestjs-discord discord.js
```

Peer dependencies: `@nestjs/common` and `@nestjs/core` 10, 11 or 12, `discord.js` 14.22 or later, `reflect-metadata`.

## Quick start

```ts
import { Module } from "@nestjs/common";

import { DiscordModule } from "@mdreal/nestjs-discord";

@Module({
  imports: [
    DiscordModule.forRoot({
      name: "main",
      token: process.env.DISCORD_TOKEN!,
      intents: [DiscordModule.IntentBits.Guilds],
      logging: true
    })
  ]
})
export class AppModule {}
```

Inject the client and use the discord.js API directly:

```ts
import type { Client } from "discord.js";

import { Injectable } from "@nestjs/common";

import { InjectClient } from "@mdreal/nestjs-discord";

@Injectable()
export class AnnouncementsService {
  constructor(@InjectClient("main") private readonly client: Client<true>) {}

  async announce(channelId: string, content: string) {
    const channel = await this.client.channels.fetch(channelId);
    if (!channel?.isSendable()) {
      throw new Error(`channel ${channelId} cannot receive messages`);
    }
    return channel.send({ content });
  }
}
```

## Async configuration

```ts
DiscordModule.forRootAsync({
  name: "main",
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    token: config.getOrThrow("DISCORD_TOKEN"),
    intents: [DiscordModule.IntentBits.Guilds]
  })
});
```

## Multiple bots

Register each bot with its own `name`, then inject by name:

```ts
@Module({
  imports: [
    DiscordModule.forRoot({ name: "alerts", token: alertsToken, intents: [DiscordModule.IntentBits.Guilds] }),
    DiscordModule.forRoot({ name: "community", token: communityToken, intents: [DiscordModule.IntentBits.Guilds] })
  ]
})
export class AppModule {}

constructor(
  @InjectClient("alerts") private readonly alerts: Client<true>,
  @InjectClient("community") private readonly community: Client<true>
) {}
```

## Options

| Option          | Type                                            | Description                                                                                                                |
| --------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `name`          | `string`                                        | Unique bot name, used by `@InjectClient(name)` and the tokens                                                              |
| `token`         | `string`                                        | Discord bot token                                                                                                          |
| `intents`       | `ClientOptions["intents"]`                      | Gateway intents, e.g. `[DiscordModule.IntentBits.Guilds]` (`DiscordModule.IntentBits` is discord.js's `GatewayIntentBits`) |
| `clientOptions` | `Omit<ClientOptions, "intents">`                | Any other discord.js client options (partials, presence, REST, ...)                                                        |
| `logging`       | `boolean \| LoggingOptions`                     | Per-bot logging with the `DiscordBot:<name>` context; off when omitted                                                     |
| `onReady`       | `(client: Client<true>) => Awaitable<void>`     | Runs once the client is ready, before bootstrap finishes                                                                   |
| `onError`       | `(...args: ClientEvents[Events.Error]) => void` | Called when the client emits `error` and when a handler throws; without it, handler errors are logged                      |
| `syncCommands`  | `boolean`                                       | Registers the decorated application commands with Discord at bootstrap; default `true`                                     |

Privileged intents (`GuildMembers`, `GuildPresences`, `MessageContent`) must also be enabled for the application
in the Discord developer portal.

## Lifecycle

- **Bootstrap:** each registration creates its client, logs in and waits for `clientReady`, then calls `onReady`.
  A missing token, a duplicate bot name, a failed login or a failing `onReady` fails the bootstrap, and the client is
  destroyed so no gateway connection stays open.
- **Shutdown:** `app.close()`, or a signal after `app.enableShutdownHooks()`, destroys every client.

## Injection tokens

| Token                   | Decorator              | Value                          |
| ----------------------- | ---------------------- | ------------------------------ |
| `DISCORD_CLIENT(name)`  | `@InjectClient(name)`  | The ready `Client<true>`       |
| `DISCORD_OPTIONS(name)` | `@InjectOptions(name)` | The bot's `DiscordBotOptions`  |
| `DISCORD_REST(name)`    | `@InjectRest(name)`    | The client's discord.js `REST` |

## Handlers

Decorate methods of any provider; they bind to every bot at bootstrap, or to the bots named with `@Scope` /
`@Scopes`. Option and data types come from discord.js (`ChatInputApplicationCommandData`,
`ApplicationCommandOptionData`, ...).

```ts
import { type ChatInputCommandInteraction, type User, ApplicationCommandOptionType } from "discord.js";

import { Button, Ctx, CustomId, Option, SlashCommand, SubCommand, SubCommandGroup } from "@mdreal/nestjs-discord";
import { Injectable } from "@nestjs/common";

@Injectable()
export class PingCommands {
  @SlashCommand({ name: "ping", description: "Replies with pong" })
  async onPing(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply("pong");
  }

  @Button(/^confirm:/)
  onConfirm(@CustomId() customId: string) {}
}

@Injectable()
@SlashCommand({ name: "admin", description: "Admin tools", guilds: ["<guild id>"] })
export class AdminCommands {
  @SubCommandGroup({ name: "users", description: "Manage users" })
  @SubCommand({
    name: "ban",
    description: "Bans a user",
    options: [{ name: "user", description: "Who", type: ApplicationCommandOptionType.User, required: true }]
  })
  onBan(@Ctx() interaction: ChatInputCommandInteraction, @Option("user") user: User) {}
}
```

| Decorator                                                                                                                                                 | Handles                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@On(event)` / `@Once(event)`                                                                                                                             | discord.js client events; without parameter decorators, the event's arguments                                 |
| `@Hears(text \| regex)`                                                                                                                                   | Messages from users whose text equals or matches (needs the `MessageContent` intent outside DMs and mentions) |
| `@SlashCommand(options)`                                                                                                                                  | On a method: a chat input command. On a class: the parent of its `@SubCommand` methods                        |
| `@SubCommand(options)` / `@SubCommandGroup(options)`                                                                                                      | Subcommands, optionally grouped (group on the method or the class)                                            |
| `@UserCommand(options)` / `@MessageCommand(options)`                                                                                                      | Context menu commands                                                                                         |
| `@Autocomplete({ command, group?, subCommand?, option? })`                                                                                                | Autocomplete; return `ApplicationCommandOptionChoiceData[]` to respond                                        |
| `@Button(id)`, `@Modal(id)`, `@SelectMenu(id)`, `@StringSelect(id)`, `@UserSelect(id)`, `@RoleSelect(id)`, `@ChannelSelect(id)`, `@MentionableSelect(id)` | Components by `customId` (string or `RegExp`); the first matching handler runs                                |
| `@Use(...middlewares)`                                                                                                                                    | `DiscordMiddleware`s before the handler, class ones first                                                     |
| `@Scope(name)` / `@Scopes(names)`                                                                                                                         | Binds a class's handlers to those bots only                                                                   |

Parameter decorators: `@Ctx()` (the interaction, message or first event argument), `@Args()` (all event arguments),
`@Options()`, `@Option(name)`, `@CustomId()`, `@Values()`, `@Fields()`, `@Field(customId)`, `@Guild()`, `@Channel()`,
`@User()` and `@Member()`. Once a handler uses one, every parameter needs one.

- **Commands:** registered with `application.commands.set()` at bootstrap, globally or in each guild from `guilds`.
  Registration replaces the commands of each scope that has decorated commands; scopes without them are untouched.
- **Fails at bootstrap:** a command defined twice or differently in two places, `@SubCommand` without a class
  `@SlashCommand`, a parent command with options, an undecorated parameter next to decorated ones.
- **Errors:** a throwing handler goes to `onError`, or is logged with the NestJS `Logger`.
- **Readiness:** bots are ready before handlers bind, so `clientReady` has already fired; use `onReady` instead.

## Testing

[`@mdreal/nestjs-discord-testing`](../nestjs-discord-testing/README.md) runs bots without a gateway connection, on an
in-memory REST API, with simulated interactions and matchers. `waitForDiscordHandlers(client)` resolves once every
running handler of a client finished.

## License

Licensed under the [Apache License 2.0](./LICENSE).
