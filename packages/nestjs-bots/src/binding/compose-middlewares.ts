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
import type { BotMiddleware } from "../types";

/**
 * Composes middlewares and a handler into one middleware.
 *
 * They run in order, each one continuing with `next()`; the handler runs last. Calling `next()`
 * twice from the same middleware throws.
 *
 * @typeParam TContext - The platform's handler context.
 * @param middlewares - The middlewares, class ones first.
 * @param handler - The handler, as a middleware.
 * @returns The composed middleware.
 */
export const composeMiddlewares = <TContext>(
  middlewares: readonly BotMiddleware<TContext>[],
  handler: BotMiddleware<TContext>
): BotMiddleware<TContext> => {
  const stack = [...middlewares, handler];

  return async (ctx, next) => {
    let lastIndex = -1;

    const run = async (index: number): Promise<void> => {
      if (index <= lastIndex) {
        throw new Error("next() called multiple times");
      }
      lastIndex = index;

      const fn = stack[index] ?? next;
      if (!fn) {
        return;
      }

      await fn(ctx, () => run(index + 1));
    };

    await run(0);
  };
};
