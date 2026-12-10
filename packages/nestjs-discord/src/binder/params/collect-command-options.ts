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
import { ApplicationCommandOptionType, BaseInteraction, type CommandInteractionOption } from "discord.js";

import type { DiscordOptionValue } from "../../types";
import { resolveOptionValue } from "./resolve-option-value";

const flatten = (
  options: readonly CommandInteractionOption[],
  into: Record<string, DiscordOptionValue | undefined>
) => {
  for (const option of options) {
    if (
      option.type === ApplicationCommandOptionType.Subcommand ||
      option.type === ApplicationCommandOptionType.SubcommandGroup
    ) {
      flatten(option.options ?? [], into);
      continue;
    }

    into[option.name] = resolveOptionValue(option);
  }

  return into;
};

/**
 * Collects the options of a slash command or autocomplete interaction, including those of
 * the invoked subcommand, as `{ [name]: value }`.
 *
 * @param subject - The handler context.
 * @returns The options, or `undefined` when the context is not such an interaction.
 */
export const collectCommandOptions = (subject: unknown) => {
  if (!(subject instanceof BaseInteraction) || !(subject.isChatInputCommand() || subject.isAutocomplete())) {
    return undefined;
  }

  return flatten(subject.options.data, {});
};
