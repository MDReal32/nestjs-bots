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
import { BOTS_META_KEYS } from "../metadata/bots-meta-keys";

/**
 * `@Scope(name)`
 *
 * Binds every handler of the class to one bot only.
 * Without `@Scope` / `@Scopes`, handlers bind to every registered bot.
 *
 * @example
 * ```ts
 * @Injectable()
 * @Scope("support")
 * export class SupportHandlers {}
 * ```
 *
 * @param name - The bot name.
 * @returns A class decorator.
 */
export const Scope = (name: string) => (target: object) => {
  Reflect.defineMetadata(BOTS_META_KEYS.SCOPES, [name], target);
};
