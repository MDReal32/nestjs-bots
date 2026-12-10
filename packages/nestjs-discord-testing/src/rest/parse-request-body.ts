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

/**
 * Reads the JSON a REST request carries: the body itself, or the `payload_json` part of an upload.
 *
 * @param body - The request body as `@discordjs/rest` passes it.
 * @returns The parsed JSON, or `undefined` without a body.
 */
export const parseRequestBody = async (body: unknown): Promise<unknown> => {
  if (body === undefined || body === null) {
    return undefined;
  }

  if (typeof body === "string") {
    return body.length > 0 ? JSON.parse(body) : undefined;
  }

  if (body instanceof FormData) {
    const payload = body.get("payload_json");
    return typeof payload === "string" ? JSON.parse(payload) : undefined;
  }

  return undefined;
};
