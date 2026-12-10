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
import { ComponentType, InteractionType } from "discord.js";

import { createComponentDecorator } from "./create-component-decorator";

/**
 * `@MentionableSelect(customId)`
 *
 * Handles a mentionable select menu whose `customId` equals the string or matches the pattern.
 * The context is a `MentionableSelectMenuInteraction`. When several handlers match, the first one bound runs.
 */
export const MentionableSelect = createComponentDecorator(InteractionType.MessageComponent, [
  ComponentType.MentionableSelect
]);
