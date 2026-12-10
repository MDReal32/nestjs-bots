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
import { makeToken } from "@mdreal/nestjs-bots";

/**
 * Injection token for a bot's `DiscordBotEntry`, the provider that logs the client in.
 *
 * Tests override it to register a bot without connecting to Discord.
 *
 * @param name - The bot name.
 * @returns The token `DISCORD_ENTRY:<name>`.
 */
export const DISCORD_ENTRY = (name: string) => makeToken(`DISCORD_ENTRY:${name}`);
