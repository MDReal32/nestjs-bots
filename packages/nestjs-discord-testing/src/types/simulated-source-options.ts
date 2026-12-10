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

/**
 * Where a simulated event comes from. Each tester has a default guild, channel and user.
 */
export interface SimulatedSourceOptions {
  /** The user who triggers it. */
  readonly user?: Partial<APIUser>;

  /** The guild, or `null` for a DM. */
  readonly guildId?: Snowflake | null;

  /** The channel. */
  readonly channelId?: Snowflake;
}
