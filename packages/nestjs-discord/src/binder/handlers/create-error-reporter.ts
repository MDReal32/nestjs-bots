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
import { Logger } from "@nestjs/common";

import type { DiscordBotOptions } from "../../types";

/**
 * Creates how a bot reports a failed handler: through `onError` when the bot has one,
 * otherwise through the NestJS `Logger`, so handler errors are never silent.
 *
 * @param options - The bot options.
 * @returns A function reporting one failure.
 */
export const createErrorReporter = (options: DiscordBotOptions) => {
  const logger = new Logger(`DiscordBot:${options.name}`);

  return (where: string, error: unknown) => {
    const normalized = error instanceof Error ? error : new Error(String(error));

    if (options.onError) {
      options.onError(normalized);
      return;
    }

    logger.error(`${where} failed: ${normalized.message}`, normalized.stack);
  };
};
