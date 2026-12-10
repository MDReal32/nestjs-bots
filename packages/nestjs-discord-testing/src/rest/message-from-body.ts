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
import type { APIMessage, APIUser, RESTPostAPIChannelMessageJSONBody, Snowflake } from "discord.js";

import { createTestMessage } from "../payloads";

/**
 * Builds the message Discord would return for a message the bot sent.
 *
 * @param body - The sent message body.
 * @param author - The bot user.
 * @param channelId - The channel it was sent to.
 * @returns The created message.
 */
export const messageFromBody = (body: unknown, author: APIUser, channelId: Snowflake): APIMessage => {
  const sent = (typeof body === "object" && body !== null ? body : {}) as RESTPostAPIChannelMessageJSONBody;

  return createTestMessage({
    channel_id: channelId,
    author,
    content: sent.content ?? "",
    embeds: sent.embeds ?? [],
    flags: sent.flags
  });
};
