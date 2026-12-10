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

| Option          | Type                                              | Description                                                                                                                |
| --------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `name`          | `string`                                          | Unique bot name, used by `@InjectClient(name)` and the tokens                                                              |
| `token`         | `string`                                          | Discord bot token                                                                                                          |
| `intents`       | `ClientOptions["intents"]`                        | Gateway intents, e.g. `[DiscordModule.IntentBits.Guilds]` (`DiscordModule.IntentBits` is discord.js's `GatewayIntentBits`) |
| `clientOptions` | `Omit<ClientOptions, "intents">`                  | Any other discord.js client options (partials, presence, REST, ...)                                                        |
| `logging`       | `boolean \| LoggingOptions`                       | Per-bot logging with the `DiscordBot:<name>` context; off when omitted                                                     |
| `onReady`       | `(client: Client<true>) => void \| Promise<void>` | Runs once the client is ready, before bootstrap finishes                                                                   |
| `onError`       | `(error: Error) => void`                          | Called when the client emits `error`                                                                                       |

Privileged intents (`GuildMembers`, `GuildPresences`, `MessageContent`) must also be enabled for the application
in the Discord developer portal.

## Lifecycle

- **Bootstrap:** each registration creates its client, logs in and waits for `clientReady`, then calls `onReady`.
  A missing token, a duplicate bot name, a failed login or a failing `onReady` fails the bootstrap, and the client is
  destroyed so no gateway connection stays open.
- **Shutdown:** `app.close()`, or a signal after `app.enableShutdownHooks()`, destroys every client.

## Injection tokens

| Token                   | Decorator                     | Value                         |
| ----------------------- | ----------------------------- | ----------------------------- |
| `DISCORD_CLIENT(name)`  | `@InjectClient(name)`         | The ready `Client<true>`      |
| `DISCORD_OPTIONS(name)` | `@InjectDiscordOptions(name)` | The bot's `DiscordBotOptions` |

## Roadmap

- `@On` / `@Once` gateway event handlers
- Slash commands with typed options, and command registration (global or per guild)
- Buttons, select menus and modals routed by `customId`
- A testing package with a mock Discord REST API and matchers

## License

Licensed under the [Apache License 2.0](./LICENSE).
