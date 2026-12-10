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
import type { ClientEvents } from "discord.js";

/**
 * An `@On` / `@Once` binding.
 */
export interface DiscordEventMeta {
  /** The decorated method. */
  method: string | symbol;

  /** The discord.js client event. */
  event: keyof ClientEvents;

  /** `true` for `@Once`: the handler runs for the first event only. */
  once: boolean;
}
