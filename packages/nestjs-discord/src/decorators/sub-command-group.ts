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
import { appendClassMeta, DISCORD_META_KEYS } from "../metadata";
import type { SubCommandGroupMeta, SubCommandGroupOptions } from "../types";

/**
 * `@SubCommandGroup(options)`
 *
 * Puts `@SubCommand` methods in a group of the class's `@SlashCommand`.
 *
 * - On a method: that subcommand only.
 * - On a class: every subcommand of the class without its own `@SubCommandGroup`.
 *
 * A group used in several places must have the same definition everywhere.
 *
 * @example
 * ```ts
 * @SubCommandGroup({ name: "users", description: "Manage users" })
 * @SubCommand({ name: "ban", description: "Bans a user" })
 * onBan() {}
 * ```
 *
 * @param options - The group definition.
 * @returns A class or method decorator.
 */
export const SubCommandGroup = (options: SubCommandGroupOptions) => (target: object, propertyKey?: string | symbol) => {
  if (propertyKey === undefined) {
    Reflect.defineMetadata(DISCORD_META_KEYS.CLASS_SUB_COMMAND_GROUP, options, target);
    return;
  }

  appendClassMeta<SubCommandGroupMeta>(DISCORD_META_KEYS.SUB_COMMAND_GROUPS, target.constructor, {
    method: propertyKey,
    options
  });
};
