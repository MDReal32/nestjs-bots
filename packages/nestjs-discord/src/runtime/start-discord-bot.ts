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
import { Client, Events } from "discord.js";

import { makeDiscordLogger } from "../logging/make-discord-logger";
import type { DiscordBotEntry, DiscordBotsRegistry } from "../registry";
import type { DiscordBotOptions } from "../types";
import { waitForClientReady } from "./wait-for-client-ready";

/**
 * `startDiscordBot`
 *
 * Starts one Discord bot:
 *
 * - validates the options and rejects a bot name that is already registered
 * - creates the discord.js `Client` and logs its `error` and `warn` events
 * - logs in and waits until the client is ready, then calls `onReady`
 * - registers the frozen entry in the registry
 *
 * If anything fails after login, the client is destroyed before the error is rethrown,
 * so a failed bootstrap leaves no open gateway connection. A failed login destroys the
 * client itself.
 *
 * @param options - The bot options.
 * @param registry - The global registry to store the bot under its name.
 * @returns The frozen `DiscordBotEntry` for this bot.
 * @throws If `name` or `token` are missing, the name is already registered, or login fails.
 */
export const startDiscordBot = async (
  options: DiscordBotOptions,
  registry: DiscordBotsRegistry
): Promise<DiscordBotEntry> => {
  if (!options.name) {
    throw new Error("discord: 'name' is required");
  }
  if (!options.token) {
    throw new Error(`discord: token is required for "${options.name}"`);
  }
  if (registry.has(options.name)) {
    throw new Error(`discord: bot "${options.name}" already exists`);
  }

  const logger = makeDiscordLogger(options.name, options.logging);
  const client = new Client({
    ...options.clientOptions,
    intents: options.intents
  });

  client.on(Events.Error, error => {
    logger.error(error.message, error.stack);
    options.onError?.(error);
  });
  client.on(Events.Warn, message => {
    logger.warn(message);
  });

  const ready = waitForClientReady(client);
  await client.login(options.token);

  try {
    const readyClient = await ready;
    await options.onReady?.(readyClient);

    const entry: DiscordBotEntry = Object.freeze({
      client: readyClient,
      options: Object.freeze({ ...options })
    });

    registry.set(options.name, entry);
    logger.log(`Logged in as ${readyClient.user.tag}`);
    return entry;
  } catch (error) {
    await client.destroy();
    throw error;
  }
};
