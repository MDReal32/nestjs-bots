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

import type { Type } from "@nestjs/common";

import type { BotModuleOptions } from "./bot-module-options";
import type { Class } from "./class";
import type { InjectInstances } from "./inject-instances";

/**
 * Async options for registering a bot with a bots module's `forRootAsync`.
 *
 * Supports factory-based configuration with dependency injection,
 * useful when options depend on values from a config service, env service,
 * or other NestJS providers.
 *
 * @typeParam TOptions - The platform's bot options.
 * @typeParam TDeps - The providers injected into `useFactory`.
 */
export interface BotsModuleAsyncOptions<
  TOptions extends BotModuleOptions,
  TDeps extends readonly Class[] = readonly Class[]
> {
  /**
   * Unique bot name.
   *
   * Each async registration must provide its own name.
   */
  readonly name: string;

  /**
   * Registers the bot's module as global, so every module can inject the bot's tokens
   * (such as `@InjectBot(name)`) without importing the registration.
   *
   * It is set here and not in `useFactory`: Nest needs it before the factory runs.
   *
   * @default false
   */
  readonly isGlobal?: boolean;

  /**
   * A factory function returning the bot options, without `name` and `isGlobal`.
   *
   * May return the options directly or a `Promise` of them.
   */
  readonly useFactory: (
    ...deps: InjectInstances<TDeps>
  ) => Promise<Omit<TOptions, "name" | "isGlobal">> | Omit<TOptions, "name" | "isGlobal">;

  /**
   * Providers to inject into `useFactory`.
   *
   * Works the same as `@Module({ providers })` injection tokens.
   */
  readonly inject?: TDeps;

  /**
   * Additional modules to import when resolving the factory.
   *
   * Useful if the factory depends on services from other modules.
   */
  readonly imports?: Type[];
}
