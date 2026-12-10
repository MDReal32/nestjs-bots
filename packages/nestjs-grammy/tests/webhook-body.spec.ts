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

import { createServer, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

import { afterEach, describe, expect, it } from "vitest";

import { Controller, type INestApplication, Module, Post, Req, Res } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Test, type TestingModule } from "@nestjs/testing";

import {
  type HttpWebhookCallback,
  InjectWebhook,
  TelegramModule,
  TG_WEBHOOK_CALLBACK,
  type WebhookRequest
} from "../src/main";
import { fakeTelegram } from "./support/fake-telegram";
import { recordUpdates } from "./support/record-updates";
import { textUpdate } from "./support/text-update";

const SECRET = "s3cret";

const post = (url: string, body: unknown, secret = SECRET) =>
  fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret },
    body: JSON.stringify(body)
  });

describe("webhook request bodies", () => {
  let app: INestApplication | undefined;
  let moduleRef: TestingModule | undefined;
  let server: Server | undefined;

  afterEach(async () => {
    server?.close();
    await app?.close();
    await moduleRef?.close();
    server = undefined;
    app = undefined;
    moduleRef = undefined;
  });

  it("handles updates in a Nest app that keeps its JSON body parser", async () => {
    const handled: number[] = [];

    @Controller("telegram")
    class TelegramWebhookController {
      constructor(@InjectWebhook("main") private readonly handleUpdate: HttpWebhookCallback) {}

      @Post()
      receive(@Req() req: WebhookRequest, @Res() res: ServerResponse) {
        return this.handleUpdate(req, res);
      }
    }

    @Module({
      imports: [
        TelegramModule.forRoot({
          name: "main",
          token: "1:test",
          webhook: { url: "https://example.com/telegram", secret_token: SECRET },
          apiPlugins: [fakeTelegram()],
          middlewares: [recordUpdates(handled)]
        })
      ],
      controllers: [TelegramWebhookController]
    })
    class AppModule {}

    app = await NestFactory.create(AppModule, { logger: false });
    await app.listen(0, "127.0.0.1");
    const url = `${await app.getUrl()}/telegram`;

    expect((await post(url, textUpdate(1))).status).toBe(200);
    expect((await post(url, textUpdate(2), "wrong")).status).toBe(401);
    expect(handled).toEqual([1]);
  });

  const serveParsed = async (parse: (raw: Buffer) => unknown) => {
    const handled: number[] = [];
    moduleRef = await Test.createTestingModule({
      imports: [
        TelegramModule.forRoot({
          name: "parsed",
          token: "1:test",
          mode: "webhook",
          apiPlugins: [fakeTelegram()],
          middlewares: [recordUpdates(handled)]
        })
      ]
    }).compile();
    await moduleRef.init();
    const handleUpdate = moduleRef.get<HttpWebhookCallback>(TG_WEBHOOK_CALLBACK("parsed"));

    const httpServer = createServer(async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      const body = parse(Buffer.concat(chunks));
      try {
        await handleUpdate(Object.assign(req, body === undefined ? {} : { body }), res);
      } catch {
        res.writeHead(500).end();
      }
    });
    server = httpServer;
    await new Promise<void>(resolve => httpServer.listen(0, "127.0.0.1", resolve));
    const { port } = httpServer.address() as AddressInfo;
    return { url: `http://127.0.0.1:${port}/`, handled };
  };

  it.each([
    ["an object (express.json)", (raw: Buffer) => JSON.parse(raw.toString("utf-8"))],
    ["a Buffer (express.raw)", (raw: Buffer) => raw],
    ["a string (express.text)", (raw: Buffer) => raw.toString("utf-8")]
  ])("handles an update a parser left on req.body as %s", async (_kind, parse) => {
    const { url, handled } = await serveParsed(parse);

    expect((await post(url, textUpdate(5))).status).toBe(200);
    expect(handled).toEqual([5]);
  });

  it("fails when the body was read but not left on req.body", async () => {
    const { url, handled } = await serveParsed(() => undefined);

    expect((await post(url, textUpdate(6))).status).toBe(500);
    expect(handled).toEqual([]);
  });

  it("fails when the body is not a Telegram update", async () => {
    const { url, handled } = await serveParsed(raw => JSON.parse(raw.toString("utf-8")));

    expect((await post(url, { hello: "world" })).status).toBe(500);
    expect(handled).toEqual([]);
  });
});
