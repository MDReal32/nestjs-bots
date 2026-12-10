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
import { createBotParamDecorator } from "@mdreal/nestjs-bots";

import { DISCORD_PARAM_KINDS } from "./param-kinds";

const decorator = createBotParamDecorator(DISCORD_PARAM_KINDS.OPTIONS);

/**
 * `@Options()`
 *
 * Injects every option of a slash command or autocomplete interaction as `{ [name]: value }`,
 * including the options of the invoked subcommand. User, member, channel, role and attachment
 * options resolve to their objects; the others to their values.
 */
export const Options = () => decorator();
