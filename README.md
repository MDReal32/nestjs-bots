<h1 align="center">NestJS Bots</h1>

<p align="center">
  <b>Build Telegram and Discord bots the NestJS way.</b><br>
  Register bots as modules, write handlers as decorated methods of your providers, inject anything,<br>
  and test it all without a token. One shared core, so every platform works the same way.
</p>

<p align="center">
  <a href="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MDReal32/nestjs-bots/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <img alt="NestJS 10, 11, 12" src="https://img.shields.io/badge/NestJS-10%20%7C%2011%20%7C%2012-e0234e">
  <img alt="Telegram via grammY" src="https://img.shields.io/badge/Telegram-grammY-26a5e4">
  <img alt="Discord via discord.js" src="https://img.shields.io/badge/Discord-discord.js-5865f2">
  <img alt="Node.js 22+" src="https://img.shields.io/badge/node-%E2%89%A522-5fa04e">
  <img alt="Written in TypeScript" src="https://img.shields.io/badge/written%20in-TypeScript-3178c6">
  <a href="./LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-2ea44f"></a>
</p>

<p align="center">
  <a href="#packages"><b>Packages</b></a> ·
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#one-way-of-working"><b>One way of working</b></a> ·
  <a href="#how-it-fits-together"><b>Architecture</b></a> ·
  <a href="#development"><b>Development</b></a> ·
  <a href="#releases"><b>Releases</b></a> ·
  <a href="#contributing"><b>Contributing</b></a>
</p>

## Why

Bot libraries such as [grammY](https://grammy.dev) and [discord.js](https://discord.js.org) are great at talking to
their platform. Inside a NestJS app, though, you still end up wiring them by hand: creating clients, passing them
around, registering handlers, stopping them on shutdown and faking them in tests.

NestJS Bots does that wiring for you. Each platform package turns its library into a Nest module. Handlers are
methods of ordinary providers, bots are injected by name, and every bot can be tested without the network. All the
packages build on one core, so what you learn for Telegram also works for Discord.

## Packages

| Package                                                             | Version                                                                                                                                                 | What it is for                                                                        |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [`@mdreal/nestjs-grammy`](packages/nestjs-grammy)                   | [![npm](https://img.shields.io/npm/v/@mdreal/nestjs-grammy?color=cb3837&label=)](https://www.npmjs.com/package/@mdreal/nestjs-grammy)                   | **Telegram bots** with grammY: commands, messages, keyboards, conversations, webhooks |
| [`@mdreal/nestjs-grammy-testing`](packages/nestjs-grammy-testing)   | [![npm](https://img.shields.io/npm/v/@mdreal/nestjs-grammy-testing?color=cb3837&label=)](https://www.npmjs.com/package/@mdreal/nestjs-grammy-testing)   | **Testing Telegram bots**: updates through the real pipeline, recorded API calls      |
| [`@mdreal/nestjs-discord`](packages/nestjs-discord)                 | [![npm](https://img.shields.io/npm/v/@mdreal/nestjs-discord?color=cb3837&label=)](https://www.npmjs.com/package/@mdreal/nestjs-discord)                 | **Discord bots** with discord.js: slash commands, components, events                  |
| [`@mdreal/nestjs-discord-testing`](packages/nestjs-discord-testing) | [![npm](https://img.shields.io/npm/v/@mdreal/nestjs-discord-testing?color=cb3837&label=)](https://www.npmjs.com/package/@mdreal/nestjs-discord-testing) | **Testing Discord bots**: simulated interactions on an in-memory Discord API          |
| [`@mdreal/nestjs-bots`](packages/nestjs-bots)                       | [![npm](https://img.shields.io/npm/v/@mdreal/nestjs-bots?color=cb3837&label=)](https://www.npmjs.com/package/@mdreal/nestjs-bots)                       | **The shared core**, for adding a platform. Apps get it through a platform package    |

Each package's README is its full documentation.

### grammY 2.0 preview (`next`)

The `next` dist-tag tracks grammY 2.0, which is in beta and published **only on [JSR](https://jsr.io/@grammyjs/grammy)**. Point the `@jsr` scope at JSR's npm registry, then install the preview together with the same grammY build:

```ini
# .npmrc (npm, pnpm, bun)
@jsr:registry=https://npm.jsr.io
```

```yaml
# .yarnrc.yml (yarn)
npmScopes:
  jsr:
    npmRegistryServer: "https://npm.jsr.io"
```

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

Installing `grammy` under the same alias keeps a single grammY copy, so `import { Context } from "grammy"` in your app resolves to v2. Coming from 1.x? Follow the **[migration guide](MIGRATION.md)**: handler changes (for example `ctx.reply` → `ctx.send`), `apiPlugins` and `polling` behaviour, sequential polling via grammY's built-in `bot.start()` instead of `@grammyjs/runner`, and Jest setup. `@Conversation()` has not been verified against grammY 2.0 yet.

## Quick start

Install the package for your platform, register a bot, and decorate a method. The two platforms look the same:

<table>
  <tr>
    <th width="50%">Telegram</th>
    <th width="50%">Discord</th>
  </tr>
  <tr>
    <td valign="top">

```bash
npm install @mdreal/nestjs-grammy
```

```ts
@Module({
  imports: [
    TelegramModule.forRoot({
      name: "main",
      token: process.env.TELEGRAM_TOKEN!
    })
  ],
  providers: [Handlers]
})
export class AppModule {}

@Injectable()
export class Handlers {
  @Command("ping", { description: "Ping" })
  async ping(ctx: Context) {
    await ctx.send("pong");
  }
}
```

  </td>
    <td valign="top">

```bash
npm install @mdreal/nestjs-discord discord.js
```

```ts
@Module({
  imports: [
    DiscordModule.forRoot({
      name: "main",
      token: process.env.DISCORD_TOKEN!,
      intents: [DiscordModule.IntentBits.Guilds]
    })
  ],
  providers: [Handlers]
})
export class AppModule {}

@Injectable()
export class Handlers {
  @SlashCommand({ name: "ping", description: "Ping" })
  async ping(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply("pong");
  }
}
```

  </td>
  </tr>
  <tr>
    <td><a href="packages/nestjs-grammy/README.md#quick-start">Telegram quick start →</a></td>
    <td><a href="packages/nestjs-discord/README.md#quick-start">Discord quick start →</a></td>
  </tr>
</table>

A working Telegram app lives in [`samples/simple-usage`](samples/simple-usage), with the same tests run under Jest,
Vitest, Bun and node:test.

## One way of working

Whatever the platform, these work the same way, because they come from the
[shared core](packages/nestjs-bots):

|                             |                                                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Bots are modules**        | `forRoot()` and `forRootAsync()` register a named bot, so config can come from `ConfigService` or any provider.            |
| **Many bots, one app**      | Register as many bots as you like. `@Scope("name")` and `@Scopes([...])` decide which bot runs a class's handlers.         |
| **Handlers are providers**  | Any `@Injectable()` can hold handlers, with constructor injection like the rest of your app.                               |
| **Shared decorators**       | `@Hears` for message text, `@Use` for middlewares, `@Ctx()` and `@Args()` for handler arguments.                           |
| **Inject by name**          | `@InjectBot("main")` on Telegram, `@InjectClient("main")` on Discord, plus each bot's API and options.                     |
| **Mistakes fail early**     | Unsupported or half-decorated parameters, duplicate bots and conflicting commands fail at bootstrap.                       |
| **Clean lifecycle**         | Bots start before your app is ready, and `app.close()` stops them.                                                         |
| **Testable without tokens** | Each platform has a testing package that runs your real handlers without the network, with matchers for what the bot sent. |
| **Platform types**          | Options and contexts use grammY's and discord.js's own types, so their docs apply as they are.                             |

## How it fits together

```mermaid
flowchart LR
  app["Your NestJS app"]

  subgraph platforms ["Platform packages"]
    grammy["@mdreal/nestjs-grammy"]
    discord["@mdreal/nestjs-discord"]
  end

  subgraph testing ["Testing packages"]
    grammyTesting["@mdreal/nestjs-grammy-testing"]
    discordTesting["@mdreal/nestjs-discord-testing"]
  end

  core["@mdreal/nestjs-bots<br/>module factory · registry · shared decorators · binder helpers"]

  app --> grammy
  app --> discord
  app -. tests .-> grammyTesting
  app -. tests .-> discordTesting
  grammyTesting --> grammy
  discordTesting --> discord
  grammy --> core
  discord --> core
  grammy --> grammyLib["grammY"]
  discord --> discordLib["discord.js"]
```

- **The core** knows nothing about any platform. It provides the module factory behind `forRoot`, the bot registry,
  the shared decorators, and the binder helpers that turn decorated methods into handlers.
- **A platform package** adds what is specific to its platform: starting the bot, its own decorators (`@Command`,
  `@SlashCommand`, `@Button`, …), its injection tokens and its runtime.
- **A testing package** swaps the network for an in-memory fake, and keeps the rest of the platform package as it is.

Want another platform? The [core's README](packages/nestjs-bots) shows how one is built.

## Repository layout

```
packages/
  nestjs-bots              the shared core: module factory, registry, shared decorators, binder helpers
  nestjs-grammy            Telegram bots with grammY
  nestjs-grammy-testing    testing toolkit for nestjs-grammy
  nestjs-discord           Discord bots with discord.js
  nestjs-discord-testing   testing toolkit for nestjs-discord
samples/
  simple-usage             a Telegram bot app, tested with Jest, Vitest, Bun and node:test
.github/workflows/ci.yml   checks on Node 22 and 24, and the release job
```

## Development

An [Nx](https://nx.dev) workspace with Yarn 4 workspaces and [Biome](https://biomejs.dev). You need Node.js 22 or
later, and Corepack for Yarn.

```bash
corepack enable
yarn install

yarn nx run-many -t build typecheck lint test           # every package
yarn nx run-many -t test:jest test:vitest test:node     # the sample app's suites
yarn nx run nestjs-discord:test                         # one project
yarn format                                             # Biome: format and fix
```

<details>
<summary><b>What CI checks</b></summary>

Every pull request and every push to `master` runs on Node 22 and 24:

- build, typecheck, lint and test for every package;
- the sample app's Vitest and node:test suites;
- its Jest suite on Node 24 only, because NestJS 12 is ESM-only and Jest can load ESM from CommonJS only on Node 24.9
  or later.

</details>

<details>
<summary><b>Repository rules</b></summary>

[`RULES.md`](RULES.md) governs code structure and style: one exported entity per file, no `any` where a type can be
named, failing closed, and explicit boundaries between the core, each platform and its library.

</details>

## Releases

Each package is versioned and published on its own, with [Nx Release](https://nx.dev/features/manage-releases):

- **From commits:** a push to `master` releases every package that changed, with the bump derived from
  [Conventional Commits](https://www.conventionalcommits.org) (`fix:` → patch, `feat:` → minor, breaking → major;
  `0.x` packages bump one level lower). Packages that depend on a released one follow.
- **Tags and changelogs:** each release is tagged `<package>@<version>` and gets an entry in the package's
  `CHANGELOG.md`.
- **By hand:** the CI workflow can also be run manually, with a `specifier` (e.g. `minor` or `2.0.0`), a list of
  `projects`, and a `dry-run` switch to preview.
- **Safe to re-run:** publishing skips versions already on npm, so a failed publish is fixed by running the workflow
  again.

## Roadmap

Ideas for the Telegram module, open for discussion:

- `@AdminOnly()`: restrict handlers to configured admin user IDs.
- `@PrivateChat()` and `@GroupChat()`: run handlers only in some chat types.
- `@Throttle(ms)`: per-user throttling against spam.
- `@Alias("...")`: several triggers for one command.
- `@Fallback()`: a catch-all for unrecognized input.
- An automatic `/help` listing the registered commands.
- A `nest g handler` generator, and starter projects.

Something else in mind? [Open an issue](https://github.com/MDReal32/nestjs-bots/issues/new).

## Contributing

Bug reports, ideas and pull requests are welcome.

- **Bugs and feature requests:** [Issues](https://github.com/MDReal32/nestjs-bots/issues/new). For a larger change,
  open an issue first to discuss it.
- **Code:** follow [`RULES.md`](RULES.md), and run the checks in [Development](#development) before opening a pull
  request. Write commits as [Conventional Commits](https://www.conventionalcommits.org): they decide the next
  release.

## License

[Apache License 2.0](./LICENSE). Copyright © 2025 [MDReal](https://github.com/MDReal32).
