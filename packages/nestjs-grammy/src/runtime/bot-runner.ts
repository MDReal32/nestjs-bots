/*
 * Copyright 2025 MDReal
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
import { Bot, type Context as GrammyContext } from "grammy";

import { makeTelegramLogger } from "../logging/make-telegram-logger";
import { makeRateLimit } from "../rate-limit/make-rate-limit";
import type { BotEntry, HttpWebhookCallback, TelegramBotsRegistry } from "../registry";
import type { BotInstanceOptions } from "../types";
import { createNodeHttpWebhookCallback } from "./create-node-http-webhook-callback";
import { resolveMode } from "./resolve-mode";
import type { RunnerMode } from "./runner-mode";

/**
 * `TelegramBotRunner`
 *
 * Manages the full lifecycle of a single Telegram bot instance:
 * - Initializes the bot with options, API plugins, and middlewares
 * - Handles error boundaries
 * - Starts either **polling** or **webhook** mode
 * - Registers the bot in the `TelegramBotsRegistry`
 * - Stops polling on application shutdown through the entry's `stop()`
 *
 * This class is created internally by the `TelegramModule` during
 * `forRoot` or `forRootAsync`.
 *
 * @typeParam C - The grammY context type.
 */
export class TelegramBotRunner<C extends GrammyContext = GrammyContext> {
  private readonly opts: BotInstanceOptions<C>;
  private readonly registry: TelegramBotsRegistry<C>;
  private readonly logger = makeTelegramLogger(TelegramBotRunner.name);

  private bot!: Bot<C>;
  private mode!: RunnerMode;
  private callback?: HttpWebhookCallback;

  /**
   * Create a new bot runner.
   *
   * @param opts - The bot instance options (name, token, plugins, etc.)
   * @param registry - The global registry to store this bot under its name.
   *
   * @throws If `name` or `token` are missing, or if the bot name already exists.
   */
  constructor(opts: BotInstanceOptions<C>, registry: TelegramBotsRegistry<C>) {
    if (!opts?.name) {
      throw new Error("telegram: 'name' is required");
    }
    if (!opts?.token) {
      throw new Error(`telegram: token is required for "${opts?.name}"`);
    }
    if (registry.has(opts.name)) {
      throw new Error(`telegram: bot "${opts.name}" already exists`);
    }

    this.opts = opts;
    this.registry = registry;
    this.logger = makeTelegramLogger(opts.name, opts.logging);
  }

  /**
   * Run the bot:
   * - Prepares bot instance, applies plugins & middlewares
   * - Starts in polling or webhook mode
   * - Registers the bot entry in the registry
   *
   * @returns The frozen `BotEntry` for this bot.
   */
  async run() {
    this.prepare();

    if (this.mode === "polling") {
      this.startPolling();
    } else {
      await this.prepareWebhook();
    }

    const entry: BotEntry<C> = Object.freeze({
      bot: this.bot,
      api: this.bot.api,
      callback: this.callback,
      options: Object.freeze({ ...this.opts }),
      stop: () => this.stop()
    });

    this.registry.set(this.opts.name, entry);
    return entry;
  }

  /**
   * Stop the bot: a polling bot stops fetching updates and waits for the updates in progress.
   * A webhook bot keeps its webhook, so Telegram holds new updates until the next start.
   */
  async stop() {
    if (!this.bot?.isRunning()) {
      return;
    }
    try {
      await this.bot.stop();
      this.logger.log("Polling stopped");
    } catch (error) {
      const stopError = error instanceof Error ? error : undefined;
      this.logger.error(`Stopping polling failed: ${stopError?.message ?? String(error)}`, stopError?.stack);
    }
  }

  /** Prepare the bot instance, plugins, middlewares, and error handling. */
  private prepare() {
    this.bot = new Bot<C>(this.opts.token);

    // Apply API plugins
    const apiPlugins = this.opts.apiPlugins ?? [];
    for (const plug of apiPlugins) {
      plug(this.bot.api);
    }

    // grammY v2 creates a fresh `ctx.api` per update, so plugins must be applied to it too
    if (apiPlugins.length > 0) {
      this.bot.use(async (ctx, next) => {
        for (const plug of apiPlugins) {
          plug(ctx.api);
        }
        await next();
      });
    }

    // Apply rate limiter first, then user middlewares
    const rl = makeRateLimit<C>(this.opts.rateLimit);
    if (rl) {
      this.bot.use(rl);
    }

    for (const mw of this.opts.middlewares ?? []) {
      this.bot.use(mw);
    }

    // Global error boundary
    this.bot.catch(err => {
      if (this.opts.onError) {
        return this.opts.onError(err.error, err.ctx as C);
      }
      const error = err.error instanceof Error ? err.error : undefined;
      this.logger.error(error?.message ?? "Unhandled bot error", error?.stack);
    });

    this.mode = resolveMode(this.opts);
  }

  /** Start the bot in long-polling mode. */
  private startPolling() {
    // grammY v2 handles polled updates one at a time, so no extra sequentialization is needed.
    // Not awaited: `bot.start()` only resolves once polling stops.
    this.bot
      .start({
        ...this.opts.polling,
        onStart: async me => {
          await this.opts.polling?.onStart?.(me);
          this.opts.onStart?.({ name: this.opts.name, mode: "polling" });
          this.logger.log("Polling started");
        }
      })
      .catch(err => {
        if (this.opts.onError) {
          return this.opts.onError(err);
        }
        const error = err instanceof Error ? err : undefined;
        this.logger.error(error?.message ?? "Polling failed", error?.stack);
      });
  }

  /**
   * Prepare the bot in webhook mode (setWebhook + callback).
   * With `webhook.secret_token`, the callback answers `401` to requests without that
   * `X-Telegram-Bot-Api-Secret-Token` header.
   */
  private async prepareWebhook() {
    const webhook = this.opts.webhook;
    this.callback = createNodeHttpWebhookCallback(this.bot, { secretToken: webhook?.secret_token });

    if (webhook?.url) {
      const { url, ...rest } = webhook;
      await this.bot.api.setWebhook(url, rest);
    }

    this.logger.log("Webhook ready");
    this.opts.onStart?.({
      name: this.opts.name,
      mode: "webhook"
    });
  }
}
