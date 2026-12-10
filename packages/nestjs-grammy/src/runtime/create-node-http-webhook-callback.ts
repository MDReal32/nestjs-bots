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
import type { Bot, Context } from "grammy";
import { type WebhookOptions, webhookAdapters } from "grammy/webhook";

import type { HttpWebhookCallback } from "../registry";
import { readWebhookUpdate } from "./read-webhook-update";

const SECRET_HEADER = "x-telegram-bot-api-secret-token";

/**
 * `createNodeHttpWebhookCallback`
 *
 * Creates the webhook callback of a bot for Node.js HTTP requests, such as Express's under NestJS.
 * Like grammY's `http` adapter, but it also accepts a request whose body a parser already read
 * (`express.json()`, `express.raw()` or `express.text()`), so the app keeps its body parser.
 *
 * @param bot - The bot that handles the updates.
 * @param options - grammY's webhook options, such as `secretToken`.
 * @returns The callback that answers Telegram's webhook requests.
 */
export const createNodeHttpWebhookCallback = <C extends Context>(
  bot: Bot<C>,
  options?: WebhookOptions
): HttpWebhookCallback => {
  const handleUpdate = webhookAdapters.callback(bot, options);

  return async (req, res) => {
    const header = req.headers[SECRET_HEADER];
    const update = await readWebhookUpdate(req);

    await handleUpdate(
      update,
      json => res.writeHead(200, { "Content-Type": "application/json" }).end(json),
      {
        header: Array.isArray(header) ? header[0] : header,
        method: req.method,
        path: req.url?.split("?")[0]
      },
      {
        unauthorized: () => res.writeHead(401).end("secret token is wrong"),
        badRequest: () => res.writeHead(400).end("bad request"),
        notFound: () => res.writeHead(404).end("not found")
      }
    );

    if (!res.writableEnded) {
      res.writeHead(200).end();
    }
  };
};
