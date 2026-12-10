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
import type { DiscordBotEntry, DiscordBotOptions, DiscordBotsRegistry } from "@mdreal/nestjs-discord";

import { createTestClient } from "../client";
import { createTestUser, nextSnowflake } from "../payloads";
import { FakeDiscordRest } from "../rest";
import { DiscordBotTester } from "./discord-bot-tester";
import { TESTERS } from "./testers";
import type { TestingBotOptions } from "./testing-bot-options";

/**
 * Registers a test bot in place of `startDiscordBot`: same validation, registry entry and
 * `onReady` call, but with a ready client on the fake REST API and no gateway connection.
 * Handler errors are recorded on the tester, then passed to the bot's own `onError`.
 *
 * @param options - The bot options.
 * @param registry - The Discord bots registry.
 * @returns The bot entry.
 */
export const createTestingEntry = async (
  options: TestingBotOptions,
  registry: DiscordBotsRegistry
): Promise<DiscordBotEntry> => {
  if (!options.name) {
    throw new Error("discord: 'name' is required");
  }
  if (registry.has(options.name)) {
    throw new Error(`discord: bot "${options.name}" already exists`);
  }

  const { botUser: botUserOptions, applicationId = nextSnowflake(), ...botOptions } = options;
  const botUser = createTestUser({ username: options.name, bot: true, ...botUserOptions });
  const rest = new FakeDiscordRest(botUser, applicationId);
  const recorded: { tester?: DiscordBotTester } = {};
  const entryOptions: DiscordBotOptions = Object.freeze({
    ...botOptions,
    token: botOptions.token || "test-token",
    onError: (error: Error) => {
      recorded.tester?.errors.push(error);
      botOptions.onError?.(error);
    }
  });

  const client = createTestClient(entryOptions, rest, botUser, applicationId);
  const tester = new DiscordBotTester(options.name, client, rest, botUser);
  recorded.tester = tester;
  TESTERS.set(client, tester);

  await entryOptions.onReady?.(client);

  const entry: DiscordBotEntry = Object.freeze({ client, options: entryOptions });
  registry.set(options.name, entry);
  return entry;
};
