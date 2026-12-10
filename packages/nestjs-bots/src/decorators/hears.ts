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
import type { HearsMeta } from "../types";

/**
 * `@Hears(trigger)`
 *
 * Handles text messages that equal `trigger` (a string) or match it (a `RegExp`).
 *
 * @example
 * ```ts
 * @Hears(/^hello/i)
 * onHello() {}
 * ```
 *
 * @param trigger - Exact text or a pattern.
 * @returns A method decorator.
 */
export const Hears = (trigger: string | RegExp) => (target: object, propertyKey: string | symbol) => {
  const ctor = target.constructor;
  const hears = (Reflect.getMetadata(BOTS_META_KEYS.HEARS, ctor) as HearsMeta[] | undefined) ?? [];
  hears.push({ method: propertyKey, trigger });
  Reflect.defineMetadata(BOTS_META_KEYS.HEARS, hears, ctor);
};
