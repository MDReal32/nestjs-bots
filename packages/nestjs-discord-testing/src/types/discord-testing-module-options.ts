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
import type { ModuleMetadata } from "@nestjs/common";

import type { DiscordTestingBotOptions } from "./discord-testing-bot-options";

/**
 * Options of `DiscordTestingModule.forRoot`.
 */
export interface DiscordTestingModuleOptions {
  /** The modules under test, e.g. the feature module with the handlers. */
  readonly imports?: ModuleMetadata["imports"];

  /** The bots to register. Default: one bot named `"default"`. */
  readonly bots?: readonly DiscordTestingBotOptions[];
}
