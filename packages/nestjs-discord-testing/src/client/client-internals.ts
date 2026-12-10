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
import type { APIChannel, APIGuild, APIInteraction, Client, Guild } from "discord.js";

type Handler<TArgs extends unknown[]> = { readonly fn: (...args: TArgs) => unknown; readonly self: object };

const method = <TArgs extends unknown[]>(owner: object, key: string, label: string): Handler<TArgs> => {
  const fn: unknown = Reflect.get(owner, key);

  if (typeof fn !== "function") {
    throw new Error(`nestjs-discord-testing: this discord.js version has no ${label}`);
  }

  return { fn: (...args: TArgs) => Reflect.apply(fn, owner, args), self: owner };
};

/**
 * The discord.js internals the tester drives, in one place: the gateway actions that turn raw
 * payloads into objects and emit them, and the cache managers' `_add`. They are stable across
 * discord.js 14 releases.
 */
export const clientInternals = (client: Client) => {
  const actions: unknown = Reflect.get(client, "actions");
  const interactionCreate: unknown =
    typeof actions === "object" && actions !== null ? Reflect.get(actions, "InteractionCreate") : undefined;

  if (typeof interactionCreate !== "object" || interactionCreate === null) {
    throw new Error("nestjs-discord-testing: this discord.js version has no InteractionCreate action");
  }

  return {
    handleInteraction: method<[APIInteraction]>(interactionCreate, "handle", "InteractionCreate.handle").fn,
    addGuild: method<[Partial<APIGuild> & Pick<APIGuild, "id">]>(client.guilds, "_add", "GuildManager._add").fn,
    addChannel: method<[Partial<APIChannel> & Pick<APIChannel, "id" | "type">, Guild | undefined]>(
      client.channels,
      "_add",
      "ChannelManager._add"
    ).fn
  };
};
