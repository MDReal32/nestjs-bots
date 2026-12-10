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
  InteractionResponseType,
  type RESTPostAPIChannelMessageJSONBody,
  type RESTPostAPIInteractionCallbackJSONBody
} from "discord.js";

import type { DiscordRestCall, OutgoingMessage } from "../types";

const asMessageBody = (body: unknown) =>
  (typeof body === "object" && body !== null ? body : {}) as RESTPostAPIChannelMessageJSONBody;

/**
 * Lists every message the bot sent, from its REST calls: interaction responses with a message,
 * follow-ups, reply edits and channel messages.
 *
 * @param calls - The recorded REST calls.
 * @returns The outgoing messages, in order.
 */
export const collectOutgoingMessages = (calls: readonly DiscordRestCall[]) =>
  calls.flatMap<OutgoingMessage>(call => {
    const segments = call.route.split("/").filter(Boolean);
    const root = segments[0];

    if (root === "interactions" && segments[3] === "callback" && call.method === "POST") {
      const callback = call.body as RESTPostAPIInteractionCallbackJSONBody;
      const carriesMessage =
        callback.type === InteractionResponseType.ChannelMessageWithSource ||
        callback.type === InteractionResponseType.UpdateMessage;

      return carriesMessage && "data" in callback
        ? [{ via: "interactionResponse", body: asMessageBody(callback.data) }]
        : [];
    }

    if (root === "webhooks" && call.method === "POST") {
      return [{ via: "followUp", body: asMessageBody(call.body) }];
    }

    if (root === "webhooks" && call.method === "PATCH" && segments[4] === "@original") {
      return [{ via: "editReply", body: asMessageBody(call.body) }];
    }

    if (root === "channels" && call.route.endsWith("/messages") && call.method === "POST") {
      return [{ via: "channelMessage", channelId: segments[1], body: asMessageBody(call.body) }];
    }

    return [];
  });
