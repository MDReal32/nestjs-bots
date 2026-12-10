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
import type { BotMiddleware } from "@mdreal/nestjs-bots";

import type { DiscordEventArgs } from "./discord-event-args";

/**
 * A middleware for Discord handlers, registered with `@Use`.
 *
 * `ctx` is the handler's first event argument: the interaction, the message, or the first
 * argument of an `@On` event. Call `next()` to continue to the handler; skip it to stop.
 *
 * @typeParam TContext - The context type the middleware expects, e.g. `Interaction`.
 */
export type DiscordMiddleware<TContext = DiscordEventArgs[0]> = BotMiddleware<TContext>;
