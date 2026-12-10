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
import type { Client } from "discord.js";

import { createBotsModule } from "@mdreal/nestjs-bots";
import {
  DISCORD_CLIENT,
  DISCORD_ENTRY,
  DISCORD_OPTIONS,
  DISCORD_REST,
  type DiscordBotEntry,
  DiscordBotsRegistry,
  DiscordDecoratorsBinder,
  DiscordRegistryModule
} from "@mdreal/nestjs-discord";
import { type DynamicModule, Module, type Provider } from "@nestjs/common";

import { createTestingEntry, DiscordBotTester, type TestingBotOptions, testerOf } from "../tester";
import { DISCORD_TESTER } from "../testing-tokens";
import type { DiscordTestingBotOptions, DiscordTestingModuleOptions } from "../types";

const TestingBotsModule = createBotsModule<TestingBotOptions, DiscordBotEntry, DiscordBotsRegistry>({
  registryModule: DiscordRegistryModule,
  registry: DiscordBotsRegistry,
  binder: DiscordDecoratorsBinder,
  optionsToken: DISCORD_OPTIONS,
  entryToken: DISCORD_ENTRY,
  exposes: [
    { token: DISCORD_CLIENT, select: entry => entry.client },
    { token: DISCORD_REST, select: entry => entry.client.rest }
  ],
  createEntry: createTestingEntry
});

const toBotOptions = (bot: DiscordTestingBotOptions): TestingBotOptions => ({
  token: "test-token",
  intents: [],
  ...bot
});

/**
 * `DiscordTestingModule`
 *
 * Registers test bots with the same tokens, registry and decorator binder as `DiscordModule`,
 * so handlers and `@InjectClient(name)` work unchanged, but each bot is ready without connecting
 * to Discord and talks to an in-memory REST API.
 *
 * Exports `DiscordBotTester` (the first bot's) and `DISCORD_TESTER(name)` for each bot.
 *
 * @example
 * ```ts
 * const moduleRef = await Test.createTestingModule({
 *   imports: [DiscordTestingModule.forRoot({ imports: [CommandsModule] })]
 * }).compile();
 * await moduleRef.init();
 *
 * const tester = moduleRef.get(DiscordBotTester);
 * await tester.slashCommand("ping");
 * expect(tester).toHaveReplied("pong");
 * ```
 */
@Module({})
export class DiscordTestingModule {
  /**
   * Registers test bots and the modules under test.
   *
   * @param options - The modules under test and the bots. Default: one bot named `"default"`.
   * @returns The dynamic module.
   */
  static forRoot(options: DiscordTestingModuleOptions = {}): DynamicModule {
    const bots = options.bots ?? [{ name: "default" }];
    const [first] = bots;

    if (!first) {
      throw new Error("nestjs-discord-testing: DiscordTestingModule.forRoot() needs at least one bot");
    }

    const testerProviders = bots.map<Provider>(bot => ({
      provide: DISCORD_TESTER(bot.name),
      inject: [DISCORD_CLIENT(bot.name)],
      useFactory: (client: Client) => testerOf(client, bot.name)
    }));

    return {
      module: DiscordTestingModule,
      imports: [
        ...(options.imports ?? []),
        ...bots.map<DynamicModule>(bot => ({ ...TestingBotsModule.forRoot(toBotOptions(bot)), global: true }))
      ],
      providers: [...testerProviders, { provide: DiscordBotTester, useExisting: DISCORD_TESTER(first.name) }],
      exports: [DiscordBotTester, ...bots.map(bot => DISCORD_TESTER(bot.name))]
    };
  }
}
