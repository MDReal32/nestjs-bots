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

import { DiscordDecoratorsBinder } from "../binder";
import type { DiscordBotEntry } from "../registry";
import { DiscordBotsRegistry } from "../registry";
import { startDiscordBot } from "../runtime";
import { DISCORD_CLIENT, DISCORD_OPTIONS, DISCORD_REST } from "../tokens";
import type { DiscordBotOptions } from "../types";
import { DiscordRegistryModule } from "./registry.module";

const DiscordBotsModule = createBotsModule<DiscordBotOptions, DiscordBotEntry, DiscordBotsRegistry>({
  registryModule: DiscordRegistryModule,
  registry: DiscordBotsRegistry,
  binder: DiscordDecoratorsBinder,
  optionsToken: DISCORD_OPTIONS,
  entryToken: name => makeToken(`DISCORD_ENTRY:${name}`),
  exposes: [
    { token: DISCORD_CLIENT, select: entry => entry.client },
    { token: DISCORD_REST, select: entry => entry.client.rest }
  ],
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
 * Each registration exports `DISCORD_OPTIONS(name)`, `DISCORD_CLIENT(name)` and `DISCORD_REST(name)`;
 * inject them with `@InjectOptions(name)`, `@InjectClient(name)` and `@InjectRest(name)`.
 * Decorated handlers bind at bootstrap; clients are destroyed on application shutdown.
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
