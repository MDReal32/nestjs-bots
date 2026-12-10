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
import { type APIUser, ChannelType, type Client, type Snowflake } from "discord.js";

import { clientInternals } from "./client-internals";

/**
 * Caches the guild and channel a simulated event comes from, as the gateway would have,
 * so `interaction.guild`, `message.channel` and `message.reply()` work.
 *
 * @param client - The test client.
 * @param guildId - The guild, or `null` for a DM.
 * @param channelId - The channel.
 * @param user - The user, the DM recipient.
 */
export const ensureSourceChannel = (client: Client, guildId: Snowflake | null, channelId: Snowflake, user: APIUser) => {
  const internals = clientInternals(client);

  if (guildId === null) {
    if (!client.channels.cache.has(channelId)) {
      internals.addChannel({ id: channelId, type: ChannelType.DM, recipients: [user] }, undefined);
    }
    return;
  }

  let guild = client.guilds.cache.get(guildId);

  if (!guild) {
    internals.addGuild({
      id: guildId,
      name: "Test guild",
      owner_id: user.id,
      roles: [],
      emojis: [],
      stickers: [],
      features: [],
      channels: []
    } as Parameters<typeof internals.addGuild>[0]);
    guild = client.guilds.cache.get(guildId);
  }

  if (!client.channels.cache.has(channelId)) {
    internals.addChannel(
      {
        id: channelId,
        type: ChannelType.GuildText,
        name: "general",
        guild_id: guildId,
        position: 0,
        permission_overwrites: []
      },
      guild
    );
  }
};
