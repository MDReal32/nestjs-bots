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

import { DISCORD_CLIENT } from "@mdreal/nestjs-discord";
import type { TestingModule } from "@nestjs/testing";

import { testerOf } from "./tester-of";

/**
 * Gets the tester of a test bot from a compiled testing module.
 *
 * @param moduleRef - The testing module.
 * @param name - The bot name. Default `"default"`, the bot `DiscordTestingModule` registers without `bots`.
 * @returns The bot's tester.
 */
export const getDiscordTester = (moduleRef: Pick<TestingModule, "get">, name = "default") =>
  testerOf(moduleRef.get<string, Client>(DISCORD_CLIENT(name), { strict: false }), name);
