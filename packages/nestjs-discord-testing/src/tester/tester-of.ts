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

import { TESTERS } from "./testers";

/**
 * Finds the tester of a client.
 *
 * @param client - A bot client.
 * @param name - The bot name, for the error message.
 * @returns The tester.
 * @throws When the client is a real one, not a test bot.
 */
export const testerOf = (client: Client, name: string) => {
  const tester = TESTERS.get(client);

  if (!tester) {
    throw new Error(
      `nestjs-discord-testing: bot "${name}" is not a test bot; register it with DiscordTestingModule or overrideDiscordBots()`
    );
  }

  return tester;
};
