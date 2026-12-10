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

import type { BotsModuleAsyncOptions, Class } from "@mdreal/nestjs-bots";

import type { BotInstanceOptions } from "./bot-instance-options";

/**
 * Async options for registering a bot with `TelegramModule.forRootAsync`.
 *
 * Supports factory-based configuration with dependency injection,
 * useful when options depend on values from a config service, env service,
 * or other NestJS providers.
 *
 * @example
 * ```ts
 * TelegramModule.forRootAsync({
 *   name: "mybot",
 *   useFactory: async (config: ConfigService) => ({
 *     token: config.get("TELEGRAM_TOKEN"),
 *     logging: true,
 *   }),
 *   inject: [ConfigService],
 * })
 * ```
 *
 * @typeParam TContext - The grammY context type.
 * @typeParam TDeps - The providers injected into `useFactory`.
 */
export interface TelegramModuleAsyncOptions<
  TContext extends GrammyContext = GrammyContext,
  TDeps extends readonly Class[] = readonly Class[]
> extends BotsModuleAsyncOptions<BotInstanceOptions<TContext>, TDeps> {}
