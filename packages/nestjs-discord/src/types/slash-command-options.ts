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
import type { ChatInputApplicationCommandData } from "discord.js";

import type { GuildScopedCommand } from "./guild-scoped-command";

/**
 * Options of `@SlashCommand`: discord.js's chat input command data, plus where to register it.
 *
 * On a method, `options` declares the command's options. On a class, the command is the
 * parent of the class's `@SubCommand` methods and must not declare `options`.
 */
export interface SlashCommandOptions extends Omit<ChatInputApplicationCommandData, "type">, GuildScopedCommand {}
