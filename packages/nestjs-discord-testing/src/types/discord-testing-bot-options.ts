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
import type { APIUser, Snowflake } from "discord.js";

import type { DiscordBotOptions } from "@mdreal/nestjs-discord";

/**
 * A bot registered by `DiscordTestingModule`: the `DiscordBotOptions` of a real bot, all optional
 * except `name`, plus the identity the test client presents.
 */
export interface DiscordTestingBotOptions
  extends Pick<DiscordBotOptions, "name">,
    Partial<Omit<DiscordBotOptions, "name">> {
  /** The bot user, e.g. `{ username: "helper" }`. */
  readonly botUser?: Partial<APIUser>;

  /** The application ID commands are registered under. */
  readonly applicationId?: Snowflake;
}
