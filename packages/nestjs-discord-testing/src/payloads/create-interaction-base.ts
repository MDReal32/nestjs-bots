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
  type APIBaseInteraction,
  type APIUser,
  ChannelType,
  InteractionContextType,
  type InteractionType,
  Locale,
  type Snowflake
} from "discord.js";

import { nextSnowflake } from "./next-snowflake";

/** Where a simulated interaction comes from, with every default applied. */
export interface InteractionSource {
  readonly user: APIUser;
  readonly guildId: Snowflake | null;
  readonly channelId: Snowflake;
}

type AnyBaseInteraction = APIBaseInteraction<InteractionType, never>;

/** The fields every simulated interaction shares. */
export type InteractionBase = Omit<AnyBaseInteraction, "type" | "data" | "channel_id" | "channel"> &
  Required<Pick<AnyBaseInteraction, "channel_id" | "channel">>;

/**
 * Builds the fields every interaction has: IDs, token, locale, and the guild member or DM user.
 *
 * @param source - Who triggers it, and where.
 * @param applicationId - The bot's application ID.
 * @returns The shared interaction fields.
 */
export const createInteractionBase = (source: InteractionSource, applicationId: Snowflake): InteractionBase => {
  const id = nextSnowflake();
  const common: Omit<InteractionBase, "channel"> = {
    id,
    application_id: applicationId,
    token: `interaction-token-${id}`,
    version: 1,
    app_permissions: "0",
    locale: Locale.EnglishUS,
    entitlements: [],
    authorizing_integration_owners: {},
    attachment_size_limit: 25 * 1024 * 1024,
    channel_id: source.channelId
  };

  if (source.guildId === null) {
    return {
      ...common,
      channel: { id: source.channelId, type: ChannelType.DM },
      context: InteractionContextType.BotDM,
      user: source.user
    };
  }

  return {
    ...common,
    channel: { id: source.channelId, type: ChannelType.GuildText },
    context: InteractionContextType.Guild,
    guild_id: source.guildId,
    member: {
      user: source.user,
      roles: [],
      joined_at: new Date().toISOString(),
      deaf: false,
      mute: false,
      flags: 0,
      permissions: "0"
    }
  };
};
