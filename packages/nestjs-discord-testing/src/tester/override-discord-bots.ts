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
import { DISCORD_ENTRY, DISCORD_OPTIONS, type DiscordBotOptions, DiscordBotsRegistry } from "@mdreal/nestjs-discord";
import type { TestingModuleBuilder } from "@nestjs/testing";

import { createTestingEntry } from "./create-testing-entry";

/**
 * `overrideDiscordBots(builder, ...names)`
 *
 * Turns bots registered by the application's own `DiscordModule` into test bots: they keep
 * their options and handlers, but never connect to Discord and use the fake REST API.
 *
 * @example
 * ```ts
 * const moduleRef = await overrideDiscordBots(Test.createTestingModule({ imports: [AppModule] }), "main").compile();
 * await moduleRef.init();
 * const tester = getDiscordTester(moduleRef, "main");
 * ```
 *
 * @param builder - The testing module builder.
 * @param names - The bot names to override.
 * @returns The same builder.
 */
export const overrideDiscordBots = (builder: TestingModuleBuilder, ...names: readonly string[]) => {
  if (names.length === 0) {
    throw new Error("nestjs-discord-testing: overrideDiscordBots() needs at least one bot name");
  }

  for (const name of names) {
    builder.overrideProvider(DISCORD_ENTRY(name)).useFactory({
      factory: (registry: DiscordBotsRegistry, options: DiscordBotOptions) => createTestingEntry(options, registry),
      inject: [DiscordBotsRegistry, DISCORD_OPTIONS(name)]
    });
  }

  return builder;
};
