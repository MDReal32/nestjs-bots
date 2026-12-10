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
import type { ComponentType, ModalData } from "discord.js";

type FieldOf<TType extends ComponentType> = Extract<ModalData, { type: TType }>;

/**
 * A modal field as `@Field()` / `@Fields()` inject it: a text input's or radio group's value,
 * a checkbox's state, a select menu's or checkbox group's values, a file upload's attachments.
 */
export type DiscordModalFieldValue =
  | FieldOf<ComponentType.TextInput | ComponentType.RadioGroup | ComponentType.Checkbox>["value"]
  | FieldOf<
      | ComponentType.StringSelect
      | ComponentType.UserSelect
      | ComponentType.RoleSelect
      | ComponentType.ChannelSelect
      | ComponentType.MentionableSelect
      | ComponentType.CheckboxGroup
    >["values"]
  | FieldOf<ComponentType.FileUpload>["attachments"];
