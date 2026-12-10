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
  type AutocompleteInteraction,
  type ChatInputCommandInteraction,
  Client,
  ClientApplication,
  Message,
  type User
} from "discord.js";
import { beforeAll, describe, expect, it } from "vitest";

import { Injectable, Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";
import { Test } from "@nestjs/testing";

import { DiscordDecoratorsBinder } from "../src/binder";
import {
  Autocomplete,
  Button,
  Ctx,
  CustomId,
  Field,
  Fields,
  Guild,
  Hears,
  Modal,
  On,
  Option,
  Options,
  Scope,
  SlashCommand,
  StringSelect,
  SubCommand,
  SubCommandGroup,
  Use,
  UserCommand,
  Values
} from "../src/decorators";
import { DiscordRegistryModule } from "../src/module/registry.module";
import { DiscordBotsRegistry } from "../src/registry";

const calls: unknown[][] = [];
const requests: { method: string; url: string; body: unknown }[] = [];
const errors: Error[] = [];

@Injectable()
@Use(async (_ctx, next) => {
  calls.push(["mw:class"]);
  await next();
})
class Commands {
  @SlashCommand({
    name: "ping",
    description: "Ping",
    options: [{ name: "times", description: "n", type: 4 }]
  })
  @Use(async (_ctx, next) => {
    calls.push(["mw:method"]);
    await next();
  })
  async ping(
    @Ctx() interaction: ChatInputCommandInteraction,
    @Option("times") times: number,
    @Options() all: Record<string, unknown>
  ) {
    calls.push(["ping", times, all]);
    await interaction.reply("pong");
  }

  @UserCommand({ name: "Inspect", guilds: ["g1"] })
  inspect(@Ctx() interaction: { targetUser: User }) {
    calls.push(["inspect", interaction.targetUser.id]);
  }

  @Autocomplete({ command: "search", option: "query" })
  suggest(@Ctx() interaction: AutocompleteInteraction) {
    calls.push(["suggest", interaction.options.getFocused()]);
    return [{ name: "First", value: "first" }];
  }

  @Button(/^confirm:/)
  confirm(@CustomId() customId: string) {
    calls.push(["button", customId]);
  }

  @StringSelect("color")
  color(@Values() values: string[]) {
    calls.push(["select", values]);
  }

  @Modal("feedback")
  feedback(@Fields() fields: Record<string, unknown>, @Field("text") text: string) {
    calls.push(["modal", fields, text]);
  }

  @On("guildMemberAdd")
  joined(@Ctx() member: { id: string }, @Guild() guild?: unknown) {
    calls.push(["joined", member.id, guild]);
  }

  @Hears(/^hello/)
  hello(@Ctx() message: Message) {
    calls.push(["hears", message.content]);
  }

  @SlashCommand({ name: "boom", description: "Throws" })
  boom() {
    throw new Error("kaboom");
  }
}

@Injectable()
@SlashCommand({ name: "admin", description: "Admin tools" })
class AdminCommands {
  @SubCommand({ name: "status", description: "Status" })
  status() {
    calls.push(["admin status"]);
  }

  @SubCommandGroup({ name: "users", description: "Users" })
  @SubCommand({
    name: "ban",
    description: "Ban",
    options: [{ name: "user", description: "u", type: 6, required: true }]
  })
  ban(@Option("user") user: User) {
    calls.push(["admin users ban", user.username]);
  }
}

@Injectable()
@Scope("other")
class OtherBot {
  @SlashCommand({ name: "other-only", description: "WRONG BOT" })
  ping() {
    calls.push(["WRONG BOT"]);
  }
}

@Module({ providers: [Commands, AdminCommands, OtherBot] })
class HandlersModule {}

const makeClient = () => {
  const client = new Client({
    intents: [],
    rest: {
      makeRequest: async (url: string, init: { method?: string; body?: unknown }) => {
        requests.push({
          method: init.method ?? "GET",
          url,
          body: init.body ? JSON.parse(String(init.body)) : undefined
        });
        if (url.includes("/commands")) {
          return new Response("[]", { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response(null, { status: 204 });
      }
    }
  });
  client.rest.setToken("test-token");
  client.application = Reflect.construct(ClientApplication, [client, { id: "app1" }]);
  return client;
};

const user = { id: "u1", username: "alice", discriminator: "0", global_name: null, avatar: null };
const base = {
  application_id: "app1",
  token: "tok",
  version: 1,
  app_permissions: "0",
  locale: "en-US",
  entitlements: [],
  authorizing_integration_owners: {},
  context: 1,
  channel_id: "c1",
  user
};

describe("discord decorators", () => {
  const client = makeClient();
  const emit = (raw: object) => Reflect.get(client, "actions").InteractionCreate.handle(raw);
  const settle = () => new Promise(resolve => setTimeout(resolve, 20));

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DiscoveryModule, DiscordRegistryModule, HandlersModule],
      providers: [DiscordDecoratorsBinder]
    }).compile();
    const registry = moduleRef.get(DiscordBotsRegistry);
    registry.set("main", { client, options: { name: "main", token: "x", intents: [], onError: e => errors.push(e) } });
    registry.set("other", {
      client: makeClient(),
      options: { name: "other", token: "x", intents: [], syncCommands: false }
    });
    await moduleRef.init();
  });

  it("syncs global and guild commands", () => {
    const global = requests.find(r => r.method === "PUT" && r.url.endsWith("/applications/app1/commands"));
    if (!global) {
      throw new Error("global commands were not synced");
    }
    const guild = requests.find(r => r.method === "PUT" && r.url.endsWith("/applications/app1/guilds/g1/commands"));
    expect((global.body as { name: string }[]).map(c => c.name).sort()).toEqual(["admin", "boom", "ping"]);
    const admin = (
      global.body as { name: string; options: { name: string; type: number; options?: { name: string }[] }[] }[]
    ).find(c => c.name === "admin");
    expect(admin?.options.map(o => [o.name, o.type])).toEqual([
      ["status", 1],
      ["users", 2]
    ]);
    expect(admin?.options[1]?.options?.map(o => o.name)).toEqual(["ban"]);
    expect(guild?.body).toEqual([expect.objectContaining({ name: "Inspect", type: 2 })]);
  });

  it("routes a slash command with middlewares and options", async () => {
    calls.length = 0;
    emit({
      ...base,
      id: "i1",
      type: 2,
      data: { id: "cmd", name: "ping", type: 1, options: [{ name: "times", type: 4, value: 3 }] }
    });
    await settle();
    expect(calls).toEqual([["mw:class"], ["mw:method"], ["ping", 3, { times: 3 }]]);
    expect(requests.at(-1)?.url).toContain("/interactions/i1/tok/callback");
  });

  it("routes grouped subcommands and resolves user options", async () => {
    calls.length = 0;
    emit({
      ...base,
      id: "i2",
      type: 2,
      data: {
        id: "cmd",
        name: "admin",
        type: 1,
        options: [
          {
            name: "users",
            type: 2,
            options: [{ name: "ban", type: 1, options: [{ name: "user", type: 6, value: "u2" }] }]
          }
        ],
        resolved: { users: { u2: { ...user, id: "u2", username: "bob" } } }
      }
    });
    emit({
      ...base,
      id: "i3",
      type: 2,
      data: { id: "cmd", name: "admin", type: 1, options: [{ name: "status", type: 1 }] }
    });
    await settle();
    expect(calls).toEqual(
      [["mw:class"], ["admin users ban", "bob"], ["admin status"]].filter(c => c[0] !== "mw:class")
    );
  });

  it("answers autocomplete with the returned choices", async () => {
    calls.length = 0;
    emit({
      ...base,
      id: "i4",
      type: 4,
      data: { id: "cmd", name: "search", type: 1, options: [{ name: "query", type: 3, value: "fi", focused: true }] }
    });
    await settle();
    expect(calls).toEqual([["mw:class"], ["suggest", "fi"]]);
    expect(requests.at(-1)?.body).toEqual({ type: 8, data: { choices: [{ name: "First", value: "first" }] } });
  });

  it("routes context menus, buttons, selects and modals", async () => {
    calls.length = 0;
    emit({
      ...base,
      id: "i5",
      type: 2,
      data: { id: "cmd", name: "Inspect", type: 2, target_id: "u2", resolved: { users: { u2: { ...user, id: "u2" } } } }
    });
    const message = {
      id: "m1",
      channel_id: "c1",
      author: user,
      content: "",
      timestamp: new Date().toISOString(),
      edited_timestamp: null,
      tts: false,
      mention_everyone: false,
      mentions: [],
      mention_roles: [],
      attachments: [],
      embeds: [],
      pinned: false,
      type: 0
    };
    emit({ ...base, id: "i6", type: 3, message, data: { custom_id: "confirm:42", component_type: 2 } });
    emit({
      ...base,
      id: "i7",
      type: 3,
      message,
      data: { custom_id: "color", component_type: 3, values: ["red", "blue"] }
    });
    emit({
      ...base,
      id: "i8",
      type: 5,
      data: {
        custom_id: "feedback",
        components: [{ type: 1, components: [{ type: 4, custom_id: "text", value: "great" }] }]
      }
    });
    await settle();
    expect(calls.filter(c => c[0] !== "mw:class")).toEqual([
      ["inspect", "u2"],
      ["button", "confirm:42"],
      ["select", ["red", "blue"]],
      ["modal", { text: "great" }, "great"]
    ]);
  });

  it("routes @On events and @Hears messages", async () => {
    calls.length = 0;
    client.emit("guildMemberAdd", Object.assign(Object.create(null), { id: "u3", guild: "G" }));
    const message: Message = Reflect.construct(Message, [
      client,
      {
        id: "m2",
        channel_id: "c1",
        author: user,
        content: "hello world",
        timestamp: new Date().toISOString(),
        edited_timestamp: null,
        tts: false,
        mention_everyone: false,
        mentions: [],
        mention_roles: [],
        attachments: [],
        embeds: [],
        pinned: false,
        type: 0
      }
    ]);
    client.emit("messageCreate", message);
    await settle();
    expect(calls.filter(c => c[0] !== "mw:class")).toEqual([
      ["joined", "u3", "G"],
      ["hears", "hello world"]
    ]);
  });

  it("reports a throwing handler through onError", async () => {
    emit({ ...base, id: "i9", type: 2, data: { id: "cmd", name: "boom", type: 1 } });
    await settle();
    expect(errors.map(e => e.message)).toEqual(["kaboom"]);
  });

  it("keeps scoped handlers off other bots", async () => {
    calls.length = 0;
    emit({ ...base, id: "i10", type: 2, data: { id: "cmd", name: "other-only", type: 1 } });
    await settle();
    expect(calls).toEqual([]);
  });
});
