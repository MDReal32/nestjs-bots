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
import type { Client, ClientOptions } from "discord.js";

import type { BotModuleOptions, LoggingOptions } from "@mdreal/nestjs-bots";

/**
 * Options for one Discord bot registered with `DiscordModule.forRoot`.
 */
export interface DiscordBotOptions extends BotModuleOptions {
  /**
   * Unique bot name.
   *
   * Used to build the bot's injection tokens, e.g. `DISCORD_CLIENT(name)`.
   */
  readonly name: string;

  /** The Discord bot token. */
  readonly token: string;

  /**
   * The gateway intents the client subscribes to, e.g. `[DiscordModule.IntentBits.Guilds]`.
   *
   * Privileged intents (`GuildMembers`, `GuildPresences`, `MessageContent`) must also be
   * enabled for the application in the Discord developer portal.
   */
  readonly intents: ClientOptions["intents"];

  /** Any other discord.js `ClientOptions` (partials, presence, REST options, ...). */
  readonly clientOptions?: Omit<ClientOptions, "intents">;

  /**
   * Per-bot logging. Without it the bot logs nothing.
   *
   * - `true` → log at `"info"` level
   * - `LoggingOptions` → control `enabled`, `level` and a custom `logger`
   */
  readonly logging?: boolean | LoggingOptions;

  /**
   * Called once the client is logged in and ready, before the application finishes bootstrapping.
   *
   * A rejected promise fails the bootstrap.
   */
  readonly onReady?: (client: Client<true>) => void | Promise<void>;

  /** Called when the client emits an `error` event. */
  readonly onError?: (error: Error) => void;
}
