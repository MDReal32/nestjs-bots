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
 * Metadata keys written by the shared decorators of `@mdreal/nestjs-bots`
 * and read by every platform's binder.
 */
export const BOTS_META_KEYS = {
  /** Bot names a provider class is scoped to (`@Scope` / `@Scopes`). */
  SCOPES: Symbol("bots:scopes"),

  /** Class-level middlewares (`@Use` on a class). */
  CLASS_USE: Symbol("bots:class:use"),

  /** Method-level middlewares (`@Use` on a method). */
  METHOD_USE: Symbol("bots:method:use"),

  /** Text triggers (`@Hears`). */
  HEARS: Symbol("bots:hears"),

  /** Handler parameter decorators (`@Ctx`, `@Args` and platform ones). */
  PARAMS: Symbol("bots:params")
} as const;
