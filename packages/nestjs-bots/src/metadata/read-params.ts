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
import type { BotParamMeta } from "../types";
import { BOTS_META_KEYS } from "./bots-meta-keys";

/**
 * Reads the parameter decorators of a handler method, sorted by parameter position.
 *
 * @param target - The provider instance or its prototype.
 * @param method - The method name.
 * @returns The parameter decorators, or an empty array when the method has none.
 */
export const readParams = (target: object, method: string | symbol) =>
  [...((Reflect.getMetadata(BOTS_META_KEYS.PARAMS, target, method) as BotParamMeta[] | undefined) ?? [])].sort(
    (left, right) => left.index - right.index
  );
