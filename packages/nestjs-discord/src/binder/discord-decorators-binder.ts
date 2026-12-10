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
import { Events } from "discord.js";

import { getDecoratedProviders, resolveBotScopes } from "@mdreal/nestjs-bots";
import { Injectable, type OnApplicationBootstrap } from "@nestjs/common";
import { DiscoveryService } from "@nestjs/core";

import { makeDiscordLogger } from "../logging/make-discord-logger";
import { type DiscordBotEntry, DiscordBotsRegistry } from "../registry";
import { syncApplicationCommands } from "./commands";
import { addProviderHandlers, createBotHandlerTable, createErrorReporter, scanProviderHandlers } from "./handlers";
import { dispatchHears, dispatchInteraction } from "./routing";
import { trackHandler } from "./tracking";
import type { BotHandlerTable, HandlerRunner, ProviderClass, ProviderHandlers } from "./types";

type ScannedProvider = { readonly ctor: ProviderClass; readonly handlers: ProviderHandlers };

/**
 * `DiscordDecoratorsBinder`
 *
 * Runs at application bootstrap, after every bot is ready. It scans the providers for Discord
 * handler decorators and, for each bot:
 *
 * - builds its handler table (scoped with `@Scope` / `@Scopes`, all bots otherwise),
 * - listens to `@On` / `@Once` events, `@Hears` messages and interactions,
 * - registers its application commands with Discord unless `syncCommands` is `false`.
 *
 * Invalid or conflicting decorators fail the bootstrap. A handler that throws is reported
 * through `onError`, or logged.
 */
@Injectable()
export class DiscordDecoratorsBinder implements OnApplicationBootstrap {
  constructor(
    private readonly discovery: DiscoveryService,
    private readonly registry: DiscordBotsRegistry
  ) {}

  /** Binds every decorated handler to its bots. */
  async onApplicationBootstrap() {
    const botNames = this.registry.names();

    if (botNames.length === 0) {
      return;
    }

    const scanned = getDecoratedProviders(this.discovery).flatMap<ScannedProvider>(wrapper => {
      const ctor = wrapper.metatype as ProviderClass;
      const handlers = scanProviderHandlers(wrapper.instance as object, ctor);
      return handlers ? [{ ctor, handlers }] : [];
    });

    await Promise.all(
      botNames.map(async name => {
        const entry = this.registry.get(name);

        if (!entry || !this.registry.guardBinding(`bot:${name}`)) {
          return;
        }

        const table = createBotHandlerTable();

        for (const { ctor, handlers } of scanned) {
          if (resolveBotScopes(ctor, botNames).includes(name)) {
            addProviderHandlers(table, handlers);
          }
        }

        this.listen(entry, table);
        await this.syncCommands(entry, table);
      })
    );
  }

  private listen({ client, options }: DiscordBotEntry, table: BotHandlerTable) {
    const report = createErrorReporter(options);
    const run: HandlerRunner = (handler, args) =>
      handler.invoke(args).catch(error => {
        report(handler.where, error);
        return undefined;
      });
    const reportDispatch = (error: unknown) => report("Discord dispatch", error);

    for (const { event, once, handler } of table.events) {
      const listen = once ? client.once.bind(client) : client.on.bind(client);

      listen(event, (...args) => {
        trackHandler(client, run(handler, args));
      });
    }

    if (table.hears.length > 0) {
      client.on(Events.MessageCreate, message => {
        trackHandler(client, dispatchHears(table, message, run).catch(reportDispatch));
      });
    }

    client.on(Events.InteractionCreate, interaction => {
      trackHandler(client, dispatchInteraction(table, interaction, run).catch(reportDispatch));
    });
  }

  private async syncCommands({ client, options }: DiscordBotEntry, table: BotHandlerTable) {
    if (options.syncCommands === false) {
      return;
    }

    const count = await syncApplicationCommands(client, table.definitions.build());

    if (count > 0) {
      makeDiscordLogger(options.name, options.logging).log(`Registered ${count} application command(s)`);
    }
  }
}
