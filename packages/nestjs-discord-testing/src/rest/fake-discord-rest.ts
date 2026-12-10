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
import type {
  APIApplicationCommand,
  APIUser,
  RESTOptions,
  RESTPutAPIApplicationCommandsJSONBody,
  RESTPutAPIApplicationCommandsResult,
  Snowflake
} from "discord.js";

import { nextSnowflake } from "../payloads";
import type { DiscordRestCall, DiscordRestResponder } from "../types";
import { jsonResponse } from "./json-response";
import { messageFromBody } from "./message-from-body";
import { parseRequestBody } from "./parse-request-body";

const API_PREFIX = /^\/api\/v\d+/;
const GLOBAL_SCOPE = "global";

/**
 * `FakeDiscordRest`
 *
 * An in-memory Discord REST API for one test bot, plugged into discord.js through the
 * `makeRequest` REST option. It records every call and answers the routes bots commonly use:
 * command registration, interaction responses, follow-ups, reply edits and channel messages.
 *
 * Any other route answers `404` until a test adds a responder with `respond()`, so a test
 * never runs on data it did not define.
 */
export class FakeDiscordRest {
  /** Every call, in order. */
  readonly calls: DiscordRestCall[] = [];

  private readonly responders: DiscordRestResponder[] = [];
  private readonly commands = new Map<string, RESTPutAPIApplicationCommandsResult>();

  constructor(
    private readonly botUser: APIUser,
    private readonly applicationId: Snowflake
  ) {}

  /** The `makeRequest` function given to the client's REST options. */
  readonly makeRequest: RESTOptions["makeRequest"] = async (url, init) => {
    const parsed = new URL(url);
    const call: DiscordRestCall = {
      method: (init.method ?? "GET").toUpperCase() as DiscordRestCall["method"],
      route: decodeURIComponent(parsed.pathname).replace(API_PREFIX, ""),
      query: parsed.searchParams,
      body: await parseRequestBody(init.body)
    };

    this.calls.push(call);

    for (const responder of this.responders) {
      const answer = responder(call);

      if (answer !== undefined) {
        return jsonResponse(answer);
      }
    }

    return this.answer(call);
  };

  /**
   * Adds a responder, checked before the built-in routes, most recent first.
   *
   * @param responder - Returns the JSON body to answer with, or `undefined` to pass.
   */
  respond(responder: DiscordRestResponder) {
    this.responders.unshift(responder);
  }

  /**
   * Lists the calls to a route.
   *
   * @param method - The HTTP method.
   * @param route - The exact route, or a pattern.
   * @returns The matching calls.
   */
  callsFor(method: string, route: string | RegExp) {
    return this.calls.filter(
      call =>
        call.method === method.toUpperCase() &&
        (typeof route === "string" ? call.route === route : route.test(call.route))
    );
  }

  /**
   * The commands last registered globally, or in a guild.
   *
   * @param guildId - The guild; omit for global commands.
   * @returns The registered commands, or `undefined` when none were registered there.
   */
  registeredCommands(guildId?: Snowflake) {
    return this.commands.get(guildId ?? GLOBAL_SCOPE);
  }

  /** Every registered command, global and per guild. */
  allRegisteredCommands() {
    return [...this.commands.values()].flat();
  }

  /** Forgets the recorded calls. Registered commands and responders stay. */
  clearCalls() {
    this.calls.length = 0;
  }

  private answer(call: DiscordRestCall) {
    const segments = call.route.split("/").filter(Boolean);
    const [root, first, second, third, fourth] = segments;

    if (root === "applications" && first === this.applicationId) {
      const scope = second === "guilds" && third ? third : GLOBAL_SCOPE;
      const isCommandsRoute = scope === GLOBAL_SCOPE ? second === "commands" : fourth === "commands";

      if (isCommandsRoute && call.method === "PUT") {
        return jsonResponse(this.storeCommands(scope, call.body as RESTPutAPIApplicationCommandsJSONBody));
      }

      if (isCommandsRoute && call.method === "GET") {
        return jsonResponse(this.commands.get(scope) ?? []);
      }
    }

    if (root === "interactions" && third === "callback" && call.method === "POST") {
      return jsonResponse(undefined);
    }

    if (root === "webhooks" && first === this.applicationId && call.method !== "DELETE") {
      return jsonResponse(messageFromBody(call.body, this.botUser, nextSnowflake()));
    }

    if (root === "channels" && first && second === "messages" && (call.method === "POST" || call.method === "PATCH")) {
      return jsonResponse(messageFromBody(call.body, this.botUser, first));
    }

    if (call.method === "DELETE" || (root === "channels" && second === "typing")) {
      return jsonResponse(undefined);
    }

    return jsonResponse(
      {
        message: `nestjs-discord-testing: no response for ${call.method} ${call.route}; add one with tester.rest.respond()`,
        code: 0
      },
      404
    );
  }

  private storeCommands(scope: string, body: RESTPutAPIApplicationCommandsJSONBody) {
    const stored = body.map<APIApplicationCommand>(
      command =>
        ({
          ...command,
          id: nextSnowflake(),
          application_id: this.applicationId,
          guild_id: scope === GLOBAL_SCOPE ? undefined : scope,
          version: nextSnowflake(),
          default_member_permissions: command.default_member_permissions ?? null,
          description: "description" in command ? (command.description ?? "") : "",
          type: command.type ?? 1
        }) as APIApplicationCommand
    );

    this.commands.set(scope, stored);
    return stored;
  }
}
