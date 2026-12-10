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
  type APIEmbed,
  type ApplicationCommandOptionChoiceData,
  InteractionResponseType,
  MessageFlags,
  type RESTPostAPIInteractionCallbackJSONBody
} from "discord.js";

import { DiscordBotTester } from "../tester";
import type { MatcherFunction, MatcherResult, OutgoingMessage, TextMatcher } from "../types";

const asTester = (received: unknown) => {
  if (!(received instanceof DiscordBotTester)) {
    throw new Error("Expected a DiscordBotTester");
  }

  return received;
};

const textMatches = (actual: unknown, expected: TextMatcher | undefined) => {
  if (expected === undefined) {
    return true;
  }

  if (typeof actual !== "string") {
    return false;
  }

  return typeof expected === "string" ? actual === expected : expected.test(actual);
};

const result = (pass: boolean, message: string): MatcherResult => ({
  pass,
  message: () => (pass ? `Expected the bot not to have: ${message}` : `Expected the bot to have: ${message}`)
});

const describe = (expected: TextMatcher | undefined) => (expected === undefined ? "" : ` ${String(expected)}`);

const callbacksOfType = (tester: DiscordBotTester, ...types: InteractionResponseType[]) =>
  tester.interactionResponses.filter(callback => types.includes(callback.type));

const callbackData = (callback: RESTPostAPIInteractionCallbackJSONBody) =>
  ("data" in callback ? callback.data : undefined) as Record<string, unknown> | undefined;

const sent = (tester: DiscordBotTester, via: OutgoingMessage["via"], content?: TextMatcher) =>
  tester.outgoing.some(message => message.via === via && textMatches(message.body.content, content));

const containsPartial = (actual: unknown, expected: unknown): boolean => {
  if (typeof expected !== "object" || expected === null) {
    return actual === expected;
  }

  if (typeof actual !== "object" || actual === null) {
    return false;
  }

  return Object.entries(expected).every(([key, value]) => containsPartial(Reflect.get(actual, key), value));
};

/**
 * The Discord matchers, registered on `expect` by `registerDiscordMatchers`.
 */
export const discordMatchers: Record<string, MatcherFunction> = {
  toHaveReplied(received, content) {
    const tester = asTester(received);
    const expected = content as TextMatcher | undefined;
    const interactionReply = callbacksOfType(tester, InteractionResponseType.ChannelMessageWithSource).some(callback =>
      textMatches(callbackData(callback)?.content, expected)
    );
    const messageReply = tester.outgoing.some(
      message =>
        message.via === "channelMessage" &&
        message.body.message_reference !== undefined &&
        textMatches(message.body.content, expected)
    );

    return result(interactionReply || messageReply, `replied${describe(expected)}`);
  },

  toHaveRepliedEphemerally(received, content) {
    const expected = content as TextMatcher | undefined;
    const pass = callbacksOfType(asTester(received), InteractionResponseType.ChannelMessageWithSource).some(
      callback => {
        const data = callbackData(callback);
        return (Number(data?.flags ?? 0) & MessageFlags.Ephemeral) !== 0 && textMatches(data?.content, expected);
      }
    );

    return result(pass, `replied ephemerally${describe(expected)}`);
  },

  toHaveDeferred(received) {
    const pass =
      callbacksOfType(
        asTester(received),
        InteractionResponseType.DeferredChannelMessageWithSource,
        InteractionResponseType.DeferredMessageUpdate
      ).length > 0;

    return result(pass, "deferred the interaction");
  },

  toHaveEditedReply(received, content) {
    const expected = content as TextMatcher | undefined;
    return result(sent(asTester(received), "editReply", expected), `edited the reply${describe(expected)}`);
  },

  toHaveFollowedUp(received, content) {
    const expected = content as TextMatcher | undefined;
    return result(sent(asTester(received), "followUp", expected), `followed up${describe(expected)}`);
  },

  toHaveUpdatedMessage(received, content) {
    const expected = content as TextMatcher | undefined;
    const pass = callbacksOfType(asTester(received), InteractionResponseType.UpdateMessage).some(callback =>
      textMatches(callbackData(callback)?.content, expected)
    );

    return result(pass, `updated the message${describe(expected)}`);
  },

  toHaveShownModal(received, customId) {
    const pass = callbacksOfType(asTester(received), InteractionResponseType.Modal).some(
      callback => customId === undefined || callbackData(callback)?.custom_id === customId
    );

    return result(pass, `shown modal${customId === undefined ? "" : ` "${String(customId)}"`}`);
  },

  toHaveRespondedWithChoices(received, choices) {
    const expected = choices as readonly ApplicationCommandOptionChoiceData[] | undefined;
    const pass = callbacksOfType(asTester(received), InteractionResponseType.ApplicationCommandAutocompleteResult).some(
      callback => {
        const actual = (callbackData(callback)?.choices ?? []) as ApplicationCommandOptionChoiceData[];
        return (
          expected === undefined ||
          (actual.length === expected.length &&
            expected.every(
              (choice, index) => actual[index]?.name === choice.name && actual[index]?.value === choice.value
            ))
        );
      }
    );

    return result(pass, `responded with choices${expected === undefined ? "" : ` ${JSON.stringify(expected)}`}`);
  },

  toHaveSentMessage(received, content) {
    const expected = content as TextMatcher | undefined;
    return result(sent(asTester(received), "channelMessage", expected), `sent a channel message${describe(expected)}`);
  },

  toHaveSentMessageTo(received, channelId, content) {
    const expected = content as TextMatcher | undefined;
    const pass = asTester(received).outgoing.some(
      message =>
        message.via === "channelMessage" &&
        message.channelId === channelId &&
        textMatches(message.body.content, expected)
    );

    return result(pass, `sent a message to ${String(channelId)}${describe(expected)}`);
  },

  toHaveSentEmbed(received, embed) {
    const expected = embed as Partial<APIEmbed>;
    const pass = asTester(received).outgoing.some(message =>
      (message.body.embeds ?? []).some(actual => containsPartial(actual, expected))
    );

    return result(pass, `sent an embed matching ${JSON.stringify(expected)}`);
  },

  toHaveRegisteredCommands(received, names, guildId) {
    const expected = [...(names as readonly string[])].sort();
    const actual = (asTester(received).rest.registeredCommands(guildId as string | undefined) ?? [])
      .map(command => command.name)
      .sort();
    const pass = actual.length === expected.length && actual.every((name, index) => name === expected[index]);

    return result(pass, `registered ${JSON.stringify(expected)}, registered ${JSON.stringify(actual)}`);
  },

  toHaveCalledRest(received, method, route) {
    const pass = asTester(received).rest.callsFor(String(method), route as string | RegExp).length > 0;
    return result(pass, `called ${String(method)} ${String(route)}`);
  },

  toHaveFailed(received, message) {
    const expected = message as TextMatcher | undefined;
    const pass = asTester(received).errors.some(error => textMatches(error.message, expected));
    return result(pass, `a handler fail${describe(expected)}`);
  }
};
