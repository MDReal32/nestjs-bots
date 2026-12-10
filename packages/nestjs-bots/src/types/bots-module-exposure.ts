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

import type { Token } from "../tokens";

/**
 * One value a bots module exposes for injection, read from the bot's entry.
 *
 * @example
 * ```ts
 * const exposure: BotsModuleExposure<BotEntry> = { token: TG_BOT, select: entry => entry.bot };
 * ```
 *
 * @typeParam TEntry - The platform-specific entry stored for each bot.
 */
export interface BotsModuleExposure<TEntry> {
  /** Builds the injection token for a bot name. */
  readonly token: (name: string) => Token;

  /** Reads the exposed value from the bot's entry. */
  readonly select: (entry: TEntry) => unknown;
}
