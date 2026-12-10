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
import type { DiscordRestCall } from "./discord-rest-call";

/**
 * A custom answer for REST calls: return the JSON body to respond with, or `undefined` to let
 * the next responder or the built-in routes answer.
 */
export type DiscordRestResponder = (call: DiscordRestCall) => unknown;
