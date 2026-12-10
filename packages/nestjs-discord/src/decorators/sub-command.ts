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
import type { SubCommandMeta, SubCommandOptions } from "../types";

/**
 * `@SubCommand(options)`
 *
 * A subcommand of the class's `@SlashCommand`, handled by this method. Put it in a group
 * with `@SubCommandGroup` on the method or the class.
 *
 * @example
 * ```ts
 * @Injectable()
 * @SlashCommand({ name: "admin", description: "Admin tools" })
 * export class AdminCommands {
 *   @SubCommand({ name: "ping", description: "Checks the bot" })
 *   onPing() {}
 * }
 * ```
 *
 * @param options - The subcommand definition.
 * @returns A method decorator.
 */
export const SubCommand = (options: SubCommandOptions) => (target: object, propertyKey: string | symbol) => {
  appendClassMeta<SubCommandMeta>(DISCORD_META_KEYS.SUB_COMMANDS, target.constructor, {
    method: propertyKey,
    options
  });
};
