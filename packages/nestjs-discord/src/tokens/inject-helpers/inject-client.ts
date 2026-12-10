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
import { Inject } from "@nestjs/common";

import { DISCORD_CLIENT } from "../bot-tokens";

/**
 * `InjectClient`
 *
 * Injects a bot's discord.js `Client`.
 *
 * @example
 * ```ts
 * constructor(@InjectClient("main") private readonly client: Client<true>) {}
 * ```
 *
 * @param name - The bot name.
 * @returns A NestJS parameter decorator.
 */
export const InjectClient = (name: string) => Inject(DISCORD_CLIENT(name));
