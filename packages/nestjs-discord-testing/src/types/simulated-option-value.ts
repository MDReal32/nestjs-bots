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
import type { APIAttachment, APIInteractionDataResolvedChannel, APIRole, APIUser, Snowflake } from "discord.js";

/**
 * A slash command option value to simulate. The command definition says its type:
 *
 * - string, integer, number and boolean options take the value;
 * - user, channel, role, mentionable and attachment options take an ID or a partial object,
 *   which the tester completes and puts in `resolved`.
 */
export type SimulatedOptionValue =
  | string
  | number
  | boolean
  | Snowflake
  | Partial<APIUser>
  | Partial<APIRole>
  | Partial<APIInteractionDataResolvedChannel>
  | Partial<APIAttachment>;
