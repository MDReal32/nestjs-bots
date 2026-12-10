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
import type { BotParamResolvers } from "@mdreal/nestjs-bots";

import { DISCORD_PARAM_KINDS } from "../../decorators/params/param-kinds";
import type { DiscordHandlerEvent } from "../types";
import { collectCommandOptions } from "./collect-command-options";
import { collectModalFields } from "./collect-modal-fields";
import { readContextProperty } from "./read-context-property";

const optionName = (data: unknown) => String(data);

/**
 * How each parameter decorator is resolved for a Discord handler. The context is the
 * first argument discord.js emitted.
 */
export const DISCORD_PARAM_RESOLVERS: BotParamResolvers<DiscordHandlerEvent> = {
  ctx: ({ args }) => args[0],
  args: ({ args }) => [...args],
  [DISCORD_PARAM_KINDS.OPTIONS]: ({ args }) => collectCommandOptions(args[0]),
  [DISCORD_PARAM_KINDS.OPTION]: ({ args }, data) => collectCommandOptions(args[0])?.[optionName(data)],
  [DISCORD_PARAM_KINDS.CUSTOM_ID]: ({ args }) => readContextProperty(args[0], "customId"),
  [DISCORD_PARAM_KINDS.VALUES]: ({ args }) => readContextProperty(args[0], "values"),
  [DISCORD_PARAM_KINDS.FIELDS]: ({ args }) => collectModalFields(args[0]),
  [DISCORD_PARAM_KINDS.FIELD]: ({ args }, data) => collectModalFields(args[0])?.[optionName(data)],
  [DISCORD_PARAM_KINDS.GUILD]: ({ args }) => readContextProperty(args[0], "guild"),
  [DISCORD_PARAM_KINDS.CHANNEL]: ({ args }) => readContextProperty(args[0], "channel"),
  [DISCORD_PARAM_KINDS.USER]: ({ args }) =>
    readContextProperty(args[0], "user") ?? readContextProperty(args[0], "author"),
  [DISCORD_PARAM_KINDS.MEMBER]: ({ args }) => readContextProperty(args[0], "member")
};
