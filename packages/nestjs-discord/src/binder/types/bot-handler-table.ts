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
import type { HearsMeta } from "@mdreal/nestjs-bots";

import type { AutocompleteMeta, DiscordComponentMeta, DiscordEventMeta } from "../../types";
import type { ApplicationCommandsBuilder } from "../commands/application-commands-builder";
import type { Bound } from "./bound";
import type { CompiledHandler } from "./compiled-handler";

/**
 * Every handler bound to one bot, indexed the way events and interactions are routed.
 */
export interface BotHandlerTable {
  readonly events: Bound<DiscordEventMeta>[];
  readonly hears: Bound<HearsMeta>[];

  /** Slash command handlers by command path, e.g. `"admin users ban"`. */
  readonly commands: Map<string, CompiledHandler>;

  /** Context menu handlers by `"<type>:<name>"`. */
  readonly contextMenus: Map<string, CompiledHandler>;

  /** Autocomplete handlers by command path, with the option they answer. */
  readonly autocompletes: (Pick<Bound<AutocompleteMeta>, "option" | "handler"> & { path: string })[];

  readonly components: Bound<DiscordComponentMeta>[];

  /** The application commands to register with Discord. */
  readonly definitions: ApplicationCommandsBuilder;
}
