# @mdreal/nestjs-bots

[![npm version](https://img.shields.io/npm/v/@mdreal/nestjs-bots)](https://www.npmjs.com/package/@mdreal/nestjs-bots)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

> The platform-neutral core shared by the NestJS bot modules in this repository.

`@mdreal/nestjs-bots` holds the building blocks that do not depend on any bot platform: named injection tokens,
per-bot logging and a multi-bot registry. Platform modules such as
[`@mdreal/nestjs-grammy`](../nestjs-grammy) build on it and re-export what their users need, so you normally get it
as a dependency instead of installing it yourself.

> **Status:** `0.x`. The API can still change between minor versions while more platforms are added.

## Installation

```bash
npm install @mdreal/nestjs-bots
```

Peer dependency: `@nestjs/common` 10, 11 or 12.

## API

| Export                                                                                                        | Kind       | Purpose                                                                                |
| ------------------------------------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| `createBotsModule(definition)`                                                                                | function   | Base module class with `forRoot` / `forRootAsync` and the wiring every platform shares |
| `BotsModuleDefinition`, `BotsModuleExposure`                                                                  | types      | What a platform supplies to `createBotsModule`                                         |
| `BotModuleOptions`, `BotsModuleAsyncOptions`                                                                  | types      | Options every bot registration has in common, sync and async                           |
| `BotsRegistry<TEntry>`                                                                                        | class      | In-memory registry of named bot entries, with duplicate-binding protection             |
| `makeToken(name)` / `Token`                                                                                   | function   | Branded string used as a NestJS injection token                                        |
| `makeLogger(context, cfg?)`                                                                                   | function   | NestJS `Logger` filtered by `LoggingOptions`, or a no-op logger when disabled          |
| `LoggingOptions`, `LogLevel`, `LoggerFn`                                                                      | types      | Per-bot logging configuration                                                          |
| `Class<T>`, `InjectInstances<T>`                                                                              | types      | Abstract constructor type and the instances of an `inject` list                        |
| `Scope`, `Scopes`, `Hears`, `Use`                                                                             | decorators | Handler decorators every platform shares (platforms re-export them)                    |
| `Ctx`, `Args`, `createBotParamDecorator`                                                                      | decorators | Handler parameter decorators, and the factory platforms build their own with           |
| `BOTS_META_KEYS`, `read*`                                                                                     | metadata   | The keys the shared decorators write, and their readers                                |
| `composeMiddlewares`, `createArgsBuilder`, `resolveBotScopes`, `settleHandlerResult`, `getDecoratedProviders` | functions  | Binder building blocks shared by platform binders                                      |

### `createBotsModule`

Builds the base module class of a bot platform. `forRoot(options)` and `forRootAsync({ name, useFactory, inject,
imports })` each register one named bot and do the shared wiring:

- import the platform's registry module and Nest's `DiscoveryModule`
- provide the bot's options (a value, or the result of `useFactory` merged with `name`)
- create the bot once with `createEntry` and provide its entry
- provide every exposed value from the entry and export it, with the options token
- add the platform's binder, if it has one

The platform supplies the rest and extends the returned class, so registrations belong to the platform module:

```ts
import { createBotsModule, makeToken } from "@mdreal/nestjs-bots";
import { Module } from "@nestjs/common";

const ChatBotsModule = createBotsModule<ChatBotOptions, ChatBotEntry, ChatBotsRegistry>({
  registryModule: ChatRegistryModule, // global module providing ChatBotsRegistry
  registry: ChatBotsRegistry,
  binder: ChatDecoratorsBinder, // optional
  optionsToken: CHAT_OPTIONS,
  entryToken: name => makeToken(`CHAT_ENTRY:${name}`),
  exposes: [{ token: CHAT_CLIENT, select: entry => entry.client }],
  createEntry: (options, registry) => startChatBot(options, registry)
});

@Module({})
export class ChatModule extends ChatBotsModule {}

// ChatModule.forRoot({ name: "main", token: "..." }) exports CHAT_OPTIONS("main") and CHAT_CLIENT("main")
```

A platform whose options are generic, like grammY's context type, can restate the inherited methods with
`declare static forRoot: <TContext>(options: Options<TContext>) => DynamicModule;`, which adds no code.

### `BotsRegistry`

A platform module extends the registry with its own entry type and platform name. The name prefixes error
messages:

```ts
import { BotsRegistry } from "@mdreal/nestjs-bots";

interface ChatBotEntry {
  readonly client: ChatClient;
}

export class ChatBotsRegistry extends BotsRegistry<ChatBotEntry> {
  constructor() {
    super("chat");
  }
}

const registry = new ChatBotsRegistry();
registry.set("main", { client });
registry.get("main"); // ChatBotEntry | undefined
registry.names(); // ["main"]
registry.set("main", { client }); // throws: chat: bot "main" already exists
```

`guardBinding(key)` returns `true` the first time it sees a key and `false` afterwards. Decorator binders use it
so a handler is never bound to the same bot twice.

### Shared decorators

Platform packages re-export these, so apps import them from the platform package:

| Decorator               | Target          | Effect                                                                         |
| ----------------------- | --------------- | ------------------------------------------------------------------------------ |
| `@Scope(name)`          | class           | Binds the class's handlers to one bot only                                     |
| `@Scopes(names)`        | class           | Binds the class's handlers to the listed bots only                             |
| `@Hears(text \| regex)` | method          | Handles text messages equal to the string or matching the pattern              |
| `@Use(...middlewares)`  | class or method | Middlewares run before the handler; class ones first, then method ones         |
| `@Ctx()`                | parameter       | Injects the handler context (grammY `Context`, Discord interaction or message) |
| `@Args()`               | parameter       | Injects every raw argument of the event as an array                            |

A handler without parameter decorators is called with the platform's default arguments. A parameter decorator the
platform does not support fails the bootstrap, naming the handler.

A platform adds its own parameter decorators with `createBotParamDecorator(kind)` and resolves each `kind` in its
binder through `createArgsBuilder(params, resolvers, where)`.

### `makeToken`

```ts
import { makeToken } from "@mdreal/nestjs-bots";

export const CHAT_CLIENT = (name: string) => makeToken(`CHAT_CLIENT:${name}`);
```

### `makeLogger`

```ts
import { makeLogger } from "@mdreal/nestjs-bots";

const logger = makeLogger("ChatBot:main", { level: "warn" });
logger.log("connected"); // skipped: below "warn"
logger.warn("rate limited"); // logged with the "ChatBot:main" context
```

- `cfg` omitted, `false` or `{ enabled: false }`: a no-op logger.
- `cfg` is `true`: logs at `"info"` level.
- `cfg` is an object: `enabled` defaults to `true`, `level` to `"info"`.

## License

Licensed under the [Apache License 2.0](./LICENSE).
