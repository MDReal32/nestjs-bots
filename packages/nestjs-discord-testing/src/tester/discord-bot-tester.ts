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
  type APIInteraction,
  type APIMessage,
  type APIUser,
  ApplicationCommandType,
  type Client,
  type ClientEvents,
  ComponentType,
  Events,
  InteractionType,
  Message,
  type Snowflake
} from "discord.js";

import { waitForDiscordHandlers } from "@mdreal/nestjs-discord";

import { clientInternals, ensureSourceChannel } from "../client";
import {
  buildCommandOptions,
  createInteractionBase,
  createTestMessage,
  createTestUser,
  findCommandTarget,
  type InteractionSource,
  nextSnowflake
} from "../payloads";
import type { FakeDiscordRest } from "../rest";
import type { MessageSimulation, SelectMenuSimulation, SimulatedSourceOptions, SlashCommandSimulation } from "../types";
import { collectOutgoingMessages } from "./collect-outgoing-messages";
import { interactionCallbacks } from "./interaction-callbacks";

/**
 * `DiscordBotTester`
 *
 * Drives one test bot: simulates interactions, messages and client events as Discord would
 * deliver them, waits until every handler finished, and exposes what the bot sent.
 *
 * Simulated events come from a default guild, channel and user unless a simulation names others;
 * pass `guildId: null` for a DM.
 */
export class DiscordBotTester {
  /** Errors thrown by handlers, in order. */
  readonly errors: Error[] = [];

  /** The default guild of simulated events. */
  readonly guildId: Snowflake = nextSnowflake();

  /** The default channel of simulated events. */
  readonly channelId: Snowflake = nextSnowflake();

  /** The default user of simulated events. */
  readonly user: APIUser = createTestUser({ username: "tester" });

  constructor(
    /** The bot name. */
    readonly name: string,
    /** The bot's ready client. */
    readonly client: Client<true>,
    /** The bot's fake REST API. */
    readonly rest: FakeDiscordRest,
    /** The bot user. */
    readonly botUser: APIUser
  ) {}

  /** Every message the bot sent, whichever way. */
  get outgoing() {
    return collectOutgoingMessages(this.rest.calls);
  }

  /** Every interaction response the bot sent. */
  get interactionResponses() {
    return interactionCallbacks(this.rest.calls);
  }

  /**
   * Simulates a slash command, typed by its registered definition.
   *
   * @param path - The command, then its group and subcommand, e.g. `"admin users ban"`.
   * @param simulation - Option values and source.
   */
  async slashCommand(path: string, simulation: SlashCommandSimulation = {}) {
    const target = findCommandTarget(this.rest.allRegisteredCommands(), path);
    const { options, resolved } = buildCommandOptions(target, simulation.options ?? {});

    await this.interact(simulation, base => ({
      ...base,
      type: InteractionType.ApplicationCommand,
      data: {
        id: target.command.id,
        name: target.command.name,
        type: ApplicationCommandType.ChatInput,
        options,
        resolved
      }
    }));
  }

  /**
   * Simulates an autocomplete request while the user types an option.
   *
   * @param path - The command, then its group and subcommand.
   * @param focused - The option being typed, and its current value.
   * @param simulation - Other option values and source.
   */
  async autocomplete(
    path: string,
    focused: { name: string; value: string | number },
    simulation: SlashCommandSimulation = {}
  ) {
    const target = findCommandTarget(this.rest.allRegisteredCommands(), path);
    const { options } = buildCommandOptions(target, simulation.options ?? {}, focused);

    await this.interact(simulation, base => ({
      ...base,
      type: InteractionType.ApplicationCommandAutocomplete,
      data: { id: target.command.id, name: target.command.name, type: ApplicationCommandType.ChatInput, options }
    }));
  }

  /**
   * Simulates a user context menu command on a target user.
   *
   * @param name - The command name.
   * @param target - The target user.
   * @param source - Who uses it, and where.
   */
  async userCommand(name: string, target: Partial<APIUser> = {}, source: SimulatedSourceOptions = {}) {
    const user = createTestUser(target);

    await this.interact(source, base => ({
      ...base,
      type: InteractionType.ApplicationCommand,
      data: {
        id: this.commandId(name),
        name,
        type: ApplicationCommandType.User,
        target_id: user.id,
        resolved: { users: { [user.id]: user } }
      }
    }));
  }

  /**
   * Simulates a message context menu command on a target message.
   *
   * @param name - The command name.
   * @param target - The target message.
   * @param source - Who uses it, and where.
   */
  async messageCommand(name: string, target: Partial<APIMessage> = {}, source: SimulatedSourceOptions = {}) {
    const message = createTestMessage({ channel_id: source.channelId ?? this.channelId, ...target });

    await this.interact(source, base => ({
      ...base,
      type: InteractionType.ApplicationCommand,
      data: {
        id: this.commandId(name),
        name,
        type: ApplicationCommandType.Message,
        target_id: message.id,
        resolved: { messages: { [message.id]: message } }
      }
    }));
  }

  /**
   * Simulates a button click.
   *
   * @param customId - The button's `customId`.
   * @param source - Who clicks, and where.
   */
  async button(customId: string, source: SimulatedSourceOptions = {}) {
    await this.interact(source, base => ({
      ...base,
      type: InteractionType.MessageComponent,
      message: this.componentMessage(base.channel_id),
      data: { custom_id: customId, component_type: ComponentType.Button }
    }));
  }

  /**
   * Simulates a select menu choice.
   *
   * @param customId - The select menu's `customId`.
   * @param values - The selected values (IDs for user, role, channel and mentionable selects).
   * @param simulation - The select menu type, and source.
   */
  async selectMenu(customId: string, values: readonly string[], simulation: SelectMenuSimulation = {}) {
    const componentType = simulation.componentType ?? ComponentType.StringSelect;

    await this.interact(
      simulation,
      base =>
        ({
          ...base,
          type: InteractionType.MessageComponent,
          message: this.componentMessage(base.channel_id),
          data:
            componentType === ComponentType.StringSelect
              ? { custom_id: customId, component_type: componentType, values: [...values] }
              : { custom_id: customId, component_type: componentType, values: [...values], resolved: {} }
        }) as APIInteraction
    );
  }

  /**
   * Simulates a modal submission with text inputs.
   *
   * @param customId - The modal's `customId`.
   * @param fields - Text input values by `customId`.
   * @param source - Who submits, and where.
   */
  async modal(customId: string, fields: Readonly<Record<string, string>>, source: SimulatedSourceOptions = {}) {
    await this.interact(source, base => ({
      ...base,
      type: InteractionType.ModalSubmit,
      data: {
        custom_id: customId,
        components: Object.entries(fields).map(([fieldId, value]) => ({
          type: ComponentType.ActionRow,
          components: [{ type: ComponentType.TextInput, id: 0, custom_id: fieldId, value }]
        }))
      }
    }));
  }

  /**
   * Simulates a message from a user, as `messageCreate`.
   *
   * @param content - The message text.
   * @param simulation - Other message fields, and source.
   */
  async message(content: string, simulation: MessageSimulation = {}) {
    const source = this.source(simulation);
    ensureSourceChannel(this.client, source.guildId, source.channelId, source.user);

    const raw = createTestMessage({
      channel_id: source.channelId,
      author: source.user,
      content,
      ...(source.guildId === null ? {} : { guild_id: source.guildId }),
      ...simulation.message
    });

    await this.emit(Events.MessageCreate, Reflect.construct(Message, [this.client, raw]));
  }

  /**
   * Emits a client event with the given arguments, then waits for its handlers.
   *
   * @param event - The client event.
   * @param args - Its arguments.
   */
  async emit<TEvent extends keyof ClientEvents>(event: TEvent, ...args: ClientEvents[TEvent]) {
    this.client.emit(event, ...args);
    await this.settle();
  }

  /** Waits until every running handler finished. */
  async settle() {
    await waitForDiscordHandlers(this.client);
  }

  /** Forgets recorded REST calls and errors, e.g. between test cases. Registered commands stay. */
  reset() {
    this.rest.clearCalls();
    this.errors.length = 0;
  }

  private source(options: SimulatedSourceOptions): InteractionSource {
    return {
      user: options.user ? createTestUser({ ...this.user, ...options.user }) : this.user,
      guildId: options.guildId === undefined ? this.guildId : options.guildId,
      channelId: options.channelId ?? this.channelId
    };
  }

  private async interact(
    options: SimulatedSourceOptions,
    build: (base: ReturnType<typeof createInteractionBase>) => APIInteraction
  ) {
    const source = this.source(options);
    ensureSourceChannel(this.client, source.guildId, source.channelId, source.user);
    clientInternals(this.client).handleInteraction(build(createInteractionBase(source, this.client.application.id)));
    await this.settle();
  }

  private commandId(name: string) {
    return this.rest.allRegisteredCommands().find(command => command.name === name)?.id ?? nextSnowflake();
  }

  private componentMessage(channelId: Snowflake | undefined) {
    return createTestMessage({ channel_id: channelId ?? this.channelId, author: this.botUser });
  }
}
