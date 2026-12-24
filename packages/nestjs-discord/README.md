<h1 align="center">@mdreal/nestjs-discord</h1>

<p align="center">
  <b>Discord bots for NestJS, built on discord.js.</b><br>
  Slash commands, context menus, buttons, select menus, modals and gateway events<br>
  as decorated methods of your providers, with commands registered for you.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-discord"><img alt="npm version" src="https://img.shields.io/npm/v/@mdreal/nestjs-discord?color=cb3837&label=npm"></a>
  <a href="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-discord"><img alt="Downloads" src="https://img.shields.io/npm/dw/@mdreal/nestjs-discord?color=555"></a>
  <img alt="NestJS 10, 11, 12" src="https://img.shields.io/badge/NestJS-10%20%7C%2011%20%7C%2012-e0234e">
  <img alt="discord.js 14.22+" src="https://img.shields.io/badge/discord.js-14.22%2B-5865f2">
  <img alt="Node.js" src="https://img.shields.io/node/v/@mdreal/nestjs-discord?color=5fa04e">
  <img alt="Types included" src="https://img.shields.io/badge/types-included-3178c6">
  <a href="./LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-2ea44f"></a>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#commands"><b>Commands</b></a> ·
  <a href="#components"><b>Components</b></a> ·
  <a href="#events-and-messages"><b>Events</b></a> ·
  <a href="#options"><b>Options</b></a> ·
  <a href="#testing"><b>Testing</b></a> ·
  <a href="#troubleshooting"><b>Troubleshooting</b></a> ·
  <a href="https://github.com/MDReal32/nestjs-bots"><b>Monorepo</b></a>
</p>

> [!NOTE]
> **Status:** `0.x`. The API can change between minor versions.

## Features

|                          |                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Every interaction**    | `@SlashCommand`, `@SubCommand`, `@UserCommand`, `@MessageCommand`, `@Autocomplete`, buttons, select menus and modals.                                   |
| **Commands registered**  | Decorated commands are registered with Discord at bootstrap, globally or per guild. Conflicts fail before going live.                                   |
| **Events and messages**  | `@On` and `@Once` for any client event, `@Hears` for message text.                                                                                      |
| **Typed parameters**     | `@Option("user")`, `@Values()`, `@Field("note")`, `@Member()` and more, with the types of discord.js.                                                   |
| **Many bots, one app**   | Register any number of named bots; `@Scope` and `@Scopes` decide which bot runs which handlers.                                                         |
| **Dependency injection** | `@InjectClient`, `@InjectRest` and `@InjectOptions` by bot name, in any service.                                                                        |
| **Managed lifecycle**    | Clients are logged in and ready before your app starts, and destroyed on shutdown.                                                                      |
| **Middlewares**          | `@Use` per class or per handler, e.g. a permission check in front of a whole set of commands.                                                           |
| **Testing toolkit**      | [`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing) runs your bots without Discord. |

## Quick start

### 1. Install

```bash
npm install @mdreal/nestjs-discord discord.js
```

Your app needs `discord.js` 14.22 or later, `@nestjs/common` and `@nestjs/core` 10, 11 or 12, and
`reflect-metadata`.

### 2. Register the bot

Create an application in the [Discord developer portal](https://discord.com/developers/applications), add a bot,
and invite it to your server with the `bot` and `applications.commands` scopes. Then pass its token to
`DiscordModule`:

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

`DiscordModule.IntentBits` is discord.js's `GatewayIntentBits`, so you don't need a separate import.

### 3. Write a command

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

### 4. Run

Start the app as usual. The bot logs in, `/ping` is registered with Discord, and from then on every `/ping` calls
`onPing`.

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

> [!IMPORTANT]
> `GuildMembers`, `GuildPresences` and `MessageContent` are privileged intents: enable them for the application in
> the Discord developer portal too, or login fails.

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

> [!NOTE]
> `@Scope`, `@Scopes`, `@Hears`, `@Use`, `@Ctx` and `@Args` come from
> [`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots) and work the same
> as in the Telegram module.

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

### Global registration

The bot's tokens can be injected in the module that imports its registration. To inject them in every module, set
`isGlobal: true`. With `forRootAsync`, set it next to `name`, not in `useFactory`:

```ts
DiscordModule.forRoot({
  name: "main",
  token: process.env.DISCORD_TOKEN!,
  intents: [DiscordModule.IntentBits.Guilds],
  isGlobal: true
});

// or, with options from a factory:
DiscordModule.forRootAsync({
  name: "main",
  isGlobal: true,
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    token: config.getOrThrow("DISCORD_TOKEN"),
    intents: [DiscordModule.IntentBits.Guilds]
  })
});
```

Any module can then use `@InjectClient("main")` without importing the registration. Register each bot once: a second
registration with the same name fails with `bot "main" already exists`.

## Options

| Option          | Type                                            | Description                                                                      |
| --------------- | ----------------------------------------------- | -------------------------------------------------------------------------------- |
| `name`          | `string`                                        | Unique bot name, used by the injection decorators and `@Scope`                   |
| `isGlobal`      | `boolean`                                       | Make the bot's tokens injectable in every module; `false` by default             |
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

[`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing)
runs your bots without a gateway connection. It provides an in-memory REST API, simulated interactions and matchers
such as `toHaveReplied`:

```ts
const tester = moduleRef.get(DiscordBotTester);
await tester.slashCommand("ping");

expect(tester).toHaveReplied("pong");
```

To wait in your own tests, `waitForDiscordHandlers(client)` resolves once all of a client's running handlers have
finished.

## Troubleshooting

<details>
<summary><b>Login fails with <i>Used disallowed intents</i></b></summary>

The bot asks for a privileged intent (`GuildMembers`, `GuildPresences` or `MessageContent`) that isn't enabled for
the application. Turn it on in the developer portal, under **Bot → Privileged Gateway Intents**, or remove it from
`intents`.

</details>

<details>
<summary><b><code>@Hears</code> never runs</b></summary>

- **Intents:** the bot needs `GuildMessages` for servers or `DirectMessages` for DMs.
- **Content:** in servers it also needs `MessageContent`, unless the message mentions the bot.
- **DMs:** discord.js needs `clientOptions: { partials: [Partials.Channel] }` to emit them.
- **Bots:** messages from bots are ignored.

</details>

<details>
<summary><b>Discord shows <i>The application did not respond</i></b></summary>

An interaction must be answered within 3 seconds. For slow work, call `interaction.deferReply()` first, then
`interaction.editReply()` when you're done. Check `onError` or the logs too: a handler that throws never answers.

</details>

<details>
<summary><b>A command doesn't appear in Discord</b></summary>

- **Registration:** commands are registered at bootstrap unless `syncCommands: false` is set.
- **Guild commands:** a command with `guilds` exists only in those servers, and only if the bot was invited with
  the `applications.commands` scope.
- **Client cache:** Discord clients cache the command list. Reload the client with Ctrl+R or Cmd+R.

</details>

<details>
<summary><b>Bootstrap fails: <i>slash command "…" is defined twice</i></b></summary>

Two handlers declare the same command for the same bot. A class without `@Scope` or `@Scopes` binds to every bot,
so its commands also clash with a scoped class's command of the same name. Scope both classes, or rename one
command.

</details>

<details>
<summary><b>A <code>clientReady</code> handler never runs</b></summary>

Bots are ready before handlers bind, so `clientReady` has already fired. Use the `onReady` option instead.

</details>

## Packages

| Package                                                                                                                 | For                                    |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`@mdreal/nestjs-grammy`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy)                   | Telegram bots                          |
| [`@mdreal/nestjs-grammy-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy-testing)   | Testing Telegram bots                  |
| **`@mdreal/nestjs-discord`**                                                                                            | Discord bots (this package)            |
| [`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing) | Testing Discord bots                   |
| [`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots)                       | The shared core, for adding a platform |

## Contributing

Bug reports, ideas and pull requests are welcome in the
[monorepo](https://github.com/MDReal32/nestjs-bots): open an
[issue](https://github.com/MDReal32/nestjs-bots/issues/new) first to discuss a larger change.

## License

[Apache License 2.0](./LICENSE). Copyright © 2026 [MDReal](https://github.com/MDReal32).
