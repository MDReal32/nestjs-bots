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
 * Reads the middlewares registered with `@Use` on a class.
 *
 * @typeParam TMiddleware - The platform's middleware type.
 * @param ctor - The provider class.
 * @returns The class middlewares, in registration order.
 */
export const readClassMiddlewares = <TMiddleware>(ctor: object) =>
  (Reflect.getMetadata(BOTS_META_KEYS.CLASS_USE, ctor) as TMiddleware[] | undefined) ?? [];
