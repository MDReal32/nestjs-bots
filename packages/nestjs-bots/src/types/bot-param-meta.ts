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
 * One parameter decorator on a handler method.
 */
export interface BotParamMeta {
  /** The parameter position. */
  readonly index: number;

  /** What to inject, e.g. `"ctx"`, `"args"` or a platform kind such as `"option"`. */
  readonly kind: string;

  /** Decorator argument, e.g. an option name. */
  readonly data?: unknown;
}
