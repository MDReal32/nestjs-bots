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

/**
 * Metadata keys written by the Discord decorators and read by `DiscordDecoratorsBinder`.
 *
 * Scopes, `@Hears`, `@Use` and parameter decorators use the shared `BOTS_META_KEYS`.
 */
export const DISCORD_META_KEYS = {
  /** `@On` / `@Once` bindings. */
  EVENTS: Symbol("discord:events"),

  /** Method-level `@SlashCommand` bindings. */
  SLASH_COMMANDS: Symbol("discord:slash_commands"),

  /** Class-level `@SlashCommand`: the parent of the class's subcommands. */
  PARENT_COMMAND: Symbol("discord:parent_command"),

  /** `@SubCommand` bindings. */
  SUB_COMMANDS: Symbol("discord:sub_commands"),

  /** Method-level `@SubCommandGroup` bindings. */
  SUB_COMMAND_GROUPS: Symbol("discord:sub_command_groups"),

  /** Class-level `@SubCommandGroup`: the group of the class's subcommands. */
  CLASS_SUB_COMMAND_GROUP: Symbol("discord:class_sub_command_group"),

  /** `@UserCommand` / `@MessageCommand` bindings. */
  CONTEXT_MENU_COMMANDS: Symbol("discord:context_menu_commands"),

  /** `@Autocomplete` bindings. */
  AUTOCOMPLETES: Symbol("discord:autocompletes"),

  /** `@Button`, `@Modal` and select menu bindings. */
  COMPONENTS: Symbol("discord:components")
} as const;
