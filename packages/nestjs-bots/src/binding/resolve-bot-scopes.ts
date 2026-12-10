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
import { readScopes } from "../metadata/read-scopes";

/**
 * Resolves which bots a provider's handlers bind to.
 *
 * - A class with `@Scope` / `@Scopes` binds to those bots only.
 * - Any other class binds to every registered bot.
 *
 * @param ctor - The provider class.
 * @param botNames - Every registered bot name.
 * @returns The bot names to bind to.
 */
export const resolveBotScopes = (ctor: object, botNames: readonly string[]) => {
  const scopes = readScopes(ctor);
  return scopes.length > 0 ? scopes : [...botNames];
};
