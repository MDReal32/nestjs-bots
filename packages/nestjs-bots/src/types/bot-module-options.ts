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
 * The options every bot registration has in common, whatever the platform.
 *
 * Platform option types (for example `BotInstanceOptions` in `@mdreal/nestjs-grammy`) extend it.
 */
export interface BotModuleOptions {
  /** Unique bot name. Used to build the bot's injection tokens. */
  readonly name: string;

  /**
   * Registers the bot's module as global, so every module can inject the bot's tokens
   * (such as `@InjectBot(name)`) without importing the registration.
   *
   * @default false
   */
  readonly isGlobal?: boolean;
}
