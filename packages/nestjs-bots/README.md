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

| Export                                   | Kind     | Purpose                                                                       |
| ---------------------------------------- | -------- | ----------------------------------------------------------------------------- |
| `BotsRegistry<TEntry>`                   | class    | In-memory registry of named bot entries, with duplicate-binding protection    |
| `makeToken(name)` / `Token`              | function | Branded string used as a NestJS injection token                               |
| `makeLogger(context, cfg?)`              | function | NestJS `Logger` filtered by `LoggingOptions`, or a no-op logger when disabled |
| `LoggingOptions`, `LogLevel`, `LoggerFn` | types    | Per-bot logging configuration                                                 |
| `Class<T>`                               | type     | Abstract constructor type, for typed `inject` lists                           |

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
