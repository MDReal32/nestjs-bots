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

import type { BotsRegistry } from "../registry";
import type { Token } from "../tokens";
import type { BotModuleOptions } from "./bot-module-options";
import type { BotsModuleExposure } from "./bots-module-exposure";

/**
 * What a platform provides to `createBotsModule`.
 *
 * The bots module owns the wiring every platform shares (discovery, the options provider,
 * the entry provider, exposed providers and exports). The definition supplies the
 * platform-specific parts.
 *
 * @typeParam TOptions - The platform's bot options.
 * @typeParam TEntry - The platform-specific entry stored for each bot.
 * @typeParam TRegistry - The platform's registry class.
 */
export interface BotsModuleDefinition<
  TOptions extends BotModuleOptions,
  TEntry,
  TRegistry extends BotsRegistry<TEntry>
> {
  /** A global module that provides `registry`. Imported by every registration. */
  readonly registryModule: Type;

  /** The platform's registry class, injected into `createEntry`. */
  readonly registry: Type<TRegistry>;

  /** An optional provider that binds decorated handlers to the bots, e.g. on application bootstrap. */
  readonly binder?: Type;

  /** Builds the token of the bot's options provider. */
  readonly optionsToken: (name: string) => Token;

  /** Builds the token of the bot's entry provider. */
  readonly entryToken: (name: string) => Token;

  /** The values exposed for injection, read from the entry. */
  readonly exposes: readonly BotsModuleExposure<TEntry>[];

  /** Creates the bot, registers it in the registry and returns its entry. */
  readonly createEntry: (options: TOptions, registry: TRegistry) => Promise<TEntry> | TEntry;
}
