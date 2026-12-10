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
import type { AutocompleteMeta, AutocompleteOptions } from "../types";

/**
 * `@Autocomplete(options)`
 *
 * Answers autocomplete requests of a slash command option declared with `autocomplete: true`.
 * Return the choices: they are sent with `interaction.respond()` unless the handler already responded.
 *
 * @example
 * ```ts
 * @Autocomplete({ command: "search", option: "query" })
 * suggest(@Ctx() interaction: AutocompleteInteraction) {
 *   return [{ name: "First", value: "first" }];
 * }
 * ```
 *
 * @param options - The command, subcommand and option to answer.
 * @returns A method decorator.
 */
export const Autocomplete = (options: AutocompleteOptions) => (target: object, propertyKey: string | symbol) => {
  appendClassMeta<AutocompleteMeta>(DISCORD_META_KEYS.AUTOCOMPLETES, target.constructor, {
    method: propertyKey,
    ...options
  });
};
