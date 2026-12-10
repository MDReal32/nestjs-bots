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
import type { APIMessage } from "discord.js";

import type { SimulatedSourceOptions } from "./simulated-source-options";

/**
 * A simulated message.
 */
export interface MessageSimulation extends SimulatedSourceOptions {
  /** Any other message fields, e.g. `embeds`. */
  readonly message?: Partial<APIMessage>;
}
