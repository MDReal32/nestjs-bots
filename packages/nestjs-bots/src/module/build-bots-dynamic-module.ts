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

import type { DynamicModule, Provider } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import type { BotsRegistry } from "../registry";
import type { BotModuleOptions } from "../types";
import type { BotsDynamicModuleInput } from "./bots-dynamic-module-input";

/**
 * `buildBotsDynamicModule`
 *
 * Builds the `DynamicModule` for one bot registration:
 *
 * - imports the platform's registry module and Nest's `DiscoveryModule`
 * - provides the options, then the entry (created once by `definition.createEntry`)
 * - provides every exposed value off that entry
 * - adds the platform's binder, if any
 * - exports the options token and every exposed token
 */
export const buildBotsDynamicModule = <
  TOptions extends BotModuleOptions,
  TEntry,
  TRegistry extends BotsRegistry<TEntry>
>(
  input: BotsDynamicModuleInput<TOptions, TEntry, TRegistry>
): DynamicModule => {
  const { module, definition, name, optionsProvider, global = false, imports = [] } = input;
  const optionsToken = definition.optionsToken(name);
  const entryToken = definition.entryToken(name);

  const entryProvider: Provider = {
    provide: entryToken,
    inject: [definition.registry, optionsToken],
    useFactory: (registry: TRegistry, options: TOptions) => definition.createEntry(options, registry)
  };

  const exposedProviders = definition.exposes.map<Provider>(exposure => ({
    provide: exposure.token(name),
    inject: [entryToken],
    useFactory: (entry: TEntry) => exposure.select(entry)
  }));

  const binderProviders = definition.binder ? [definition.binder] : [];

  return {
    global,
    module,
    imports: [definition.registryModule, DiscoveryModule, ...imports],
    providers: [optionsProvider, entryProvider, ...exposedProviders, ...binderProviders],
    exports: [optionsToken, ...definition.exposes.map(exposure => exposure.token(name))]
  };
};
