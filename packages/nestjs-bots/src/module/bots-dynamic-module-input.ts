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

import type { ModuleMetadata, Provider, Type } from "@nestjs/common";

import type { BotsRegistry } from "../registry";
import type { BotModuleOptions, BotsModuleDefinition } from "../types";

/**
 * Everything `buildBotsDynamicModule` needs for one bot registration.
 */
export interface BotsDynamicModuleInput<
  TOptions extends BotModuleOptions,
  TEntry,
  TRegistry extends BotsRegistry<TEntry>
> {
  /** The module class the registration belongs to (the platform module). */
  readonly module: Type;

  /** The platform definition passed to `createBotsModule`. */
  readonly definition: BotsModuleDefinition<TOptions, TEntry, TRegistry>;

  /** The bot name. */
  readonly name: string;

  /** Provides the bot's options under `definition.optionsToken(name)`. */
  readonly optionsProvider: Provider;

  /** Registers the module as global, so every module can inject the bot's tokens. */
  readonly global?: boolean;

  /** Extra modules to import, e.g. the ones an async options factory depends on. */
  readonly imports?: ModuleMetadata["imports"];
}
