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

import { Client } from "discord.js";
import { expect, it } from "vitest";

import { Injectable, Module, type Type } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";
import { Test } from "@nestjs/testing";

import { DiscordDecoratorsBinder } from "../src/binder";
import { Ctx, Guild, On, SlashCommand, SubCommand } from "../src/decorators";
import { DiscordRegistryModule } from "../src/module/registry.module";
import { DiscordBotsRegistry } from "../src/registry";

const boot = async (...providers: Type[]) => {
  @Module({ providers })
  class M {}
  const moduleRef = await Test.createTestingModule({
    imports: [DiscoveryModule, DiscordRegistryModule, M],
    providers: [DiscordDecoratorsBinder]
  }).compile();
  moduleRef.get(DiscordBotsRegistry).set("main", {
    client: new Client({ intents: [] }),
    options: { name: "main", token: "x", intents: [], syncCommands: false }
  });
  await moduleRef.init();
};

@Injectable()
class Mixed {
  @On("guildMemberAdd")
  joined(member: unknown, @Guild() guild: unknown) {
    return [member, guild];
  }
}

@Injectable()
@SlashCommand({ name: "admin", description: "Admin" })
class EmptyParent {}

@Injectable()
@SlashCommand({ name: "admin", description: "Admin" })
class ParentA {
  @SubCommand({ name: "a", description: "a" })
  a(@Ctx() _ctx: unknown) {}
}

@Injectable()
@SlashCommand({ name: "admin", description: "Different" })
class ParentB {
  @SubCommand({ name: "b", description: "b" })
  b() {}
}

it("rejects mixed parameter decorators", async () => {
  await expect(boot(Mixed)).rejects.toThrow("parameter 0 of Mixed.joined has no decorator");
});
it("rejects a parent command without subcommands", async () => {
  await expect(boot(EmptyParent)).rejects.toThrow(
    "EmptyParent has @SlashCommand on the class but no @SubCommand methods"
  );
});
it("rejects a parent command defined differently", async () => {
  await expect(boot(ParentA, ParentB)).rejects.toThrow('slash command "admin" is defined differently in two places');
});
