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
import type { SlashCommandMeta, SlashCommandOptions } from "../types";

/**
 * `@SlashCommand(options)`
 *
 * - On a method: a chat input command handled by that method. `options.options` declares its options.
 * - On a class: the parent command of the class's `@SubCommand` methods.
 *
 * Commands are registered with Discord at bootstrap: globally, or in `options.guilds`.
 *
 * @example
 * ```ts
 * @SlashCommand({ name: "ping", description: "Replies with pong" })
 * async onPing(@Ctx() interaction: ChatInputCommandInteraction) {
 *   await interaction.reply("pong");
 * }
 * ```
 *
 * @param options - The command definition.
 * @returns A class or method decorator.
 */
export const SlashCommand = (options: SlashCommandOptions) => (target: object, propertyKey?: string | symbol) => {
  if (propertyKey === undefined) {
    Reflect.defineMetadata(DISCORD_META_KEYS.PARENT_COMMAND, options, target);
    return;
  }

  appendClassMeta<SlashCommandMeta>(DISCORD_META_KEYS.SLASH_COMMANDS, target.constructor, {
    method: propertyKey,
    options
  });
};
