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
import { commandPath, contextMenuKey } from "../commands";
import type { BotHandlerTable, ProviderHandlers } from "../types";

/**
 * Binds a provider's handlers into one bot's table, registering its commands.
 * A command defined twice for the same bot throws.
 *
 * @param table - The bot's handler table.
 * @param handlers - The provider's handlers.
 */
export const addProviderHandlers = (table: BotHandlerTable, handlers: ProviderHandlers) => {
  table.events.push(...handlers.events);
  table.hears.push(...handlers.hears);
  table.components.push(...handlers.components);

  for (const { options, handler } of handlers.slashCommands) {
    table.definitions.addSlashCommand(options);
    table.commands.set(commandPath(options.name), handler);
  }

  for (const { parent, group, options, handler } of handlers.subCommands) {
    table.definitions.addSubCommand(parent, group, options);
    table.commands.set(commandPath(parent.name, group?.name, options.name), handler);
  }

  for (const { options, handler } of handlers.contextMenus) {
    table.definitions.addContextMenu(options);
    table.contextMenus.set(contextMenuKey(options.type, options.name), handler);
  }

  for (const { command, group, subCommand, option, handler } of handlers.autocompletes) {
    table.autocompletes.push({ path: commandPath(command, group, subCommand), option, handler });
  }
};
