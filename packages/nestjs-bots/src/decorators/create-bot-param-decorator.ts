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
import type { BotParamMeta } from "../types";

/**
 * `createBotParamDecorator(kind)`
 *
 * Creates a handler parameter decorator. It only records `{ index, kind, data }`;
 * the platform's binder decides what to inject for each `kind`.
 *
 * @example
 * ```ts
 * export const Guild = createBotParamDecorator("guild");
 * // handler(@Guild() guild: Guild) {}
 * ```
 *
 * @param kind - The parameter kind the platform resolves.
 * @returns A decorator factory taking an optional argument.
 */
export const createBotParamDecorator =
  (kind: string) =>
  (data?: unknown): ParameterDecorator =>
  (target, propertyKey, index) => {
    if (propertyKey === undefined) {
      throw new Error(`bots: @${kind}() can only decorate handler method parameters`);
    }

    const params =
      (Reflect.getMetadata(BOTS_META_KEYS.PARAMS, target, propertyKey) as BotParamMeta[] | undefined) ?? [];
    Reflect.defineMetadata(BOTS_META_KEYS.PARAMS, [...params, { index, kind, data }], target, propertyKey);
  };
