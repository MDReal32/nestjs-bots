<h1 align="center">@mdreal/nestjs-grammy</h1>

<p align="center">
  <b>Telegram bots for NestJS, built on grammY.</b><br>
  Register each bot as a module and write its commands, messages and button presses as decorated<br>
  methods of your providers, with dependency injection, scoping and a testing toolkit.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-grammy"><img alt="npm version" src="https://img.shields.io/npm/v/@mdreal/nestjs-grammy?color=cb3837&label=npm"></a>
  <a href="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-grammy"><img alt="Downloads" src="https://img.shields.io/npm/dw/@mdreal/nestjs-grammy?color=555"></a>
  <img alt="NestJS 10, 11, 12" src="https://img.shields.io/badge/NestJS-10%20%7C%2011%20%7C%2012-e0234e">
  <img alt="grammY 2.0 beta" src="https://img.shields.io/badge/grammY-2.0%20beta-009dca">
  <img alt="Node.js" src="https://img.shields.io/node/v/@mdreal/nestjs-grammy?color=5fa04e">
  <img alt="Types included" src="https://img.shields.io/badge/types-included-3178c6">
  <a href="./LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-2ea44f"></a>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#handlers"><b>Handlers</b></a> ·
  <a href="#webhooks"><b>Webhooks</b></a> ·
  <a href="#options"><b>Options</b></a> ·
  <a href="#testing"><b>Testing</b></a> ·
  <a href="#troubleshooting"><b>Troubleshooting</b></a> ·
  <a href="https://github.com/MDReal32/nestjs-bots"><b>Monorepo</b></a>
</p>

## Features

|                           |                                                                                                                                                            |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Decorated handlers**    | `@Command`, `@Hears`, `@On`, `@KeyboardCallback` and `@Conversation` on the methods of any Nest provider.                                                  |
| **Command menu for free** | Commands with a `description` are published to Telegram's menu at bootstrap; `isHidden` keeps admin commands out.                                          |
| **Many bots, one app**    | Register any number of named bots; `@Scope` and `@Scopes` decide which bot runs which handlers.                                                            |
| **Dependency injection**  | `@InjectBot`, `@InjectApi`, `@InjectWebhook` and `@InjectOptions` by bot name, in any service.                                                             |
| **Polling or webhook**    | Long polling with grammY's `bot.start()`, or a webhook that checks Telegram's secret token and works with Nest's body parser.                              |
| **Middlewares**           | grammY middlewares for the whole bot, per class or per handler with `@Use`; a built-in per-user rate limiter.                                              |
| **Conversations**         | `@grammyjs/conversations` wired up for you, with your own storage and plugins.                                                                             |
| **Clean shutdown**        | `app.close()` stops polling and finishes the updates in progress.                                                                                          |
| **Testing toolkit**       | [`@mdreal/nestjs-grammy-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy-testing) runs your handlers without Telegram. |

## Quick start

### 1. Install

```bash
npm install @mdreal/nestjs-grammy
```

grammY comes with the package. Your app needs `@nestjs/common` and `@nestjs/core` 10, 11 or 12, and
`reflect-metadata`. For `@Conversation()`, also install `@grammyjs/conversations` 2.

#### grammY 2.0 preview (`next`)

The `next` dist-tag tracks grammY 2.0, which is in beta and published **only on [JSR](https://jsr.io/@grammyjs/grammy)**. Add `@jsr:registry=https://npm.jsr.io` to your `.npmrc` (for yarn: `npmScopes.jsr.npmRegistryServer` in `.yarnrc.yml`), then install the preview with the same grammY build:

```bash
# npm
npm install @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8
# yarn
yarn add @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8
# pnpm
pnpm add @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8
# bun
bun add @mdreal/nestjs-grammy@next grammy@npm:@jsr/grammyjs__grammy@2.0.0-beta.8
```

Coming from 1.x? Follow the **[migration guide](https://github.com/MDReal32/nestjs-bots/blob/next/MIGRATION.md)** (for example `ctx.reply` → `ctx.send`, `apiPlugins` now running per update, and Jest setup). Polling uses grammY's built-in `bot.start()` instead of `@grammyjs/runner`, and `@Conversation()` has not been verified against grammY 2.0 yet.

### 2. Register the bot

Create a bot with [@BotFather](https://t.me/BotFather), then pass its token to `TelegramModule`:

```ts
import { Module } from "@nestjs/common";

import { TelegramModule } from "@mdreal/nestjs-grammy";

import { BotHandlers } from "./bot.handlers";

@Module({
  imports: [TelegramModule.forRoot({ name: "main", token: process.env.TELEGRAM_TOKEN!, logging: true })],
  providers: [BotHandlers]
})
export class AppModule {}
```

### 3. Write handlers

```ts
import type { Context } from "grammy";

import { Injectable } from "@nestjs/common";

import { Command, Hears, Help, Start } from "@mdreal/nestjs-grammy";

@Injectable()
export class BotHandlers {
  @Start({ description: "Start the bot" })
  async onStart(ctx: Context) {
    await ctx.send("Welcome!");
  }

  @Help({ description: "Show help" })
  async onHelp(ctx: Context) {
    await ctx.send("Try /start or say ping");
  }

  @Command("secret", { description: "Admins only", isHidden: true })
  async onSecret(ctx: Context) {
    await ctx.send("Shh.");
  }

  @Hears("ping")
  async onPing(ctx: Context) {
    await ctx.send("pong");
  }
}
```

### 4. Run

Start the app as usual. The bot starts polling, `/start` and `/help` appear in its command menu, and `/secret`
works without being listed.

## Handlers

Decorate the methods of any provider. They bind to every bot, or only to the bots named with `@Scope` or `@Scopes`.

| Decorator                             | Handles                                                                                             |
| ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `@Command(name, options?)`            | The `/name` command. With a `description` it is listed in the command menu, unless `isHidden: true` |
| `@Start(options?)`, `@Help(options?)` | Shorthands for `@Command("start", options)` and `@Command("help", options)`                         |
| `@Hears(text \| regex)`               | Text messages that equal the string or match the pattern                                            |
| `@On(filter)`                         | Any grammY [filter query](https://grammy.dev/guide/filter-queries), e.g. `"message:photo"`          |
| `@KeyboardCallback(data \| regex)`    | Inline keyboard button presses, by their `callback_data`                                            |
| `@Conversation(name?)`                | A conversation, entered with `ctx.conversation.enter(name)`; the name defaults to the method name   |
| `@Use(...middlewares)`                | grammY middlewares that run before the handler: the class's first, then the method's                |
| `@Scope(name)`, `@Scopes(names)`      | Binds the class's handlers to those bots only                                                       |

A handler is called with grammY's `(ctx, next)`. To choose the arguments, use parameter decorators: `@Ctx()` gives
the context and `@Args()` gives `[ctx, next]`. Once a handler uses one, every parameter needs one.

```ts
import type { Context, MiddlewareFn } from "grammy";
import { InlineKeyboard } from "grammy/keyboard";

import { Injectable } from "@nestjs/common";

import { Ctx, KeyboardCallback, On, Use } from "@mdreal/nestjs-grammy";

const logUpdates: MiddlewareFn<Context> = async (ctx, next) => {
  console.log("update", ctx.update.update_id);
  await next();
};

@Injectable()
@Use(logUpdates)
export class PhotoHandlers {
  @On("message:photo")
  async onPhoto(@Ctx() ctx: Context) {
    await ctx.send({
      text: "Nice photo. Keep it?",
      reply_markup: new InlineKeyboard().text("Keep", "photo:keep").text("Delete", "photo:delete")
    });
  }

  @KeyboardCallback(/^photo:/)
  async onChoice(ctx: Context) {
    await ctx.answerCallbackQuery(ctx.callbackQuery?.data === "photo:keep" ? "Kept" : "Deleted");
  }
}
```

> [!NOTE]
> `@Scope`, `@Scopes`, `@Hears`, `@Use`, `@Ctx` and `@Args` come from
> [`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots) and are
> re-exported here, so they work the same way in the Discord module.

### Conversations

The module adds the `conversations()` middleware, and registers every `@Conversation()` method with
`createConversation()`. To configure the middleware, for example its storage, pass the bot's `conversations`
option.

```ts
import type { Context } from "grammy";

import type { Conversation as Conv, ConversationFlavor } from "@grammyjs/conversations";
import { Injectable } from "@nestjs/common";

import { Conversation, Start } from "@mdreal/nestjs-grammy";

type BotContext = ConversationFlavor<Context>;

@Injectable()
export class SignupHandlers {
  @Start()
  async onStart(ctx: BotContext) {
    await ctx.conversation.enter("signup");
  }

  @Conversation("signup")
  async signup(conversation: Conv<BotContext>, ctx: BotContext) {
    await ctx.send("What is your name?");
    const { message } = await conversation.waitFor("message:text");
    await ctx.send(`Hello, ${message.text}!`);
  }
}
```

## Multiple bots

```ts
import type { Context } from "grammy";

import { Injectable, Module } from "@nestjs/common";

import { Command, Scope, TelegramModule } from "@mdreal/nestjs-grammy";

@Injectable()
@Scope("support")
export class SupportHandlers {
  @Command("ticket", { description: "Open a ticket" })
  async onTicket(ctx: Context) {
    await ctx.send("Ticket opened");
  }
}

@Module({
  imports: [
    TelegramModule.forRoot({ name: "main", token: process.env.TELEGRAM_MAIN_TOKEN! }),
    TelegramModule.forRoot({ name: "support", token: process.env.TELEGRAM_SUPPORT_TOKEN! })
  ],
  providers: [SupportHandlers]
})
export class AppModule {}
```

`/ticket` exists only on the `support` bot. A class without `@Scope` or `@Scopes` binds to both.

## Async configuration

```ts
TelegramModule.forRootAsync({
  name: "main",
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    token: config.getOrThrow("TELEGRAM_TOKEN"),
    logging: true
  })
});
```

## Webhooks

With `mode: "auto"` (the default), a bot whose options include `webhook.url` runs as a webhook. Its remaining
`webhook` fields are grammY's `setWebhook` options. At bootstrap the module calls `setWebhook`, and
`@InjectWebhook(name)` provides a Node.js HTTP handler for your route:

```ts
import type { ServerResponse } from "node:http";

import { Controller, Post, Req, Res } from "@nestjs/common";

import { type HttpWebhookCallback, InjectWebhook, type WebhookRequest } from "@mdreal/nestjs-grammy";

@Controller("telegram")
export class TelegramWebhookController {
  constructor(@InjectWebhook("main") private readonly handleUpdate: HttpWebhookCallback) {}

  @Post()
  receive(@Req() req: WebhookRequest, @Res() res: ServerResponse) {
    return this.handleUpdate(req, res);
  }
}
```

```ts
TelegramModule.forRoot({
  name: "main",
  token: process.env.TELEGRAM_TOKEN!,
  webhook: { url: "https://example.com/telegram", secret_token: process.env.TELEGRAM_WEBHOOK_SECRET }
});
```

- **Body parsing:** the handler takes the request as it comes. That can be the raw stream, or a body that a parser
  already read into `req.body` (an object, a `Buffer` or a string, as `express.json()`, `express.raw()` and
  `express.text()` leave it). Nest's default body parser can stay on.
- **Secret token:** with `webhook.secret_token`, the handler answers `401` to requests whose
  `X-Telegram-Bot-Api-Secret-Token` header doesn't match, so only Telegram can deliver updates.
- **Polling bots:** `@InjectWebhook(name)` is `undefined` for a bot that polls.

> [!TIP]
> Always set `secret_token` for a public webhook URL. Without it, anyone who finds the URL can send your bot
> updates.

## Shutdown

`app.close()` stops every bot, and so does a signal once `app.enableShutdownHooks()` is on:

- **Polling bots** stop fetching updates and finish the updates in progress.
- **Webhook bots** keep their webhook, so Telegram holds new updates until the app starts again.

## Injection

| Decorator              | Token                       | Value                                   |
| ---------------------- | --------------------------- | --------------------------------------- |
| `@InjectBot(name)`     | `TG_BOT(name)`              | The grammY `Bot`                        |
| `@InjectApi(name)`     | `TG_API(name)`              | The bot's `Api` (`bot.api`)             |
| `@InjectWebhook(name)` | `TG_WEBHOOK_CALLBACK(name)` | The webhook HTTP handler (webhook mode) |
| `@InjectOptions(name)` | `TG_OPTIONS(name)`          | The bot's `BotInstanceOptions`          |

```ts
import type { Api } from "grammy";

import { Injectable } from "@nestjs/common";

import { InjectApi } from "@mdreal/nestjs-grammy";

@Injectable()
export class NotificationsService {
  constructor(@InjectApi("main") private readonly api: Api) {}

  notify(chatId: number, text: string) {
    return this.api.sendMessage(chatId, text);
  }
}
```

### Global registration

The bot's tokens can be injected in the module that imports its registration. To inject them in every module, set
`isGlobal: true`. With `forRootAsync`, set it next to `name`, not in `useFactory`:

```ts
TelegramModule.forRoot({ name: "main", token: process.env.TELEGRAM_TOKEN!, isGlobal: true });

// or, with options from a factory:
TelegramModule.forRootAsync({
  name: "main",
  isGlobal: true,
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({ token: config.getOrThrow("TELEGRAM_TOKEN") })
});
```

Any module can then use `@InjectApi("main")` without importing the registration. Register each bot once: a second
registration with the same name fails with `bot "main" already exists`.

## Options

| Option          | Type                                    | Description                                                                           |
| --------------- | --------------------------------------- | ------------------------------------------------------------------------------------- |
| `name`          | `string`                                | Unique bot name, used by the injection decorators and `@Scope`                        |
| `isGlobal`      | `boolean`                               | Make the bot's tokens injectable in every module; `false` by default                  |
| `token`         | `string`                                | Bot token from [@BotFather](https://t.me/BotFather)                                   |
| `mode`          | `"auto" \| "polling" \| "webhook"`      | `"auto"` (default) uses a webhook when `webhook.url` is set, and polling otherwise    |
| `polling`       | `PollingOptions`                        | grammY polling options                                                                |
| `webhook`       | `{ url } & setWebhook options`          | Webhook URL and `setWebhook` options, including `secret_token`                        |
| `apiPlugins`    | `((api: Api) => void)[]`                | Configure `bot.api`, e.g. `api => api.transform(autoRetry())`                         |
| `rateLimit`     | `{ enabled, windowMs, max, key }`       | In-memory limiter: by default 20 updates per user per 10 s; extra updates are dropped |
| `middlewares`   | `MiddlewareFn[]`                        | grammY middlewares for every update, after the rate limiter                           |
| `conversations` | `ConversationOptions`                   | Options for the `conversations()` middleware                                          |
| `logging`       | `boolean \| { enabled, level }`         | Logs with the `TelegramBot:<name>` context; off when omitted                          |
| `onError`       | `(err: unknown, ctx?: Context) => void` | Errors thrown by middlewares and handlers; without it they are logged                 |
| `onStart`       | `(info: { name, mode }) => void`        | Called once the bot polls or its webhook is set                                       |

<details>
<summary><b>The order an update goes through</b></summary>

1. `apiPlugins` configure `bot.api` at startup, and each update's `ctx.api` before anything else runs.
2. The rate limiter, when `rateLimit.enabled` is set.
3. Your `middlewares`.
4. While polling, grammY's `bot.start()` handles one update at a time.
5. The `conversations()` middleware, when a bot has a `@Conversation()` handler.
6. The decorated handlers, each behind its class and method `@Use` middlewares.

</details>

## Testing

[`@mdreal/nestjs-grammy-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy-testing)
sends updates through the real bot pipeline, records Bot API calls without hitting Telegram, and adds matchers such
as `toHaveRepliedWithText`:

```ts
const tester = moduleRef.get(GrammyBotTester);
await tester.sendCommand("start");

expect(tester).toHaveRepliedWithText("Welcome!");
```

## Troubleshooting

<details>
<summary><b>A command works but doesn't show in the command menu</b></summary>

Only commands with a `description` are published, and `isHidden: true` keeps a command out of the menu. Telegram
apps can cache the menu, so you may need to reopen the chat after a restart.

</details>

<details>
<summary><b>Telegram reports <code>401</code> for my webhook</b></summary>

The `X-Telegram-Bot-Api-Secret-Token` header doesn't match `webhook.secret_token`. The module sets the webhook with
the current secret at every start, so make sure every instance of the app runs with the same secret.

</details>

<details>
<summary><b>Bootstrap fails: <i>Optional peer "@grammyjs/conversations" is required</i></b></summary>

A provider has a `@Conversation()` handler, but the conversations plugin isn't installed. Run
`npm install @grammyjs/conversations`.

</details>

<details>
<summary><b>Bootstrap fails: <i>parameter N of … has no decorator</i></b></summary>

A handler uses parameter decorators for some of its parameters but not all. Decorate every parameter, using
`@Ctx()` for the context, or none of them.

</details>

<details>
<summary><b>Some updates are ignored under load</b></summary>

The rate limiter drops updates over `max` per `windowMs` for each key, the user by default. Raise the limits, change
`key`, or turn it off. It counts per process, so instances behind a load balancer each keep their own counts.

</details>

## Packages

| Package                                                                                                                 | For                                    |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| **`@mdreal/nestjs-grammy`**                                                                                             | Telegram bots (this package)           |
| [`@mdreal/nestjs-grammy-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy-testing)   | Testing Telegram bots                  |
| [`@mdreal/nestjs-discord`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord)                 | Discord bots                           |
| [`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing) | Testing Discord bots                   |
| [`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots)                       | The shared core, for adding a platform |

## Contributing

Bug reports, ideas and pull requests are welcome in the
[monorepo](https://github.com/MDReal32/nestjs-bots): open an
[issue](https://github.com/MDReal32/nestjs-bots/issues/new) first to discuss a larger change.

## License

[Apache License 2.0](./LICENSE). Copyright © 2025 [MDReal](https://github.com/MDReal32).
