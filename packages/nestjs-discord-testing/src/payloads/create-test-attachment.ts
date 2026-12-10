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
import type { APIAttachment } from "discord.js";

import { nextSnowflake } from "./next-snowflake";

/**
 * Completes a partial attachment into an API attachment.
 *
 * @param attachment - The fields to set.
 * @returns The attachment.
 */
export const createTestAttachment = (attachment: Partial<APIAttachment> = {}): APIAttachment => {
  const id = attachment.id ?? nextSnowflake();

  return {
    filename: "file.txt",
    size: 0,
    url: `https://cdn.discordapp.com/attachments/test/${id}/file.txt`,
    proxy_url: `https://media.discordapp.net/attachments/test/${id}/file.txt`,
    ...attachment,
    id
  };
};
