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
import { type APIUser, Client, ClientApplication, ClientUser, type Snowflake, Status } from "discord.js";

import type { DiscordBotOptions } from "@mdreal/nestjs-discord";

import type { FakeDiscordRest } from "../rest";

/**
 * Creates a discord.js client that is ready without a gateway connection: its user and
 * application are set, and its REST calls go to the fake REST API.
 *
 * @param options - The bot options; `intents` and `clientOptions` are used.
 * @param rest - The fake REST API.
 * @param botUser - The bot user.
 * @param applicationId - The application ID.
 * @returns The ready client.
 */
export const createTestClient = (
  options: DiscordBotOptions,
  rest: FakeDiscordRest,
  botUser: APIUser,
  applicationId: Snowflake
): Client<true> => {
  const client = new Client({
    ...options.clientOptions,
    intents: options.intents ?? [],
    rest: { ...options.clientOptions?.rest, makeRequest: rest.makeRequest }
  });

  client.rest.setToken(options.token || "test-token");
  client.user = Reflect.construct(ClientUser, [client, { ...botUser, bot: true }]);
  client.application = Reflect.construct(ClientApplication, [client, { id: applicationId }]);
  client.readyTimestamp = Date.now();
  client.ws.status = Status.Ready;

  if (!client.isReady()) {
    throw new Error("nestjs-discord-testing: the test client is not ready");
  }

  return client;
};
