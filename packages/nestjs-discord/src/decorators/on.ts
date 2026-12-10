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
import type { ClientEvents } from "discord.js";

import { appendClassMeta, DISCORD_META_KEYS } from "../metadata";
import type { DiscordEventMeta } from "../types";

/**
 * `@On(event)`
 *
 * Handles every occurrence of a discord.js client event. Without parameter decorators the
 * handler receives the event's arguments, as a discord.js listener would.
 *
 * Bots are ready before handlers bind, so `clientReady` has already fired: use the
 * `onReady` option for start-up work.
 *
 * @example
 * ```ts
 * @On("guildMemberAdd")
 * onJoin(member: GuildMember) {}
 * ```
 *
 * @param event - The client event.
 * @returns A method decorator.
 */
export const On = (event: keyof ClientEvents) => (target: object, propertyKey: string | symbol) => {
  appendClassMeta<DiscordEventMeta>(DISCORD_META_KEYS.EVENTS, target.constructor, {
    method: propertyKey,
    event,
    once: false
  });
};
