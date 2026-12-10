/*
 * Copyright 2026 MDReal
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { GatewayIntentBits } from "discord.js";

import { createBotsModule, makeToken } from "@mdreal/nestjs-bots";
import { Module } from "@nestjs/common";

import type { DiscordBotEntry } from "../registry";
import { DiscordBotsRegistry } from "../registry";
import { startDiscordBot } from "../runtime";
import { DISCORD_CLIENT, DISCORD_OPTIONS } from "../tokens";
import type { DiscordBotOptions } from "../types";
import { DiscordRegistryModule } from "./registry.module";

const DiscordBotsModule = createBotsModule<DiscordBotOptions, DiscordBotEntry, DiscordBotsRegistry>({
  registryModule: DiscordRegistryModule,
  registry: DiscordBotsRegistry,
  optionsToken: DISCORD_OPTIONS,
  entryToken: name => makeToken(`DISCORD_ENTRY:${name}`),
  exposes: [{ token: DISCORD_CLIENT, select: entry => entry.client }],
  createEntry: startDiscordBot
});

/**
 * `DiscordModule`
 *
 * A NestJS DynamicModule that registers named [discord.js](https://discord.js.org) bots.
 * Each registration logs its client in during bootstrap and exposes it for injection.
 *
 * - `DiscordModule.forRoot(options)` → registers a bot from `DiscordBotOptions`
 * - `DiscordModule.forRootAsync({ name, useFactory, inject, imports })` → same, with options from a factory
 *
 * Each registration exports `DISCORD_OPTIONS(name)` and `DISCORD_CLIENT(name)`; inject the client
 * with `@InjectClient(name)`. Clients are destroyed on application shutdown.
 *
 * @example
 * ```ts
 * @Module({
 *   imports: [
 *     DiscordModule.forRoot({ name: "main", token: process.env.DISCORD_TOKEN, intents: [DiscordModule.IntentBits.Guilds] })
 *   ]
 * })
 * export class AppModule {}
 * ```
 */
@Module({})
export class DiscordModule extends DiscordBotsModule {
  /**
   * discord.js's `GatewayIntentBits`, so `intents` can be written without importing discord.js.
   *
   * It is the same enum object, e.g. `DiscordModule.IntentBits.Guilds === GatewayIntentBits.Guilds`.
   */
  static readonly IntentBits = GatewayIntentBits;
}
