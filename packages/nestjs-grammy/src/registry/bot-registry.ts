/*
 * Copyright 2025 MDReal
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
import type { Context as GrammyContext } from "grammy";

import { BotsRegistry } from "@mdreal/nestjs-bots";

import type { BotEntry } from "./bot-entry";

/**
 * `TelegramBotsRegistry`
 *
 * The Telegram flavour of the shared `BotsRegistry` from `@mdreal/nestjs-bots`:
 * a global, in-memory registry of named grammY bot entries, which also guards
 * against binding the same decorated handler twice.
 *
 * This is the backbone of multi-bot support in the module.
 *
 * @typeParam TContext - The grammY context type.
 * @typeParam TCallback - The webhook callback type (implementation-specific).
 */
export class TelegramBotsRegistry<
  TContext extends GrammyContext = GrammyContext,
  TCallback = unknown
> extends BotsRegistry<BotEntry<TContext, TCallback>> {
  constructor() {
    super("telegram");
  }
}
