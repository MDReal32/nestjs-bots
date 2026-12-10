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
import type { BotParamMeta, BotParamResolvers } from "../types";

/**
 * Prepares how a handler's arguments are built from its parameter decorators.
 *
 * Every decorator kind is checked when the handler is bound, so an unsupported decorator
 * fails the bootstrap instead of the first event.
 *
 * @typeParam TEvent - What the platform passes to a handler.
 * @param params - The handler's parameter decorators (from `readParams`).
 * @param resolvers - The platform's resolver for each kind.
 * @param where - The handler, for error messages, e.g. `"Handlers.onPing"`.
 * @returns A function building the argument list for one event.
 */
export const createArgsBuilder = <TEvent>(
  params: readonly BotParamMeta[],
  resolvers: BotParamResolvers<TEvent>,
  where: string
) => {
  for (const param of params) {
    if (!Object.hasOwn(resolvers, param.kind)) {
      throw new Error(`bots: @${param.kind}() is not supported on ${where}`);
    }
  }

  return (event: TEvent) => {
    const args: unknown[] = [];

    for (const param of params) {
      args[param.index] = resolvers[param.kind]?.(event, param.data);
    }

    return args;
  };
};
