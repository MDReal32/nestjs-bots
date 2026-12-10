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
  type ApplicationCommandData,
  ApplicationCommandOptionType,
  type ApplicationCommandSubCommandData,
  type ApplicationCommandSubGroupData,
  ApplicationCommandType
} from "discord.js";

import type {
  ContextMenuCommandData,
  GuildScopedCommand,
  SlashCommandOptions,
  SubCommandGroupOptions,
  SubCommandOptions
} from "../../types";
import type { ApplicationCommandSet } from "./application-command-set";
import { contextMenuKey } from "./context-menu-key";

type ParentCommand = {
  readonly options: SlashCommandOptions;
  readonly subCommands: ApplicationCommandSubCommandData[];
  readonly groups: Map<string, { options: SubCommandGroupOptions; subCommands: ApplicationCommandSubCommandData[] }>;
};

type Registered = { readonly data: ApplicationCommandData } & Readonly<GuildScopedCommand>;

const sameDefinition = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);

/**
 * Collects one bot's application commands from its handlers, and rejects conflicting definitions.
 *
 * - A `@SlashCommand` method is a standalone command.
 * - `@SubCommand` methods are merged under their class's `@SlashCommand`, grouped by `@SubCommandGroup`.
 *   Several classes may extend the same parent if they define it identically.
 */
export class ApplicationCommandsBuilder {
  private readonly standalone = new Map<string, Registered>();
  private readonly parents = new Map<string, ParentCommand>();
  private readonly contextMenus = new Map<string, Registered>();

  /**
   * Adds a standalone slash command.
   *
   * @param options - The command definition.
   */
  addSlashCommand(options: SlashCommandOptions) {
    this.assertFreeName(options.name);
    const { guilds, ...data } = options;
    this.standalone.set(options.name, { data, guilds });
  }

  /**
   * Adds a subcommand under its parent command, in a group when one is given.
   *
   * @param parent - The class's `@SlashCommand`.
   * @param group - The subcommand's group, if any.
   * @param options - The subcommand definition.
   */
  addSubCommand(parent: SlashCommandOptions, group: SubCommandGroupOptions | undefined, options: SubCommandOptions) {
    const command = this.parentFor(parent);
    const subCommand: ApplicationCommandSubCommandData = { ...options, type: ApplicationCommandOptionType.Subcommand };

    if (!group) {
      this.assertFreeSubName(command.subCommands, parent.name, options.name);
      this.assertFreeSubName(
        [...command.groups.values()].map(entry => entry.options),
        parent.name,
        options.name
      );
      command.subCommands.push(subCommand);
      return;
    }

    let entry = command.groups.get(group.name);

    if (!entry) {
      this.assertFreeSubName(command.subCommands, parent.name, group.name);
      entry = { options: group, subCommands: [] };
      command.groups.set(group.name, entry);
    } else if (!sameDefinition(entry.options, group)) {
      throw new Error(`discord: subcommand group "${parent.name} ${group.name}" is defined differently in two places`);
    }

    this.assertFreeSubName(entry.subCommands, `${parent.name} ${group.name}`, options.name);
    entry.subCommands.push(subCommand);
  }

  /**
   * Adds a user or message context menu command.
   *
   * @param options - The command definition, with its context menu `type`.
   */
  addContextMenu(options: ContextMenuCommandData & GuildScopedCommand) {
    const key = contextMenuKey(options.type, options.name);

    if (this.contextMenus.has(key)) {
      throw new Error(`discord: context menu command "${options.name}" is defined twice`);
    }

    const { guilds, ...data } = options;
    this.contextMenus.set(key, { data, guilds });
  }

  /**
   * Lists the commands by where they are registered.
   *
   * @returns The global and per-guild commands.
   */
  build(): ApplicationCommandSet {
    const set: ApplicationCommandSet = { global: [], guilds: new Map() };
    const registered = [...this.standalone.values(), ...this.parentCommands(), ...this.contextMenus.values()];

    for (const { data, guilds } of registered) {
      if (!guilds || guilds.length === 0) {
        set.global.push(data);
        continue;
      }

      for (const guildId of guilds) {
        set.guilds.set(guildId, [...(set.guilds.get(guildId) ?? []), data]);
      }
    }

    return set;
  }

  private parentCommands() {
    return [...this.parents.values()].map<Registered>(({ options, subCommands, groups }) => {
      const { guilds, ...data } = options;
      const groupOptions = [...groups.values()].map<ApplicationCommandSubGroupData>(group => ({
        ...group.options,
        type: ApplicationCommandOptionType.SubcommandGroup,
        options: group.subCommands
      }));

      return {
        data: { ...data, type: ApplicationCommandType.ChatInput, options: [...subCommands, ...groupOptions] },
        guilds
      };
    });
  }

  private parentFor(options: SlashCommandOptions) {
    if (options.options && options.options.length > 0) {
      throw new Error(`discord: slash command "${options.name}" has subcommands, so it cannot declare options`);
    }

    if (this.standalone.has(options.name)) {
      throw new Error(`discord: slash command "${options.name}" is defined twice`);
    }

    const existing = this.parents.get(options.name);

    if (existing) {
      if (!sameDefinition(existing.options, options)) {
        throw new Error(`discord: slash command "${options.name}" is defined differently in two places`);
      }

      return existing;
    }

    const created: ParentCommand = { options, subCommands: [], groups: new Map() };
    this.parents.set(options.name, created);
    return created;
  }

  private assertFreeName(name: string) {
    if (this.standalone.has(name) || this.parents.has(name)) {
      throw new Error(`discord: slash command "${name}" is defined twice`);
    }
  }

  private assertFreeSubName(taken: readonly { name: string }[], parentPath: string, name: string) {
    if (taken.some(entry => entry.name === name)) {
      throw new Error(`discord: "${parentPath} ${name}" is defined twice`);
    }
  }
}
