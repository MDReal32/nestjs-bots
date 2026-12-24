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

import type { Bot } from "grammy";
import { afterEach, describe, expect, it } from "vitest";

import { type DynamicModule, Injectable, Module } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";

import { type BotInstanceOptions, InjectBot, TelegramModule } from "../src/main";
import { fakeTelegram } from "./support/fake-telegram";

@Injectable()
class Notifier {
  constructor(@InjectBot("main") readonly bot: Bot) {}
}

@Module({ providers: [Notifier] })
class FeatureModule {}

const options = (isGlobal?: boolean): BotInstanceOptions => ({
  name: "main",
  token: "1:test",
  mode: "webhook",
  apiPlugins: [fakeTelegram()],
  isGlobal
});

describe("TelegramModule isGlobal", () => {
  let moduleRef: TestingModule | undefined;

  afterEach(async () => {
    await moduleRef?.close();
    moduleRef = undefined;
  });

  const compile = async (registration: DynamicModule) => {
    moduleRef = await Test.createTestingModule({ imports: [registration, FeatureModule] }).compile();
    return moduleRef;
  };

  it("lets a module that does not import forRoot inject the bot", async () => {
    const ref = await compile(TelegramModule.forRoot(options(true)));

    expect(ref.get(Notifier).bot.token).toBe("1:test");
  });

  it("lets a module that does not import forRootAsync inject the bot", async () => {
    const { name, isGlobal: _isGlobal, ...rest } = options();
    const ref = await compile(TelegramModule.forRootAsync({ name, isGlobal: true, useFactory: () => rest }));

    expect(ref.get(Notifier).bot.token).toBe("1:test");
  });

  it("keeps the bot's tokens to the importing module by default", async () => {
    await expect(compile(TelegramModule.forRoot(options()))).rejects.toThrow(/TG_BOT|main/);
  });
});
