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
import type { InteractionType, MessageComponentType } from "discord.js";

import type { CustomIdMatcher } from "./custom-id-matcher";

/**
 * A component handler binding: `@Button`, `@Modal` or one of the select menu decorators.
 */
export interface DiscordComponentMeta {
  /** The decorated method. */
  method: string | symbol;

  /** A message component interaction, or a modal submission. */
  interactionType: InteractionType.MessageComponent | InteractionType.ModalSubmit;

  /** The component types handled, for message components. */
  componentTypes?: readonly MessageComponentType[];

  /** The `customId` the handler matches. */
  customId: CustomIdMatcher;
}
