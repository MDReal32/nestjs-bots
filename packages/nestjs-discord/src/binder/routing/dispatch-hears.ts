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
import type { ClientEvents, Events } from "discord.js";

import type { BotHandlerTable, HandlerRunner } from "../types";
import { matchesTrigger } from "./matches-trigger";

/**
 * Routes a message to the first `@Hears` handler its text matches. Messages from bots are ignored.
 *
 * Reading message text needs the `MessageContent` privileged intent, except in DMs and mentions.
 *
 * @param table - The bot's handler table.
 * @param message - The created message.
 * @param run - Runs the matched handler.
 */
export const dispatchHears = async (
  table: BotHandlerTable,
  message: ClientEvents[Events.MessageCreate][0],
  run: HandlerRunner
) => {
  if (message.author.bot) {
    return;
  }

  const entry = table.hears.find(candidate => matchesTrigger(candidate.trigger, message.content));

  if (entry) {
    await run(entry.handler, [message]);
  }
};
