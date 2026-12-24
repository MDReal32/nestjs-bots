<h1 align="center">@mdreal/nestjs-bots</h1>

<p align="center">
  <b>The shared core of the NestJS bot modules.</b><br>
  The module factory, registry, shared decorators and binder helpers that the Telegram and Discord<br>
  modules are built on, so that every platform behaves the same way.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-bots"><img alt="npm version" src="https://img.shields.io/npm/v/@mdreal/nestjs-bots?color=cb3837&label=npm"></a>
  <a href="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="https://www.npmjs.com/package/@mdreal/nestjs-bots"><img alt="Downloads" src="https://img.shields.io/npm/dw/@mdreal/nestjs-bots?color=555"></a>
  <img alt="NestJS 10, 11, 12" src="https://img.shields.io/badge/NestJS-10%20%7C%2011%20%7C%2012-e0234e">
  <img alt="Node.js" src="https://img.shields.io/node/v/@mdreal/nestjs-bots?color=5fa04e">
  <img alt="Types included" src="https://img.shields.io/badge/types-included-3178c6">
  <a href="./LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-2ea44f"></a>
</p>

<p align="center">
  <a href="#1-the-module-createbotsmodule"><b>Module</b></a> ·
  <a href="#2-the-registry-botsregistry"><b>Registry</b></a> ·
  <a href="#3-the-shared-decorators"><b>Decorators</b></a> ·
  <a href="#4-the-binder-helpers"><b>Binder</b></a> ·
  <a href="#utilities"><b>Utilities</b></a> ·
  <a href="https://github.com/MDReal32/nestjs-bots"><b>Monorepo</b></a>
</p>

> [!TIP]
> **Building a bot? You don't need this package directly.** Install a platform package. It depends on this one and
> re-exports everything an application uses:
> [`@mdreal/nestjs-grammy`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy) for Telegram,
> [`@mdreal/nestjs-discord`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord) for Discord.

This README is for adding a platform.

> [!NOTE]
> **Status:** `0.x`. The API can change between minor versions while platforms are added.

## Features

|                       |                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| **One module API**    | `createBotsModule` gives a platform `forRoot` and `forRootAsync`, with named bots and exported tokens. |
| **A registry**        | Named bot entries, duplicate-name errors, and a guard so handlers never bind to a bot twice.           |
| **Shared decorators** | `@Scope`, `@Scopes`, `@Hears`, `@Use`, `@Ctx` and `@Args` mean the same on every platform.             |
| **Binder helpers**    | Discovery, scoping, middleware composition and argument building, with the same rules everywhere.      |
| **Fail at bootstrap** | Unsupported or missing parameter decorators fail when handlers bind, not on the first event.           |
| **Small utilities**   | Branded injection tokens and a level-filtered Nest logger per bot.                                     |

## Installation

```bash
npm install @mdreal/nestjs-bots
```

Peer dependencies: `@nestjs/common` and `@nestjs/core` 10, 11 or 12.

## What a platform gets

| Area       | Exports                                                                                                                          |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Module     | `createBotsModule`, with the types `BotsModuleDefinition`, `BotsModuleExposure`, `BotModuleOptions` and `BotsModuleAsyncOptions` |
| Registry   | `BotsRegistry<TEntry>`                                                                                                           |
| Decorators | `Scope`, `Scopes`, `Hears`, `Use`, `Ctx`, `Args`, `createBotParamDecorator`                                                      |
| Metadata   | `BOTS_META_KEYS`, `readScopes`, `readHears`, `readClassMiddlewares`, `readMethodMiddlewares`, `readParams`                       |
| Binding    | `getDecoratedProviders`, `resolveBotScopes`, `composeMiddlewares`, `createArgsBuilder`, `settleHandlerResult`                    |
| Utilities  | `makeToken`, `makeLogger`, and the types `Class`, `InjectInstances`, `LoggingOptions`, `LogLevel` and `BotMiddleware`            |

## 1. The module: `createBotsModule`

`createBotsModule(definition)` returns the base class of a platform module. Its `forRoot(options)` and
`forRootAsync({ name, isGlobal, useFactory, inject, imports })` each register one named bot and do the shared wiring:

- import the platform's registry module and Nest's `DiscoveryModule`;
- provide the bot's options, either the given value or the result of `useFactory` merged with `name`;
- create the bot once with `createEntry`, and provide its entry;
- provide and export every value in `exposes`, along with the options token;
- add the platform's binder, if there is one;
- make the module global when `isGlobal` is `true`, so every module can inject the exported tokens.

```ts
import { Module } from "@nestjs/common";

import { createBotsModule, makeToken } from "@mdreal/nestjs-bots";

export const CHAT_OPTIONS = (name: string) => makeToken(`CHAT_OPTIONS:${name}`);
export const CHAT_CLIENT = (name: string) => makeToken(`CHAT_CLIENT:${name}`);

const ChatBotsModule = createBotsModule<ChatBotOptions, ChatBotEntry, ChatBotsRegistry>({
  registryModule: ChatRegistryModule, // a global module providing ChatBotsRegistry
  registry: ChatBotsRegistry,
  binder: ChatDecoratorsBinder, // optional
  optionsToken: CHAT_OPTIONS,
  entryToken: name => makeToken(`CHAT_ENTRY:${name}`),
  exposes: [{ token: CHAT_CLIENT, select: entry => entry.client }],
  createEntry: (options, registry) => startChatBot(options, registry)
});

@Module({})
export class ChatModule extends ChatBotsModule {}

// ChatModule.forRoot({ name: "main", token: "..." }) provides and exports CHAT_OPTIONS("main") and CHAT_CLIENT("main")
```

If the platform's options are generic, like grammY's context type, restate the inherited methods with
`declare static forRoot: <TContext>(options: Options<TContext>) => DynamicModule;`. This adds no code.

## 2. The registry: `BotsRegistry`

Extend it with the platform's entry type and name. The name prefixes its error messages.

```ts
import { BotsRegistry } from "@mdreal/nestjs-bots";

export class ChatBotsRegistry extends BotsRegistry<ChatBotEntry> {
  constructor() {
    super("chat");
  }
}

registry.set("main", { client });
registry.get("main"); // ChatBotEntry | undefined
registry.names(); // ["main"]
registry.set("main", { client }); // throws: chat: bot "main" already exists
```

`guardBinding(key)` returns `true` the first time it sees a key, and `false` after that. A binder uses it so that
it never binds the same handlers to a bot twice.

## 3. The shared decorators

Platforms re-export these decorators, so apps import them from the platform package. Every platform must give them
the same meaning:

| Decorator               | Target          | Meaning                                                                       |
| ----------------------- | --------------- | ----------------------------------------------------------------------------- |
| `@Scope(name)`          | class           | The class's handlers bind to that bot only                                    |
| `@Scopes(names)`        | class           | The class's handlers bind to those bots only                                  |
| `@Hears(text \| regex)` | method          | Text messages that equal the string or match the pattern                      |
| `@Use(...middlewares)`  | class or method | Middlewares that run before the handler: the class's first, then the method's |
| `@Ctx()`                | parameter       | The platform's handler context                                                |
| `@Args()`               | parameter       | All the event's arguments, as an array                                        |

A handler without parameter decorators gets the platform's default arguments. A platform adds its own parameter
decorators with `createBotParamDecorator(kind)`:

```ts
export const Guild = createBotParamDecorator("guild");
// handler(@Guild() guild: Guild) {}
```

## 4. The binder helpers

A platform's binder turns the decorator metadata into handlers on its bots. The helpers make the shared rules
behave the same on every platform:

| Helper                                               | Rule it implements                                                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `getDecoratedProviders(discovery)`                   | Scan only the providers that have a created instance and a class                                       |
| `resolveBotScopes(ctor, botNames)`                   | A class binds to its `@Scope`/`@Scopes` bots, or to every bot                                          |
| `composeMiddlewares(middlewares, handler)`           | Middlewares run in order, then the handler; calling `next()` twice throws                              |
| `createArgsBuilder(params, resolvers, where, arity)` | At bind time, rejects unsupported parameter decorators and handlers that decorate only some parameters |
| `settleHandlerResult(result)`                        | Waits for a returned `Promise`, or for the last value of an `Observable`                               |

```ts
const PARAM_RESOLVERS: BotParamResolvers<ChatEvent> = {
  ctx: event => event.message,
  args: event => [event.message, event.next]
};

for (const { instance, metatype } of getDecoratedProviders(discovery)) {
  for (const botName of resolveBotScopes(metatype, registry.names())) {
    if (!registry.guardBinding(`${botName}:${metatype.name}`)) continue;

    for (const { method, trigger } of readHears(metatype)) {
      const fn = instance[method];
      const where = `${metatype.name}.${String(method)}`;
      const buildArgs = createArgsBuilder(readParams(instance, method), PARAM_RESOLVERS, where, fn.length);
      const handler = composeMiddlewares(
        [...readClassMiddlewares(metatype), ...readMethodMiddlewares(instance, method)],
        async (message, next) => settleHandlerResult(fn.apply(instance, buildArgs({ message, next })))
      );
      registry.get(botName)?.client.onText(trigger, handler);
    }
  }
}
```

The decorators write under `BOTS_META_KEYS`, and the `read*` functions read it back. Read class metadata from the
class (`metatype`), and method metadata from the instance.

## Utilities

`makeToken(name)` makes a branded string to use as a Nest injection token:

```ts
export const CHAT_CLIENT = (name: string) => makeToken(`CHAT_CLIENT:${name}`);
```

`makeLogger(context, cfg?)` returns Nest's `Logger`, filtered by level:

```ts
const logger = makeLogger("ChatBot:main", { level: "warn" });
logger.log("connected"); // skipped: below "warn"
logger.warn("rate limited"); // logged with the "ChatBot:main" context
```

- **`cfg` is omitted, `false` or `{ enabled: false }`:** a no-op logger.
- **`cfg` is `true`:** logs at `"info"` level.
- **`cfg` is an object:** `enabled` defaults to `true` and `level` to `"info"`.

## Packages

| Package                                                                                                                 | For                                                   |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [`@mdreal/nestjs-grammy`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy)                   | Telegram bots                                         |
| [`@mdreal/nestjs-grammy-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-grammy-testing)   | Testing Telegram bots                                 |
| [`@mdreal/nestjs-discord`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord)                 | Discord bots                                          |
| [`@mdreal/nestjs-discord-testing`](https://github.com/MDReal32/nestjs-bots/tree/master/packages/nestjs-discord-testing) | Testing Discord bots                                  |
| **`@mdreal/nestjs-bots`**                                                                                               | The shared core, for adding a platform (this package) |

## Contributing

Adding a platform? Open an [issue](https://github.com/MDReal32/nestjs-bots/issues/new) in the
[monorepo](https://github.com/MDReal32/nestjs-bots) first: the Telegram and Discord modules are the reference
implementations, and a new platform lives next to them.

## License

[Apache License 2.0](./LICENSE). Copyright © 2026 [MDReal](https://github.com/MDReal32).
