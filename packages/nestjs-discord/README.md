# @mdreal/nestjs-discord

[![npm version](https://img.shields.io/npm/v/@mdreal/nestjs-discord)](https://www.npmjs.com/package/@mdreal/nestjs-discord)
[![Downloads](https://img.shields.io/npm/dw/@mdreal/nestjs-discord)](https://www.npmjs.com/package/@mdreal/nestjs-discord)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

> Discord bots for NestJS, built on [discord.js](https://discord.js.org): slash commands, components and events as
> decorated methods of your providers.

`DiscordModule` creates a discord.js `Client` for each registration and logs it in during bootstrap, so the client
is ready before your providers start. It then binds your decorated handlers, registers your application commands
with Discord, and destroys the clients when the application shuts down.

Option and data types are discord.js's own (`ChatInputApplicationCommandData`, `ClientEvents` and others), so
everything you know from discord.js applies.

> **Status:** `0.x`. The API can change between minor versions.

## Installation

```bash
npm install @mdreal/nestjs-discord discord.js
```

Peer dependencies: `discord.js` 14.22 or later, `@nestjs/common` and `@nestjs/core` 10, 11 or 12, and
`reflect-metadata`.

## Quick start

```ts
import { Module } from "@nestjs/common";

import { DiscordModule } from "@mdreal/nestjs-discord";

import { PingCommands } from "./ping.commands";

@Module({
  imports: [
    DiscordModule.forRoot({
      name: "main",
      token: process.env.DISCORD_TOKEN!,
      intents: [DiscordModule.IntentBits.Guilds],
      logging: true
    })
  ],
  providers: [PingCommands]
})
export class AppModule {}
```

```ts
import type { ChatInputCommandInteraction } from "discord.js";

import { Injectable } from "@nestjs/common";

import { Ctx, SlashCommand } from "@mdreal/nestjs-discord";

@Injectable()
export class PingCommands {
  @SlashCommand({ name: "ping", description: "Replies with pong" })
  async onPing(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply("pong");
  }
}
```

At bootstrap `/ping` is registered with Discord, and from then on every `/ping` calls `onPing`.
`DiscordModule.IntentBits` is discord.js's `GatewayIntentBits`, so you don't need a separate import.

## Commands

### Slash commands and subcommands

On a method, `@SlashCommand` is a command on its own. On a class, it is the parent of the class's `@SubCommand`
methods. `@SubCommandGroup` groups subcommands, either for a single method or for a whole class.

```ts
import { ApplicationCommandOptionType, type ChatInputCommandInteraction, MessageFlags, type User } from "discord.js";

import { Injectable } from "@nestjs/common";

import { Ctx, Option, SlashCommand, SubCommand, SubCommandGroup } from "@mdreal/nestjs-discord";

@Injectable()
@SlashCommand({ name: "admin", description: "Admin tools", guilds: [process.env.ADMIN_GUILD_ID!] })
export class AdminCommands {
  @SubCommandGroup({ name: "users", description: "Manage users" })
  @SubCommand({
    name: "ban",
    description: "Bans a user",
    options: [{ name: "user", description: "Who", type: ApplicationCommandOptionType.User, required: true }]
  })
  async onBan(@Ctx() interaction: ChatInputCommandInteraction, @Option("user") user: User) {
    await interaction.reply({ content: `Banned ${user.username}`, flags: MessageFlags.Ephemeral });
  }
}
```

This defines `/admin users ban <user>`, registered only in the `guilds` you list.

### Context menu commands and autocomplete

```ts
import type { AutocompleteInteraction, UserContextMenuCommandInteraction } from "discord.js";

import { Autocomplete, Ctx, UserCommand } from "@mdreal/nestjs-discord";

@Injectable()
export class ProfileCommands {
  @UserCommand({ name: "Show profile" })
  async onShowProfile(@Ctx() interaction: UserContextMenuCommandInteraction) {
    await interaction.reply(`Profile of ${interaction.targetUser.username}`);
  }

  @Autocomplete({ command: "search", option: "query" })
  suggest(@Ctx() interaction: AutocompleteInteraction) {
    const typed = interaction.options.getFocused();
    return ["apple", "banana", "cherry"].filter(name => name.startsWith(typed)).map(name => ({ name, value: name }));
  }
}
```

An autocomplete handler that returns choices responds with them. It can also call `interaction.respond()` itself.

### Registration

- **When:** at bootstrap, with `application.commands.set()`, either globally or in each guild listed in `guilds`.
- **Scope:** registration replaces the commands of each scope that has decorated commands. Scopes without decorated
  commands are left alone.
- **Turning it off:** pass `syncCommands: false` to register commands some other way.
- **Bootstrap fails** on a command defined twice, or differently in two places, on a `@SubCommand` without a class
  `@SlashCommand`, and on a parent command with its own options.

## Components

Components are matched by `customId`, either a string (exact) or a `RegExp`. The first matching handler runs.

```ts
import {
  type ButtonInteraction,
  MessageFlags,
  type ModalSubmitInteraction,
  type StringSelectMenuInteraction
} from "discord.js";

import { Button, Ctx, CustomId, Field, Modal, StringSelect, Values } from "@mdreal/nestjs-discord";

@Injectable()
export class OrderComponents {
  @Button(/^order:confirm:/)
  async onConfirm(@Ctx() interaction: ButtonInteraction, @CustomId() customId: string) {
    const orderId = customId.split(":")[2];
    await interaction.update({ content: `Order ${orderId} confirmed`, components: [] });
  }

  @StringSelect("order:size")
  async onSize(@Ctx() interaction: StringSelectMenuInteraction, @Values() values: string[]) {
    await interaction.reply({ content: `Size: ${values[0]}`, flags: MessageFlags.Ephemeral });
  }

  @Modal("order:note")
  async onNote(@Ctx() interaction: ModalSubmitInteraction, @Field("note") note: string) {
    await interaction.reply({ content: `Saved: ${note}`, flags: MessageFlags.Ephemeral });
  }
}
```

| Decorator                                                                                                 | Matches                  |
| --------------------------------------------------------------------------------------------------------- | ------------------------ |
| `@Button(id)`                                                                                             | Button clicks            |
| `@StringSelect(id)`, `@UserSelect(id)`, `@RoleSelect(id)`, `@ChannelSelect(id)`, `@MentionableSelect(id)` | That kind of select menu |
| `@SelectMenu(id)`                                                                                         | Any kind of select menu  |
| `@Modal(id)`                                                                                              | Modal submissions        |

## Events and messages

```ts
import type { GuildMember, Message } from "discord.js";

import { Ctx, Hears, On } from "@mdreal/nestjs-discord";

@Injectable()
export class CommunityEvents {
  @On("guildMemberAdd")
  async onJoin(member: GuildMember) {
    await member.send("Welcome to the server!");
  }

  @Hears(/^!ping$/)
  async onPing(@Ctx() message: Message) {
    await message.reply("pong");
  }
}
```

- **`@On(event)` and `@Once(event)`:** take any discord.js client event. `@Once` handles only the first time it is
  emitted. Without parameter decorators, a handler gets the event's arguments.
- **`@Hears(text | regex)`:** handles messages whose content equals the string or matches the pattern. Messages
  from bots are ignored.
- **Intents for messages:** handling messages needs the `GuildMessages` or `DirectMessages` intent. Reading their
  content in guilds also needs `MessageContent`, except for messages that mention the bot.
- **Privileged intents:** `GuildMembers`, `GuildPresences` and `MessageContent` must also be enabled in the Discord
  developer portal.
- **The ready event:** bots are ready before handlers bind, so `clientReady` has already fired. Use the `onReady`
  option instead.

## Parameters

A handler without parameter decorators gets the interaction, or the event's arguments. To choose the arguments,
use parameter decorators. Once a handler uses one, every parameter needs one.

| Decorator                     | Injects                                                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `@Ctx()`                      | The interaction, the message, or the event's first argument                                                      |
| `@Args()`                     | All the event's arguments                                                                                        |
| `@Options()`, `@Option(name)` | Slash command options by name, including subcommand options. Users, roles, channels and attachments are resolved |
| `@CustomId()`                 | The component's or modal's `customId`                                                                            |
| `@Values()`                   | The values chosen in a select menu                                                                               |
| `@Fields()`, `@Field(id)`     | Modal fields by `customId`                                                                                       |
| `@Guild()`, `@Channel()`      | Where it happened                                                                                                |
| `@User()`, `@Member()`        | Who did it: the interaction's user or the message's author, and their guild member                               |

## Middlewares and scopes

```ts
import type { BaseInteraction } from "discord.js";

import { type DiscordMiddleware, Scope, Use } from "@mdreal/nestjs-discord";

const staffOnly: DiscordMiddleware<BaseInteraction> = async (interaction, next) => {
  if (interaction.inCachedGuild() && interaction.member.permissions.has("ManageGuild")) {
    await next();
  }
};

@Injectable()
@Scope("main")
@Use(staffOnly)
export class StaffCommands {}
```

- **`@Use(...middlewares)`:** the middlewares run before the handler, the class's first. A middleware that does not
  call `next()` stops the handler.
- **`@Scope(name)` and `@Scopes(names)`:** bind a class's handlers to those bots only. A class without them binds to
  every bot.

`@Scope`, `@Scopes`, `@Hears`, `@Use`, `@Ctx` and `@Args` come from
[`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots) and work the same as in the
Telegram module.

## Multiple bots and async configuration

```ts
@Module({
  imports: [
    DiscordModule.forRoot({ name: "alerts", token: alertsToken, intents: [DiscordModule.IntentBits.Guilds] }),
    DiscordModule.forRootAsync({
      name: "community",
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        token: config.getOrThrow("DISCORD_COMMUNITY_TOKEN"),
        intents: [DiscordModule.IntentBits.Guilds, DiscordModule.IntentBits.GuildMembers]
      })
    })
  ]
})
export class AppModule {}
```

## Injection

| Decorator              | Token                   | Value                          |
| ---------------------- | ----------------------- | ------------------------------ |
| `@InjectClient(name)`  | `DISCORD_CLIENT(name)`  | The ready `Client<true>`       |
| `@InjectRest(name)`    | `DISCORD_REST(name)`    | The client's discord.js `REST` |
| `@InjectOptions(name)` | `DISCORD_OPTIONS(name)` | The bot's `DiscordBotOptions`  |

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

## Options

| Option          | Type                                            | Description                                                                      |
| --------------- | ----------------------------------------------- | -------------------------------------------------------------------------------- |
| `name`          | `string`                                        | Unique bot name, used by the injection decorators and `@Scope`                   |
| `token`         | `string`                                        | Bot token from the Discord developer portal                                      |
| `intents`       | `ClientOptions["intents"]`                      | Gateway intents, e.g. `[DiscordModule.IntentBits.Guilds]`                        |
| `clientOptions` | `Omit<ClientOptions, "intents">`                | Any other discord.js client options: partials, presence, REST and so on          |
| `syncCommands`  | `boolean`                                       | Register the decorated commands with Discord at bootstrap; `true` by default     |
| `logging`       | `boolean \| LoggingOptions`                     | Logs with the `DiscordBot:<name>` context; off when omitted                      |
| `onReady`       | `(client: Client<true>) => Awaitable<void>`     | Runs once the client is ready, before bootstrap finishes                         |
| `onError`       | `(...args: ClientEvents[Events.Error]) => void` | Client `error` events and errors thrown by handlers; without it, they are logged |

## Lifecycle

- **Bootstrap:** each bot logs in, waits for `clientReady` and runs `onReady`. Then the handlers bind and the
  commands are registered.
- **Failures:** bootstrap fails on a missing token, a duplicate bot name, a failed login or a throwing `onReady`.
  The client is destroyed, so no gateway connection stays open.
- **Shutdown:** `app.close()` destroys every client, and so does a signal once `app.enableShutdownHooks()` is on.

## Testing

[`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing) runs
your bots without a gateway connection. It provides an in-memory REST API, simulated interactions and matchers such
as `toHaveReplied`.

To wait in your own tests, `waitForDiscordHandlers(client)` resolves once all of a client's running handlers have
finished.

## License

Licensed under the [Apache License 2.0](./LICENSE).
