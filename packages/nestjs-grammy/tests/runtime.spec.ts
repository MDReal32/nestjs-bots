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

import "reflect-metadata";

import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

import type { Api, Context, MiddlewareFn } from "grammy";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Test, type TestingModule } from "@nestjs/testing";

import { type BotInstanceOptions, TelegramModule, TG_WEBHOOK_CALLBACK } from "../src/main";

interface TelegramCall {
  readonly method: string;
  readonly payload: unknown;
}

type WebhookHandler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;

const BOT_INFO = { id: 1, is_bot: true, first_name: "Test", username: "test_bot" };

const fakeTelegram = (calls: TelegramCall[]) => (api: Api) => {
  api.config.use(async (_prev, method, payload) => {
    calls.push({ method, payload });
    if (method === "getMe") {
      return { ok: true, result: BOT_INFO } as never;
    }
    if (method === "getUpdates") {
      await sleep(5);
      return { ok: true, result: [] } as never;
    }
    return { ok: true, result: true } as never;
  });
};

const textUpdate = (updateId: number) => ({
  update_id: updateId,
  message: {
    message_id: updateId,
    date: 0,
    chat: { id: 7, type: "private", first_name: "Ann" },
    from: { id: 7, is_bot: false, first_name: "Ann" },
    text: "hi"
  }
});

describe("TelegramModule runtime", () => {
  let moduleRef: TestingModule | undefined;
  let server: Server | undefined;

  afterEach(async () => {
    server?.close();
    await moduleRef?.close();
    server = undefined;
    moduleRef = undefined;
  });

  const startBot = async (options: BotInstanceOptions) => {
    moduleRef = await Test.createTestingModule({ imports: [TelegramModule.forRoot(options)] }).compile();
    await moduleRef.init();
    return moduleRef;
  };

  const serveWebhook = async (handler: WebhookHandler) => {
    const httpServer = createServer((req, res) => void handler(req, res));
    server = httpServer;
    await new Promise<void>(resolve => httpServer.listen(0, "127.0.0.1", resolve));
    const { port } = httpServer.address() as AddressInfo;
    return (updateId: number, headers: Record<string, string> = {}) =>
      fetch(`http://127.0.0.1:${port}/`, {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify(textUpdate(updateId))
      });
  };

  const recordUpdates = (handled: number[]): MiddlewareFn<Context> => {
    return async ctx => {
      handled.push(ctx.update.update_id);
    };
  };

  it("rejects webhook requests without the configured secret_token", async () => {
    const calls: TelegramCall[] = [];
    const handled: number[] = [];
    const ref = await startBot({
      name: "hook",
      token: "1:test",
      webhook: { url: "https://example.com/telegram", secret_token: "s3cret" },
      apiPlugins: [fakeTelegram(calls)],
      middlewares: [recordUpdates(handled)]
    });
    const send = await serveWebhook(ref.get<WebhookHandler>(TG_WEBHOOK_CALLBACK("hook")));

    expect(calls.find(call => call.method === "setWebhook")?.payload).toMatchObject({
      url: "https://example.com/telegram",
      secret_token: "s3cret"
    });

    expect((await send(1)).status).toBe(401);
    expect((await send(2, { "x-telegram-bot-api-secret-token": "wrong" })).status).toBe(401);
    expect((await send(3, { "x-telegram-bot-api-secret-token": "s3cret" })).status).toBe(200);
    expect(handled).toEqual([3]);
  });

  it("accepts every webhook request when no secret_token is configured", async () => {
    const handled: number[] = [];
    const ref = await startBot({
      name: "open-hook",
      token: "1:test",
      mode: "webhook",
      apiPlugins: [fakeTelegram([])],
      middlewares: [recordUpdates(handled)]
    });
    const send = await serveWebhook(ref.get<WebhookHandler>(TG_WEBHOOK_CALLBACK("open-hook")));

    expect((await send(1)).status).toBe(200);
    expect(handled).toEqual([1]);
  });

  it("stops polling when the application shuts down", async () => {
    const calls: TelegramCall[] = [];
    const ref = await startBot({ name: "poller", token: "1:test", mode: "polling", apiPlugins: [fakeTelegram(calls)] });
    const polls = () => calls.filter(call => call.method === "getUpdates").length;

    await vi.waitFor(() => expect(polls()).toBeGreaterThan(0));
    await ref.close();
    moduleRef = undefined;

    const afterClose = polls();
    await sleep(50);
    expect(polls()).toBe(afterClose);
  });
});
