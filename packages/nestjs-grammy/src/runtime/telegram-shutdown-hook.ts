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

import { Injectable, type OnApplicationShutdown } from "@nestjs/common";

import { type BotEntry, TelegramBotsRegistry } from "../registry";

/**
 * `TelegramShutdownHook`
 *
 * Stops every registered bot when the application shuts down (`app.close()`, or a signal with
 * `app.enableShutdownHooks()`): polling bots stop fetching updates and finish the ones in progress.
 *
 * It lives in the global `RegistryModule`, so it runs once however many bots are registered.
 */
@Injectable()
export class TelegramShutdownHook implements OnApplicationShutdown {
  constructor(private readonly registry: TelegramBotsRegistry) {}

  async onApplicationShutdown() {
    const entries = this.registry.names().flatMap<BotEntry>(name => {
      const entry = this.registry.get(name);
      return entry ? [entry] : [];
    });

    await Promise.all(entries.map(entry => entry.stop()));
  }
}
