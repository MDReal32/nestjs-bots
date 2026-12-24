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

import { type DynamicModule, Module, type Type } from "@nestjs/common";

import type { BotsRegistry } from "../registry";
import type { BotModuleOptions, BotsModuleAsyncOptions, BotsModuleDefinition, Class, InjectInstances } from "../types";
import { buildBotsDynamicModule } from "./build-bots-dynamic-module";

/**
 * `createBotsModule`
 *
 * Creates the base module class of a bot platform. The returned class has `forRoot` and
 * `forRootAsync`, which register one named bot each and do the wiring every platform shares;
 * the `definition` supplies the platform-specific parts.
 *
 * Both methods return a `DynamicModule` whose `module` is the class they are called on,
 * so a platform module extends the returned class:
 *
 * @example
 * ```ts
 * const ChatBotsModule = createBotsModule<ChatBotOptions, ChatBotEntry, ChatBotsRegistry>({
 *   registryModule: ChatRegistryModule,
 *   registry: ChatBotsRegistry,
 *   optionsToken: CHAT_OPTIONS,
 *   entryToken: name => makeToken(`CHAT_ENTRY:${name}`),
 *   exposes: [{ token: CHAT_CLIENT, select: entry => entry.client }],
 *   createEntry: (options, registry) => startChatBot(options, registry)
 * });
 *
 * @Module({})
 * export class ChatModule extends ChatBotsModule {}
 *
 * ChatModule.forRoot({ name: "main", token: "..." });
 * ```
 *
 * @param definition - The platform-specific parts.
 * @returns A module class with `forRoot` and `forRootAsync`.
 */
export const createBotsModule = <TOptions extends BotModuleOptions, TEntry, TRegistry extends BotsRegistry<TEntry>>(
  definition: BotsModuleDefinition<TOptions, TEntry, TRegistry>
) => {
  @Module({})
  class BotsModule {
    /**
     * Registers a bot synchronously.
     *
     * @param options - The bot options.
     * @returns A `DynamicModule` exporting the options token and every exposed token.
     */
    static forRoot(this: Type, options: TOptions): DynamicModule {
      return buildBotsDynamicModule({
        // biome-ignore lint/complexity/noThisInStatic: `this` is the platform subclass (e.g. TelegramModule), which must own the registration
        module: this,
        definition,
        name: options.name,
        global: options.isGlobal,
        optionsProvider: {
          provide: definition.optionsToken(options.name),
          useValue: options
        }
      });
    }

    /**
     * Registers a bot asynchronously, with options from a factory.
     *
     * The factory result is merged with `name` before the bot is created.
     *
     * @typeParam TDeps - The providers injected into `useFactory`, inferred from `inject`.
     * @param asyncOptions - The bot name, the options factory and its dependencies.
     * @returns A `DynamicModule` exporting the options token and every exposed token.
     */
    static forRootAsync<TDeps extends readonly Class[] = readonly Class[]>(
      this: Type,
      asyncOptions: BotsModuleAsyncOptions<TOptions, TDeps>
    ): DynamicModule {
      const { name } = asyncOptions;

      return buildBotsDynamicModule({
        // biome-ignore lint/complexity/noThisInStatic: `this` is the platform subclass (e.g. TelegramModule), which must own the registration
        module: this,
        definition,
        name,
        global: asyncOptions.isGlobal,
        optionsProvider: {
          provide: definition.optionsToken(name),
          inject: [...(asyncOptions.inject ?? [])],
          useFactory: async (...deps: InjectInstances<TDeps>) => ({
            ...(await asyncOptions.useFactory(...deps)),
            name
          })
        },
        imports: asyncOptions.imports
      });
    }
  }

  return BotsModule;
};
