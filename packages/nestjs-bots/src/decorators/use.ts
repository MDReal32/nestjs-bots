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
 * `@Use(...middlewares)`
 *
 * Registers middlewares that run before the handler. On a class they apply to every
 * handler of the class; on a method, to that handler only. Class middlewares run first.
 *
 * Platform packages re-export it typed with their middleware, e.g. grammY's `MiddlewareFn`.
 *
 * @typeParam TMiddleware - The platform's middleware type.
 * @param middlewares - One or more middlewares.
 * @returns A class or method decorator.
 */
export const Use =
  <TMiddleware>(...middlewares: readonly TMiddleware[]) =>
  (target: object, propertyKey?: string | symbol) => {
    if (propertyKey !== undefined) {
      const list =
        (Reflect.getMetadata(BOTS_META_KEYS.METHOD_USE, target, propertyKey) as TMiddleware[] | undefined) ?? [];
      Reflect.defineMetadata(BOTS_META_KEYS.METHOD_USE, [...list, ...middlewares], target, propertyKey);
      return;
    }

    const list = (Reflect.getMetadata(BOTS_META_KEYS.CLASS_USE, target) as TMiddleware[] | undefined) ?? [];
    Reflect.defineMetadata(BOTS_META_KEYS.CLASS_USE, [...list, ...middlewares], target);
  };
