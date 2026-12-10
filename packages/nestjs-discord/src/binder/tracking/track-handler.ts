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
import type { Client } from "discord.js";

import { IN_FLIGHT_HANDLERS } from "./in-flight-handlers";

/**
 * Records a running handler of a client until it settles, for `waitForDiscordHandlers`.
 *
 * @param client - The client the handler runs for.
 * @param run - The handler run.
 */
export const trackHandler = (client: Client, run: Promise<unknown>) => {
  let runs = IN_FLIGHT_HANDLERS.get(client);

  if (!runs) {
    runs = new Set();
    IN_FLIGHT_HANDLERS.set(client, runs);
  }

  const tracked = run.finally(() => runs.delete(tracked));
  runs.add(tracked);
};
