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
import type { APIRole } from "discord.js";

import { nextSnowflake } from "./next-snowflake";

/**
 * Completes a partial role into an API role.
 *
 * @param role - The fields to set.
 * @returns The role.
 */
export const createTestRole = (role: Partial<APIRole> = {}): APIRole => ({
  id: nextSnowflake(),
  name: "role",
  color: 0,
  colors: { primary_color: 0, secondary_color: null, tertiary_color: null },
  hoist: false,
  position: 0,
  permissions: "0",
  managed: false,
  mentionable: false,
  flags: 0,
  ...role
});
