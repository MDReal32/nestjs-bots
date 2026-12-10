/*
 * Copyright 2025 MDReal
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
import type { Context as GrammyContext } from "grammy";

import { type Class, createBotsModule, makeToken } from "@mdreal/nestjs-bots";
import { type DynamicModule, Module } from "@nestjs/common";

import { TelegramDecoratorsBinder } from "../binder";
import { type BotEntry, TelegramBotsRegistry } from "../registry";
import { TelegramBotRunner } from "../runtime";
import { TG_API, TG_BOT, TG_OPTIONS, TG_WEBHOOK_CALLBACK } from "../tokens";
import type { BotInstanceOptions, TelegramModuleAsyncOptions } from "../types";
import { RegistryModule } from "./registry.module";

const TelegramBotsModule = createBotsModule<BotInstanceOptions, BotEntry, TelegramBotsRegistry>({
  registryModule: RegistryModule,
  registry: TelegramBotsRegistry,
  binder: TelegramDecoratorsBinder,
  optionsToken: TG_OPTIONS,
  entryToken: name => makeToken(`TG_ENTRY:${name}`),
  exposes: [
    { token: TG_BOT, select: entry => entry.bot },
    { token: TG_API, select: entry => entry.api },
    { token: TG_WEBHOOK_CALLBACK, select: entry => entry.callback }
  ],
  createEntry: (options, registry) => new TelegramBotRunner(options, registry).run()
});

/**
 * TelegramModule
 *
 * A NestJS DynamicModule that integrates [grammY](https://grammy.dev/) Telegram bots
 * into the NestJS ecosystem. Supports multiple bots, decorator-based handlers, and
 * dependency injection.
 *
 * The shared wiring comes from `createBotsModule` in `@mdreal/nestjs-bots`; this module
 * supplies the Telegram parts (registry, decorator binder, `TG_*` tokens and the bot runner).
 */
@Module({})
export class TelegramModule extends TelegramBotsModule {
  /**
   * Registers a bot instance synchronously.
   *
   * @typeParam TContext - Custom grammY context type (defaults to `GrammyContext`).
   *
   * @param options - Configuration for the bot instance.
   *   - `name`: Unique name for this bot.
   *   - `token`: Telegram bot token.
   *   - `mode`: `"auto" | "polling" | "webhook"` (default: `"auto"`).
   *   - `logging`: Enable NestJS logger output.
   *   - `middlewares`, `apiPlugins`, `rateLimit`, etc.
   *
   * @returns A NestJS DynamicModule exposing providers:
   *   - `TG_OPTIONS(name)` → Bot options
   *   - `TG_BOT(name)` → grammY Bot instance
   *   - `TG_API(name)` → grammY API instance
   *   - `TG_WEBHOOK_CALLBACK(name)` → Webhook callback handler
   */
  declare static forRoot: <TContext extends GrammyContext = GrammyContext>(
    options: BotInstanceOptions<TContext>
  ) => DynamicModule;

  /**
   * Registers a bot instance asynchronously.
   *
   * Useful when bot configuration depends on async providers
   * (e.g., ConfigService, external secrets).
   *
   * @typeParam TContext - Custom grammY context type (defaults to `GrammyContext`).
   *
   * @param asyncOptions - Async configuration for the bot.
   *   - `name`: Unique name for this bot.
   *   - `useFactory`: Factory returning `BotInstanceOptions<C>`.
   *   - `imports`: Additional NestJS modules to import.
   *
   * @returns A NestJS DynamicModule exposing the same providers as `forRoot`.
   */
  declare static forRootAsync: <
    TContext extends GrammyContext = GrammyContext,
    TDeps extends readonly Class[] = readonly Class[]
  >(
    asyncOptions: TelegramModuleAsyncOptions<TContext, TDeps>
  ) => DynamicModule;
}
