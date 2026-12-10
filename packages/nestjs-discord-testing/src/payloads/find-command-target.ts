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
import {
  type APIApplicationCommand,
  type APIApplicationCommandBasicOption,
  type APIApplicationCommandOption,
  ApplicationCommandOptionType,
  ApplicationCommandType
} from "discord.js";

/**
 * The registered slash command a simulated path invokes.
 */
export interface CommandTarget {
  readonly command: APIApplicationCommand;
  readonly group?: string;
  readonly subCommand?: string;

  /** The options declared on the invoked command or subcommand. */
  readonly declared: readonly APIApplicationCommandBasicOption[];
}

const basicOptions = (options: readonly APIApplicationCommandOption[] | undefined) =>
  (options ?? []).filter(
    (option): option is APIApplicationCommandBasicOption =>
      option.type !== ApplicationCommandOptionType.Subcommand &&
      option.type !== ApplicationCommandOptionType.SubcommandGroup
  );

/**
 * Finds the registered chat input command for a path like `"admin users ban"`.
 *
 * @param commands - The registered commands.
 * @param path - The command name, then the group and subcommand when there are any.
 * @returns The target.
 * @throws When the command, group or subcommand is not registered.
 */
export const findCommandTarget = (commands: readonly APIApplicationCommand[], path: string): CommandTarget => {
  const [name, first, second] = path.trim().split(/\s+/);
  const command = commands.find(
    candidate =>
      candidate.name === name &&
      (candidate.type ?? ApplicationCommandType.ChatInput) === ApplicationCommandType.ChatInput
  );

  if (!command) {
    throw new Error(
      `nestjs-discord-testing: slash command "${name}" is not registered; is its provider imported and syncCommands on?`
    );
  }

  if (!first) {
    return { command, declared: basicOptions(command.options) };
  }

  const child = command.options?.find(option => option.name === first);

  if (child?.type === ApplicationCommandOptionType.Subcommand && !second) {
    return { command, subCommand: first, declared: basicOptions(child.options) };
  }

  if (child?.type === ApplicationCommandOptionType.SubcommandGroup && second) {
    const leaf = child.options?.find(option => option.name === second);

    if (leaf) {
      return { command, group: first, subCommand: second, declared: basicOptions(leaf.options) };
    }
  }

  throw new Error(`nestjs-discord-testing: "${path}" is not a registered subcommand`);
};
