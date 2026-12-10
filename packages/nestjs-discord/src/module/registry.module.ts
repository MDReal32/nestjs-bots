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
import { Global, Module } from "@nestjs/common";

import { DiscordBotsRegistry } from "../registry";
import { DiscordShutdownHook } from "../runtime";

/**
 * `DiscordRegistryModule`
 *
 * A global NestJS module that provides the `DiscordBotsRegistry` and the
 * `DiscordShutdownHook` that destroys every client on application shutdown.
 *
 * Marked as `@Global()` so every `DiscordModule` registration shares one registry.
 */
@Global()
@Module({
  providers: [DiscordBotsRegistry, DiscordShutdownHook],
  exports: [DiscordBotsRegistry]
})
export class DiscordRegistryModule {}
