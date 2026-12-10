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
import { BaseInteraction } from "discord.js";

import type { DiscordModalFieldValue } from "../../types";
import { readModalFieldValue } from "./read-modal-field-value";

/**
 * Collects the fields of a modal submission as `{ [customId]: value }`.
 *
 * @param subject - The handler context.
 * @returns The fields, or `undefined` when the context is not a modal submission.
 */
export const collectModalFields = (subject: unknown) => {
  if (!(subject instanceof BaseInteraction) || !subject.isModalSubmit()) {
    return undefined;
  }

  const fields: Record<string, DiscordModalFieldValue> = {};

  for (const [customId, field] of subject.fields.fields) {
    fields[customId] = readModalFieldValue(field);
  }

  return fields;
};
