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
 * Builds the routing key of a slash command: its name, then its group and subcommand when present.
 *
 * @param parts - Command name, group and subcommand; missing parts are skipped.
 * @returns The path, e.g. `"admin users ban"`.
 */
export const commandPath = (...parts: readonly (string | null | undefined)[]) => parts.filter(Boolean).join(" ");
