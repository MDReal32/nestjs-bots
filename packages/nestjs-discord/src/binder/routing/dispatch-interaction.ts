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
import type { ApplicationCommandOptionChoiceData, AutocompleteInteraction, ClientEvents, Events } from "discord.js";

import { commandPath, contextMenuKey } from "../commands";
import type { BotHandlerTable, HandlerRunner } from "../types";
import { matchesComponent } from "./matches-component";

const answerAutocomplete = async (table: BotHandlerTable, interaction: AutocompleteInteraction, run: HandlerRunner) => {
  const path = commandPath(
    interaction.commandName,
    interaction.options.getSubcommandGroup(false),
    interaction.options.getSubcommand(false)
  );
  const focused = interaction.options.getFocused(true).name;
  const entry = table.autocompletes.find(
    candidate => candidate.path === path && (candidate.option === undefined || candidate.option === focused)
  );

  if (!entry) {
    return;
  }

  const result = await run(entry.handler, [interaction]);

  if (Array.isArray(result) && !interaction.responded) {
    await interaction.respond(result as ApplicationCommandOptionChoiceData[]);
  }
};

/**
 * Routes an interaction to its handler: slash command, autocomplete, context menu or component.
 * Interactions without a handler are ignored.
 *
 * @param table - The bot's handler table.
 * @param interaction - The interaction.
 * @param run - Runs the matched handler.
 */
export const dispatchInteraction = async (
  table: BotHandlerTable,
  interaction: ClientEvents[Events.InteractionCreate][0],
  run: HandlerRunner
) => {
  if (interaction.isChatInputCommand()) {
    const path = commandPath(
      interaction.commandName,
      interaction.options.getSubcommandGroup(false),
      interaction.options.getSubcommand(false)
    );
    const handler = table.commands.get(path);

    if (handler) {
      await run(handler, [interaction]);
    }
    return;
  }

  if (interaction.isAutocomplete()) {
    await answerAutocomplete(table, interaction, run);
    return;
  }

  if (interaction.isContextMenuCommand()) {
    const handler = table.contextMenus.get(contextMenuKey(interaction.commandType, interaction.commandName));

    if (handler) {
      await run(handler, [interaction]);
    }
    return;
  }

  if (interaction.isMessageComponent() || interaction.isModalSubmit()) {
    const entry = table.components.find(candidate => matchesComponent(interaction, candidate));

    if (entry) {
      await run(entry.handler, [interaction]);
    }
  }
};
