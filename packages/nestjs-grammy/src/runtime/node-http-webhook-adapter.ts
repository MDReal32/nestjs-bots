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

import type { ServerResponse } from "node:http";

import type { WebhookRequest } from "../registry";
import { readWebhookUpdate } from "./read-webhook-update";

const SECRET_HEADER = "x-telegram-bot-api-secret-token";

/**
 * `nodeHttpWebhookAdapter`
 *
 * grammY webhook adapter for Node.js HTTP requests, such as Express's under NestJS.
 * Like grammY's `"http"` adapter, but it also accepts a request whose body a parser already read
 * (`express.json()`, `express.raw()` or `express.text()`), so the app keeps its body parser.
 *
 * @param req - The incoming request.
 * @param res - The response to answer Telegram with.
 * @returns The request/response handler `webhookCallback` drives.
 */
export const nodeHttpWebhookAdapter = (req: WebhookRequest, res: ServerResponse) => {
  const header = req.headers[SECRET_HEADER];

  return {
    get update() {
      return readWebhookUpdate(req);
    },
    header: Array.isArray(header) ? header[0] : header,
    end: () => {
      res.writeHead(200).end();
    },
    respond: (json: string) => {
      res.writeHead(200, { "Content-Type": "application/json" }).end(json);
    },
    unauthorized: () => {
      res.writeHead(401).end("secret token is wrong");
    },
    handlerReturn: undefined
  };
};
