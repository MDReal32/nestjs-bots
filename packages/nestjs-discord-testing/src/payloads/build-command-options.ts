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
  type APIApplicationCommandInteractionDataBasicOption,
  type APIApplicationCommandInteractionDataOption,
  type APIAttachment,
  type APIInteractionDataResolved,
  type APIInteractionDataResolvedChannel,
  type APIRole,
  type APIUser,
  ApplicationCommandOptionType
} from "discord.js";

import type { SimulatedOptionValue } from "../types";
import { createTestAttachment } from "./create-test-attachment";
import { createTestChannel } from "./create-test-channel";
import { createTestRole } from "./create-test-role";
import { createTestUser } from "./create-test-user";
import type { CommandTarget } from "./find-command-target";

/**
 * The options and resolved objects of a simulated command interaction.
 */
export interface BuiltCommandOptions {
  readonly options: APIApplicationCommandInteractionDataOption[];
  readonly resolved: APIInteractionDataResolved;
}

/** A focused autocomplete option. */
export interface FocusedOption {
  readonly name: string;
  readonly value: string | number;
}

const asObject = <T>(value: SimulatedOptionValue): Partial<T> =>
  typeof value === "object"
    ? (value as Partial<T>)
    : Object.assign<Partial<T>, { id: string }>({}, { id: String(value) });

/**
 * Builds the raw options of a slash command or autocomplete interaction from simulated values,
 * typed by the registered command definition, and nests them under the subcommand and group.
 *
 * @param target - The invoked command.
 * @param values - Option values by name.
 * @param focused - The focused option, for autocomplete.
 * @returns The options and their resolved objects.
 * @throws When an option is not declared on the command.
 */
export const buildCommandOptions = (
  target: CommandTarget,
  values: Readonly<Record<string, SimulatedOptionValue>>,
  focused?: FocusedOption
): BuiltCommandOptions => {
  const users: Record<string, APIUser> = {};
  const roles: Record<string, APIRole> = {};
  const channels: Record<string, APIInteractionDataResolvedChannel> = {};
  const attachments: Record<string, APIAttachment> = {};

  const declaredOf = (name: string) => {
    const declared = target.declared.find(option => option.name === name);

    if (!declared) {
      throw new Error(`nestjs-discord-testing: option "${name}" is not declared on /${target.command.name}`);
    }

    return declared;
  };

  const build = (name: string, value: SimulatedOptionValue): APIApplicationCommandInteractionDataBasicOption => {
    const { type } = declaredOf(name);

    switch (type) {
      case ApplicationCommandOptionType.User: {
        const user = createTestUser(asObject<APIUser>(value));
        users[user.id] = user;
        return { name, type, value: user.id };
      }
      case ApplicationCommandOptionType.Role: {
        const role = createTestRole(asObject<APIRole>(value));
        roles[role.id] = role;
        return { name, type, value: role.id };
      }
      case ApplicationCommandOptionType.Channel: {
        const channel = createTestChannel(asObject<APIInteractionDataResolvedChannel>(value));
        channels[channel.id] = channel;
        return { name, type, value: channel.id };
      }
      case ApplicationCommandOptionType.Mentionable: {
        if (typeof value === "object" && "username" in value) {
          const user = createTestUser(value as Partial<APIUser>);
          users[user.id] = user;
          return { name, type, value: user.id };
        }
        const role = createTestRole(asObject<APIRole>(value));
        roles[role.id] = role;
        return { name, type, value: role.id };
      }
      case ApplicationCommandOptionType.Attachment: {
        const attachment = createTestAttachment(asObject<APIAttachment>(value));
        attachments[attachment.id] = attachment;
        return { name, type, value: attachment.id };
      }
      case ApplicationCommandOptionType.String:
        return { name, type, value: String(value) };
      case ApplicationCommandOptionType.Integer:
      case ApplicationCommandOptionType.Number:
        return { name, type, value: Number(value) };
      case ApplicationCommandOptionType.Boolean:
        return { name, type, value: Boolean(value) };
    }
  };

  const basic = Object.entries(values).map(([name, value]) => build(name, value));

  if (focused) {
    const { type } = declaredOf(focused.name);

    if (type === ApplicationCommandOptionType.String) {
      basic.push({ name: focused.name, type, value: String(focused.value), focused: true });
    } else if (type === ApplicationCommandOptionType.Integer || type === ApplicationCommandOptionType.Number) {
      basic.push({ name: focused.name, type, value: Number(focused.value), focused: true });
    } else {
      throw new Error(`nestjs-discord-testing: option "${focused.name}" cannot be autocompleted`);
    }
  }

  let options: APIApplicationCommandInteractionDataOption[] = basic;

  if (target.subCommand) {
    options = [{ name: target.subCommand, type: ApplicationCommandOptionType.Subcommand, options: basic }];
  }

  if (target.group && target.subCommand) {
    options = [
      {
        name: target.group,
        type: ApplicationCommandOptionType.SubcommandGroup,
        options: [{ name: target.subCommand, type: ApplicationCommandOptionType.Subcommand, options: basic }]
      }
    ];
  }

  return { options, resolved: { users, roles, channels, attachments } };
};
