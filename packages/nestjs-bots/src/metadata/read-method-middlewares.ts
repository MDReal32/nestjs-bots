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
import { BOTS_META_KEYS } from "./bots-meta-keys";

/**
 * Reads the middlewares registered with `@Use` on a method.
 *
 * @typeParam TMiddleware - The platform's middleware type.
 * @param target - The provider instance or its prototype.
 * @param method - The method name.
 * @returns The method middlewares, in registration order.
 */
export const readMethodMiddlewares = <TMiddleware>(target: object, method: string | symbol) =>
  (Reflect.getMetadata(BOTS_META_KEYS.METHOD_USE, target, method) as TMiddleware[] | undefined) ?? [];
