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
import type { ChatInputCommandInteraction } from "discord.js";
import { expect, it } from "vitest";

import { Ctx, DiscordModule, SlashCommand } from "@mdreal/nestjs-discord";
import { Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

import { getDiscordTester, overrideDiscordBots } from "../src/main";

@Injectable()
class PingCommand {
  @SlashCommand({ name: "ping", description: "Ping" })
  async ping(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply("pong");
  }
}

@Module({
  imports: [DiscordModule.forRoot({ name: "main", token: "never-used", intents: [DiscordModule.IntentBits.Guilds] })],
  providers: [PingCommand]
})
class AppModule {}

it("tests a real AppModule without connecting to Discord", async () => {
  const moduleRef = await overrideDiscordBots(Test.createTestingModule({ imports: [AppModule] }), "main").compile();
  await moduleRef.init();

  const tester = getDiscordTester(moduleRef, "main");
  expect(tester).toHaveRegisteredCommands(["ping"]);

  await tester.slashCommand("ping");
  expect(tester).toHaveReplied("pong");

  await moduleRef.close();
});
