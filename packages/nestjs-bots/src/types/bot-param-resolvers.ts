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
 * How a platform resolves each parameter `kind` from the event a handler runs for.
 *
 * @typeParam TEvent - What the platform passes to a handler, e.g. `{ ctx, next }`.
 */
export type BotParamResolvers<TEvent> = Readonly<Record<string, (event: TEvent, data: unknown) => unknown>>;
