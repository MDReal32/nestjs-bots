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
import { ApplicationCommandOptionType, type CommandInteractionOption } from "discord.js";

import type { DiscordOptionValue } from "../../types";

/**
 * Resolves a slash command option to what a handler wants: the user, member, channel,
 * role or attachment object for those types, the value otherwise.
 *
 * @param option - The option as discord.js parsed it.
 * @returns The resolved value.
 */
export const resolveOptionValue = (option: CommandInteractionOption): DiscordOptionValue | undefined => {
  switch (option.type) {
    case ApplicationCommandOptionType.User:
      return option.user ?? option.value;
    case ApplicationCommandOptionType.Channel:
      return option.channel ?? option.value;
    case ApplicationCommandOptionType.Role:
      return option.role ?? option.value;
    case ApplicationCommandOptionType.Mentionable:
      return option.user ?? option.role ?? option.value;
    case ApplicationCommandOptionType.Attachment:
      return option.attachment ?? option.value;
    default:
      return option.value;
  }
};
