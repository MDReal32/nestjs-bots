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
import type { RESTPostAPIInteractionCallbackJSONBody } from "discord.js";

import type { DiscordRestCall } from "../types";

/**
 * Lists the interaction responses the bot sent: replies, deferrals, updates, modals and
 * autocomplete choices.
 *
 * @param calls - The recorded REST calls.
 * @returns The response bodies, in order.
 */
export const interactionCallbacks = (calls: readonly DiscordRestCall[]) =>
  calls
    .filter(call => call.method === "POST" && /^\/interactions\/[^/]+\/[^/]+\/callback$/.test(call.route))
    .map(call => call.body as RESTPostAPIInteractionCallbackJSONBody);
