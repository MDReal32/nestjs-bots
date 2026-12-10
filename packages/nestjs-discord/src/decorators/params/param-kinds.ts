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

/**
 * Parameter kinds of the Discord parameter decorators, resolved by `DiscordDecoratorsBinder`.
 */
export const DISCORD_PARAM_KINDS = {
  OPTIONS: "options",
  OPTION: "option",
  CUSTOM_ID: "customId",
  VALUES: "values",
  FIELDS: "fields",
  FIELD: "field",
  GUILD: "guild",
  CHANNEL: "channel",
  USER: "user",
  MEMBER: "member"
} as const;
