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
import { ApplicationCommandType } from "discord.js";

import { appendClassMeta, DISCORD_META_KEYS } from "../metadata";
import type { ContextMenuCommandMeta, MessageCommandOptions } from "../types";

/**
 * `@MessageCommand(options)`
 *
 * A message context menu command ("Apps" on a message), handled by this method.
 * The context is a `MessageContextMenuCommandInteraction`; the target is `interaction.targetMessage`.
 *
 * @param options - The command definition.
 * @returns A method decorator.
 */
export const MessageCommand = (options: MessageCommandOptions) => (target: object, propertyKey: string | symbol) => {
  appendClassMeta<ContextMenuCommandMeta>(DISCORD_META_KEYS.CONTEXT_MENU_COMMANDS, target.constructor, {
    method: propertyKey,
    options: { ...options, type: ApplicationCommandType.Message }
  });
};
