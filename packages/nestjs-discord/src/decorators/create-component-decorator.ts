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
import { appendClassMeta, DISCORD_META_KEYS } from "../metadata";
import type { CustomIdMatcher, DiscordComponentMeta } from "../types";

/**
 * Creates a component handler decorator.
 *
 * @param interactionType - A message component interaction, or a modal submission.
 * @param componentTypes - The component types handled, for message components.
 * @returns A decorator factory taking the `customId` to match.
 */
export const createComponentDecorator =
  (interactionType: DiscordComponentMeta["interactionType"], componentTypes?: DiscordComponentMeta["componentTypes"]) =>
  (customId: CustomIdMatcher) =>
  (target: object, propertyKey: string | symbol) => {
    appendClassMeta<DiscordComponentMeta>(DISCORD_META_KEYS.COMPONENTS, target.constructor, {
      method: propertyKey,
      interactionType,
      componentTypes,
      customId
    });
  };
