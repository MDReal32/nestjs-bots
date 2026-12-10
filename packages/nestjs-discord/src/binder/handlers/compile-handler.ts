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
import {
  composeMiddlewares,
  createArgsBuilder,
  readClassMiddlewares,
  readMethodMiddlewares,
  readParams,
  settleHandlerResult
} from "@mdreal/nestjs-bots";

import type { DiscordEventArgs, DiscordMiddleware } from "../../types";
import { DISCORD_PARAM_RESOLVERS } from "../params";
import type { CompiledHandler, DiscordHandlerEvent, ProviderClass } from "../types";

const passEventArgs = ({ args }: DiscordHandlerEvent): unknown[] => [...args];
const finish = async () => {};

/**
 * Compiles a handler method: class then method `@Use` middlewares, then the method called with
 * its parameter decorators resolved, or with the event arguments when it has none.
 *
 * @param instance - The provider instance.
 * @param ctor - The provider class.
 * @param method - The method name.
 * @returns The compiled handler.
 */
export const compileHandler = (instance: object, ctor: ProviderClass, method: string | symbol): CompiledHandler => {
  const where = `${ctor.name ?? "AnonymousProvider"}.${String(method)}`;
  const fn: unknown = Reflect.get(instance, method);

  if (typeof fn !== "function") {
    throw new Error(`discord: ${where} is not a method`);
  }

  const params = readParams(instance, method);
  const buildArgs =
    params.length > 0 ? createArgsBuilder(params, DISCORD_PARAM_RESOLVERS, where, fn.length) : passEventArgs;
  const middlewares = [
    ...readClassMiddlewares<DiscordMiddleware>(ctor),
    ...readMethodMiddlewares<DiscordMiddleware>(instance, method)
  ];

  return {
    where,
    invoke: async args => {
      let result: unknown;
      const run = composeMiddlewares<DiscordEventArgs[0]>(middlewares, async () => {
        result = await settleHandlerResult(Reflect.apply(fn, instance, buildArgs({ args })));
      });

      await run(args[0], finish);
      return result;
    }
  };
};
