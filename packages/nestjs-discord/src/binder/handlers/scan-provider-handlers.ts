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
import { readHears } from "@mdreal/nestjs-bots";

import { DISCORD_META_KEYS, readClassMeta } from "../../metadata";
import type {
  AutocompleteMeta,
  ContextMenuCommandMeta,
  DiscordComponentMeta,
  DiscordEventMeta,
  SlashCommandMeta,
  SlashCommandOptions,
  SubCommandGroupMeta,
  SubCommandGroupOptions,
  SubCommandMeta
} from "../../types";
import type { CompiledHandler, ProviderClass, ProviderHandlers } from "../types";
import { compileHandler } from "./compile-handler";

/**
 * Reads every Discord handler a provider declares and compiles each handler method once.
 * Invalid combinations fail here, at bootstrap.
 *
 * @param instance - The provider instance.
 * @param ctor - The provider class.
 * @returns The provider's handlers, or `undefined` when it declares none.
 */
export const scanProviderHandlers = (instance: object, ctor: ProviderClass): ProviderHandlers | undefined => {
  const events = readClassMeta<DiscordEventMeta>(DISCORD_META_KEYS.EVENTS, ctor);
  const hears = readHears(ctor);
  const slashCommands = readClassMeta<SlashCommandMeta>(DISCORD_META_KEYS.SLASH_COMMANDS, ctor);
  const subCommands = readClassMeta<SubCommandMeta>(DISCORD_META_KEYS.SUB_COMMANDS, ctor);
  const groups = readClassMeta<SubCommandGroupMeta>(DISCORD_META_KEYS.SUB_COMMAND_GROUPS, ctor);
  const contextMenus = readClassMeta<ContextMenuCommandMeta>(DISCORD_META_KEYS.CONTEXT_MENU_COMMANDS, ctor);
  const autocompletes = readClassMeta<AutocompleteMeta>(DISCORD_META_KEYS.AUTOCOMPLETES, ctor);
  const components = readClassMeta<DiscordComponentMeta>(DISCORD_META_KEYS.COMPONENTS, ctor);
  const parent = Reflect.getMetadata(DISCORD_META_KEYS.PARENT_COMMAND, ctor) as SlashCommandOptions | undefined;
  const classGroup = Reflect.getMetadata(DISCORD_META_KEYS.CLASS_SUB_COMMAND_GROUP, ctor) as
    | SubCommandGroupOptions
    | undefined;

  const declared = [events, hears, slashCommands, subCommands, contextMenus, autocompletes, components];

  if (!parent && declared.every(list => list.length === 0)) {
    return undefined;
  }

  const className = ctor.name ?? "AnonymousProvider";
  const handlers = new Map<string | symbol, CompiledHandler>();
  const handlerFor = (method: string | symbol) => {
    const existing = handlers.get(method);

    if (existing) {
      return existing;
    }

    const compiled = compileHandler(instance, ctor, method);
    handlers.set(method, compiled);
    return compiled;
  };

  if (parent && subCommands.length === 0) {
    throw new Error(`discord: ${className} has @SlashCommand on the class but no @SubCommand methods`);
  }

  if (!parent && subCommands.length > 0) {
    throw new Error(`discord: ${className} has @SubCommand methods but no @SlashCommand on the class`);
  }

  for (const meta of slashCommands) {
    if (subCommands.some(sub => sub.method === meta.method)) {
      throw new Error(`discord: ${className}.${String(meta.method)} has both @SlashCommand and @SubCommand`);
    }
  }

  for (const meta of groups) {
    if (!subCommands.some(sub => sub.method === meta.method)) {
      throw new Error(`discord: ${className}.${String(meta.method)} has @SubCommandGroup without @SubCommand`);
    }
  }

  return {
    events: events.map(({ method, ...meta }) => ({ ...meta, handler: handlerFor(method) })),
    hears: hears.map(({ method, ...meta }) => ({ ...meta, handler: handlerFor(method) })),
    slashCommands: slashCommands.map(({ method, ...meta }) => ({ ...meta, handler: handlerFor(method) })),
    subCommands: parent
      ? subCommands.map(meta => ({
          parent,
          group: groups.find(group => group.method === meta.method)?.options ?? classGroup,
          options: meta.options,
          handler: handlerFor(meta.method)
        }))
      : [],
    contextMenus: contextMenus.map(({ method, ...meta }) => ({ ...meta, handler: handlerFor(method) })),
    autocompletes: autocompletes.map(({ method, ...meta }) => ({ ...meta, handler: handlerFor(method) })),
    components: components.map(({ method, ...meta }) => ({ ...meta, handler: handlerFor(method) }))
  };
};
