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

import { setTimeout as sleep } from "node:timers/promises";

import type { Api } from "grammy";

import type { TelegramCall } from "./telegram-call";

const BOT_INFO = { id: 1, is_bot: true, first_name: "Test", username: "test_bot" };

export const fakeTelegram =
  (calls: TelegramCall[] = []) =>
  (api: Api) => {
    api.transform(async (_prev, { method, payload }) => {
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
