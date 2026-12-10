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
import { Use as BotsUse } from "@mdreal/nestjs-bots";

import type { DiscordMiddleware } from "../types";

/**
 * `@Use(...middlewares)`
 *
 * Registers middlewares that run before the handler: on a class, for every handler of the class;
 * on a method, for that handler. Class middlewares run first. It is the shared `@Use` from
 * `@mdreal/nestjs-bots`, typed with `DiscordMiddleware`.
 *
 * @example
 * ```ts
 * const guildOnly: DiscordMiddleware<Interaction> = async (interaction, next) => {
 *   if (interaction.inGuild()) {
 *     await next();
 *   }
 * };
 *
 * @Use(guildOnly)
 * @SlashCommand({ name: "config", description: "Server settings" })
 * onConfig() {}
 * ```
 *
 * @typeParam TContext - The context type the middlewares expect.
 * @param middlewares - One or more middlewares.
 * @returns A class or method decorator.
 */
export const Use = <TContext = unknown>(...middlewares: readonly DiscordMiddleware<TContext>[]) =>
  BotsUse<DiscordMiddleware<TContext>>(...middlewares);
