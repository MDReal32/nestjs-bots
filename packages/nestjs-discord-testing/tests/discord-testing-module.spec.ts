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
import {
  ActionRowBuilder,
  type AutocompleteInteraction,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type Client,
  ComponentType,
  EmbedBuilder,
  type Message,
  MessageFlags,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  type User
} from "discord.js";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  Autocomplete,
  Button,
  Ctx,
  Field,
  Hears,
  InjectClient,
  Modal,
  Option,
  SlashCommand,
  StringSelect,
  SubCommand,
  SubCommandGroup,
  Values
} from "@mdreal/nestjs-discord";
import { Injectable, Module } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";

import { DiscordBotTester, DiscordTestingModule } from "../src/main";

@Injectable()
class Commands {
  constructor(@InjectClient("default") private readonly client: Client<true>) {}

  @SlashCommand({ name: "ping", description: "Ping" })
  async ping(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply(`pong from ${this.client.user.username}`);
  }

  @SlashCommand({ name: "secret", description: "Ephemeral" })
  async secret(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.reply({ content: "shh", flags: MessageFlags.Ephemeral });
  }

  @SlashCommand({
    name: "report",
    description: "Deferred",
    options: [{ name: "title", description: "t", type: 3, required: true }]
  })
  async report(@Ctx() interaction: ChatInputCommandInteraction, @Option("title") title: string) {
    await interaction.deferReply();
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(title)] });
    await interaction.followUp("done");
  }

  @SlashCommand({ name: "feedback", description: "Opens a modal" })
  async openFeedback(@Ctx() interaction: ChatInputCommandInteraction) {
    await interaction.showModal(
      new ModalBuilder()
        .setCustomId("feedback")
        .setTitle("Feedback")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder().setCustomId("text").setLabel("Text").setStyle(TextInputStyle.Short)
          )
        )
    );
  }

  @Modal("feedback")
  async feedback(@Ctx() interaction: { reply: (text: string) => Promise<unknown> }, @Field("text") text: string) {
    await interaction.reply(`thanks: ${text}`);
  }

  @Autocomplete({ command: "search", option: "query" })
  suggest(@Ctx() interaction: AutocompleteInteraction) {
    return [{ name: `${interaction.options.getFocused()}!`, value: "1" }];
  }

  @SlashCommand({
    name: "search",
    description: "Search",
    options: [{ name: "query", description: "q", type: 3, autocomplete: true }]
  })
  search() {}

  @Button(/^vote:/)
  async vote(@Ctx() interaction: ButtonInteraction) {
    await interaction.update({ content: `voted ${interaction.customId.slice(5)}` });
  }

  @StringSelect("color")
  async color(@Ctx() interaction: { reply: (text: string) => Promise<unknown> }, @Values() values: string[]) {
    await interaction.reply(values.join(","));
  }

  @Hears(/^hello/)
  async hello(@Ctx() message: Message) {
    await message.reply("hi there");
  }

  @SlashCommand({ name: "boom", description: "Throws" })
  boom() {
    throw new Error("kaboom");
  }
}

@Injectable()
@SlashCommand({ name: "admin", description: "Admin", guilds: ["123"] })
class AdminCommands {
  @SubCommandGroup({ name: "users", description: "Users" })
  @SubCommand({
    name: "ban",
    description: "Ban",
    options: [{ name: "user", description: "u", type: 6, required: true }]
  })
  async ban(@Ctx() interaction: ChatInputCommandInteraction, @Option("user") user: User) {
    await interaction.reply(`banned ${user.username}`);
  }
}

@Module({ providers: [Commands, AdminCommands] })
class CommandsModule {}

describe("DiscordTestingModule", () => {
  let moduleRef: TestingModule;
  let tester: DiscordBotTester;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        DiscordTestingModule.forRoot({
          imports: [CommandsModule],
          bots: [{ name: "default", botUser: { username: "helper" } }]
        })
      ]
    }).compile();
    await moduleRef.init();
    tester = moduleRef.get(DiscordBotTester);
  });

  beforeEach(() => tester.reset());

  afterAll(async () => {
    await moduleRef.close();
  });

  it("registers the decorated commands globally and per guild", () => {
    expect(tester).toHaveRegisteredCommands(["boom", "feedback", "ping", "report", "search", "secret"]);
    expect(tester).toHaveRegisteredCommands(["admin"], "123");
  });

  it("replies to a slash command, with injected services", async () => {
    await tester.slashCommand("ping");
    expect(tester).toHaveReplied("pong from helper");
    expect(tester).not.toHaveRepliedEphemerally();
  });

  it("detects ephemeral replies", async () => {
    await tester.slashCommand("secret");
    expect(tester).toHaveRepliedEphemerally("shh");
  });

  it("follows deferral, reply edits with embeds, and follow-ups", async () => {
    await tester.slashCommand("report", { options: { title: "Weekly" } });
    expect(tester).toHaveDeferred();
    expect(tester).toHaveEditedReply();
    expect(tester).toHaveSentEmbed({ title: "Weekly" });
    expect(tester).toHaveFollowedUp("done");
  });

  it("resolves user options of grouped subcommands", async () => {
    await tester.slashCommand("admin users ban", { options: { user: { username: "bob" } } });
    expect(tester).toHaveReplied("banned bob");
  });

  it("shows a modal and handles its submission", async () => {
    await tester.slashCommand("feedback");
    expect(tester).toHaveShownModal("feedback");
    await tester.modal("feedback", { text: "great" });
    expect(tester).toHaveReplied("thanks: great");
  });

  it("answers autocomplete with choices", async () => {
    await tester.autocomplete("search", { name: "query", value: "ca" });
    expect(tester).toHaveRespondedWithChoices([{ name: "ca!", value: "1" }]);
  });

  it("routes buttons and select menus", async () => {
    await tester.button("vote:yes");
    expect(tester).toHaveUpdatedMessage("voted yes");
    await tester.selectMenu("color", ["red", "blue"], { componentType: ComponentType.StringSelect });
    expect(tester).toHaveReplied("red,blue");
  });

  it("handles @Hears messages and message replies", async () => {
    await tester.message("hello bot");
    expect(tester).toHaveReplied("hi there");
    expect(tester).toHaveSentMessageTo(tester.channelId, "hi there");
  });

  it("records handler errors", async () => {
    await tester.slashCommand("boom");
    expect(tester).toHaveFailed("kaboom");
  });

  it("rejects options a command does not declare", async () => {
    await expect(tester.slashCommand("ping", { options: { nope: 1 } })).rejects.toThrow(
      'option "nope" is not declared'
    );
  });
});
