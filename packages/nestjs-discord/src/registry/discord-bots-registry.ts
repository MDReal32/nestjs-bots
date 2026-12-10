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
import { BotsRegistry } from "@mdreal/nestjs-bots";

import type { DiscordBotEntry } from "./discord-bot-entry";

/**
 * `DiscordBotsRegistry`
 *
 * The Discord flavour of the shared `BotsRegistry` from `@mdreal/nestjs-bots`:
 * a global, in-memory registry of named Discord bot entries.
 */
export class DiscordBotsRegistry extends BotsRegistry<DiscordBotEntry> {
  constructor() {
    super("discord");
  }
}
