# @mdreal/nestjs-grammy

[![npm version](https://img.shields.io/npm/v/@mdreal/nestjs-grammy)](https://www.npmjs.com/package/@mdreal/nestjs-grammy)
[![Downloads](https://img.shields.io/npm/dw/@mdreal/nestjs-grammy)](https://www.npmjs.com/package/@mdreal/nestjs-grammy)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

> Telegram bots for NestJS, built on [grammY](https://grammy.dev): register each bot as a module and write its
> handlers as decorated methods of your providers.

`TelegramModule` creates a grammY `Bot` for each registration and starts it with long polling, or prepares it for a
webhook. At bootstrap it binds the decorated methods of your providers to the bot, and publishes commands that have
a description to Telegram's command menu.

## Installation

```bash
npm install @mdreal/nestjs-grammy
```

- **Peer dependencies:** `@nestjs/common` and `@nestjs/core` 10, 11 or 12, and `reflect-metadata`.
- **grammY** comes with the package.
- **Conversations (optional):** install `@grammyjs/conversations` 2 to use `@Conversation()`.

## Quick start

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

```ts
import type { Context } from "grammy";

import { Injectable } from "@nestjs/common";

import { Command, Hears, Help, Start } from "@mdreal/nestjs-grammy";

@Injectable()
export class BotHandlers {
  @Start({ description: "Start the bot" })
  async onStart(ctx: Context) {
    await ctx.reply("Welcome!");
  }

  @Help({ description: "Show help" })
  async onHelp(ctx: Context) {
    await ctx.reply("Try /start or say ping");
  }

  @Command("secret", { description: "Admins only", isHidden: true })
  async onSecret(ctx: Context) {
    await ctx.reply("Shh.");
  }

  @Hears("ping")
  async onPing(ctx: Context) {
    await ctx.reply("pong");
  }
}
```

`/start` and `/help` appear in the command menu. `/secret` works, but it is not listed there.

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

`@Scope`, `@Scopes`, `@Hears`, `@Use`, `@Ctx` and `@Args` come from
[`@mdreal/nestjs-bots`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-bots) and are re-exported here, so
they work the same way on every platform.

```ts
import { type Context, InlineKeyboard, type MiddlewareFn } from "grammy";

import { Injectable } from "@nestjs/common";

import { Command, Ctx, KeyboardCallback, On, Use } from "@mdreal/nestjs-grammy";

const logUpdates: MiddlewareFn<Context> = async (ctx, next) => {
  console.log("update", ctx.update.update_id);
  await next();
};

@Injectable()
@Use(logUpdates)
export class PhotoHandlers {
  @On("message:photo")
  async onPhoto(@Ctx() ctx: Context) {
    await ctx.reply("Nice photo. Keep it?", {
      reply_markup: new InlineKeyboard().text("Keep", "photo:keep").text("Delete", "photo:delete")
    });
  }

  @KeyboardCallback(/^photo:/)
  async onChoice(ctx: Context) {
    await ctx.answerCallbackQuery(ctx.callbackQuery?.data === "photo:keep" ? "Kept" : "Deleted");
  }
}
```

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
    await ctx.reply("What is your name?");
    const { message } = await conversation.waitFor("message:text");
    await ctx.reply(`Hello, ${message.text}!`);
  }
}
```

## Multiple bots

```ts
import { Injectable, Module } from "@nestjs/common";
import type { Context } from "grammy";

import { Command, Scope, TelegramModule } from "@mdreal/nestjs-grammy";

@Injectable()
@Scope("support")
export class SupportHandlers {
  @Command("ticket", { description: "Open a ticket" })
  async onTicket(ctx: Context) {
    await ctx.reply("Ticket opened");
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

## Options

| Option          | Type                                    | Description                                                                           |
| --------------- | --------------------------------------- | ------------------------------------------------------------------------------------- |
| `name`          | `string`                                | Unique bot name, used by the injection decorators and `@Scope`                        |
| `token`         | `string`                                | Bot token from [@BotFather](https://t.me/BotFather)                                   |
| `mode`          | `"auto" \| "polling" \| "webhook"`      | `"auto"` (default) uses a webhook when `webhook.url` is set, and polling otherwise    |
| `polling`       | `PollingOptions`                        | grammY polling options                                                                |
| `webhook`       | `{ url } & setWebhook options`          | Webhook URL and `setWebhook` options                                                  |
| `apiPlugins`    | `((api: Api) => void)[]`                | Configure `bot.api`, e.g. `api => api.config.use(autoRetry())`                        |
| `rateLimit`     | `{ enabled, windowMs, max, key }`       | In-memory limiter: by default 20 updates per user per 10 s; extra updates are dropped |
| `middlewares`   | `MiddlewareFn[]`                        | grammY middlewares for every update, after the rate limiter                           |
| `conversations` | `ConversationOptions`                   | Options for the `conversations()` middleware                                          |
| `logging`       | `boolean \| { enabled, level }`         | Logs with the `TelegramBot:<name>` context; off when omitted                          |
| `onError`       | `(err: unknown, ctx?: Context) => void` | Errors thrown by middlewares and handlers; without it they are logged                 |
| `onStart`       | `(info: { name, mode }) => void`        | Called once the bot polls or its webhook is set                                       |

**Order:** `apiPlugins` run first, then the rate limiter, `middlewares`, the conversations middleware and the
decorated handlers. While polling, updates from the same chat and user are handled one at a time
(`@grammyjs/runner`'s `sequentialize`).

## Shutdown

`app.close()` stops every bot, and so does a signal once `app.enableShutdownHooks()` is on:

- **Polling bots** stop fetching updates and finish the updates in progress.
- **Webhook bots** keep their webhook, so Telegram holds new updates until the app starts again.

## Limitations

- **Rate limiter:** it is per process, so instances behind a load balancer each keep their own counts.

## Testing

[`@mdreal/nestjs-grammy-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy-testing)
sends updates through the real bot pipeline, records Bot API calls without hitting Telegram, and adds matchers such
as `toHaveRepliedWithText`.

## License

Licensed under the [Apache License 2.0](./LICENSE).
