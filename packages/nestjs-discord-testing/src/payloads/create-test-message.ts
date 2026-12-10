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
import { type APIMessage, MessageType } from "discord.js";

import { createTestUser } from "./create-test-user";
import { nextSnowflake } from "./next-snowflake";

/**
 * Completes a partial message into an API message.
 *
 * @param message - The fields to set; `channel_id` and `author` should usually be given.
 * @returns The message.
 */
export const createTestMessage = (message: Partial<APIMessage> = {}): APIMessage => ({
  id: nextSnowflake(),
  channel_id: nextSnowflake(),
  author: createTestUser(),
  content: "",
  timestamp: new Date().toISOString(),
  edited_timestamp: null,
  tts: false,
  mention_everyone: false,
  mentions: [],
  mention_roles: [],
  attachments: [],
  embeds: [],
  pinned: false,
  type: MessageType.Default,
  ...message
});
