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
import type { APIEmbed, ApplicationCommandOptionChoiceData, Snowflake } from "discord.js";

import type { TextMatcher } from "./text-matcher";

/**
 * The matchers on a `DiscordBotTester`.
 *
 * @typeParam R - The assertion's return type, per test runner.
 */
export interface DiscordMatcherAssertions<R> {
  /** Replied to an interaction, or to a message with `message.reply()`. */
  toHaveReplied(content?: TextMatcher): R;

  /** Replied to an interaction with an ephemeral message. */
  toHaveRepliedEphemerally(content?: TextMatcher): R;

  /** Deferred an interaction reply or update. */
  toHaveDeferred(): R;

  /** Edited the interaction's reply. */
  toHaveEditedReply(content?: TextMatcher): R;

  /** Sent an interaction follow-up. */
  toHaveFollowedUp(content?: TextMatcher): R;

  /** Updated the message of a component interaction. */
  toHaveUpdatedMessage(content?: TextMatcher): R;

  /** Showed a modal. */
  toHaveShownModal(customId?: string): R;

  /** Answered an autocomplete interaction, with these choices when given. */
  toHaveRespondedWithChoices(choices?: readonly ApplicationCommandOptionChoiceData[]): R;

  /** Sent a channel message. */
  toHaveSentMessage(content?: TextMatcher): R;

  /** Sent a channel message to this channel. */
  toHaveSentMessageTo(channelId: Snowflake, content?: TextMatcher): R;

  /** Sent any message with an embed containing these fields. */
  toHaveSentEmbed(embed: Partial<APIEmbed>): R;

  /** Registered exactly these commands, globally or in a guild. */
  toHaveRegisteredCommands(names: readonly string[], guildId?: Snowflake): R;

  /** Called this REST route. */
  toHaveCalledRest(method: string, route: string | RegExp): R;

  /** Had a handler throw, with a matching message when given. */
  toHaveFailed(message?: TextMatcher): R;
}
