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

import type { Update } from "grammy/types";

import type { WebhookRequest } from "../registry";

const isUpdate = (value: unknown): value is Update =>
  typeof value === "object" && value !== null && "update_id" in value && typeof value.update_id === "number";

const toUpdate = (value: unknown) => {
  if (!isUpdate(value)) {
    throw new Error("telegram: the webhook request body is not a Telegram update");
  }
  return value;
};

const parseJson = (raw: string) => toUpdate(JSON.parse(raw));

const readStream = (req: WebhookRequest) =>
  new Promise<Update>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req
      .on("data", (chunk: Buffer) => chunks.push(chunk))
      .once("end", () => {
        try {
          resolve(parseJson(Buffer.concat(chunks).toString("utf-8")));
        } catch (error) {
          reject(error);
        }
      })
      .once("error", reject);
  });

/**
 * `readWebhookUpdate`
 *
 * Reads the Telegram update of a webhook request: from the request stream when nothing read it yet,
 * otherwise from the body a parser left on `req.body` (an object, a `Buffer` or a string).
 * Fails when the stream was read but no body was left, or when the body is not an update.
 *
 * @param req - The incoming request.
 * @returns The update.
 */
export const readWebhookUpdate = async (req: WebhookRequest): Promise<Update> => {
  if (!req.readableEnded) {
    return readStream(req);
  }
  const { body } = req;
  if (body === undefined) {
    throw new Error("telegram: the webhook request body was read, but no parsed body was left on req.body");
  }
  if (Buffer.isBuffer(body)) {
    return parseJson(body.toString("utf-8"));
  }
  if (typeof body === "string") {
    return parseJson(body);
  }
  return toUpdate(body);
};
