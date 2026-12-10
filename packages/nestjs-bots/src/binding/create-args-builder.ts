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
 * Checked when the handler is bound, so mistakes fail the bootstrap instead of the first event:
 * every decorator kind must be supported, and once a handler uses parameter decorators, each of
 * its `arity` parameters must have one.
 *
 * @typeParam TEvent - What the platform passes to a handler.
 * @param params - The handler's parameter decorators (from `readParams`).
 * @param resolvers - The platform's resolver for each kind.
 * @param where - The handler, for error messages, e.g. `"Handlers.onPing"`.
 * @param arity - The handler's declared parameter count (`method.length`).
 * @returns A function building the argument list for one event.
 */
export const createArgsBuilder = <TEvent>(
  params: readonly BotParamMeta[],
  resolvers: BotParamResolvers<TEvent>,
  where: string,
  arity: number
) => {
  for (let index = 0; index < arity; index++) {
    if (!params.some(param => param.index === index)) {
      throw new Error(
        `bots: parameter ${index} of ${where} has no decorator; once a handler uses parameter decorators, ` +
          "every parameter needs one (use @Ctx() or @Args() for the event itself)"
      );
    }
  }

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
