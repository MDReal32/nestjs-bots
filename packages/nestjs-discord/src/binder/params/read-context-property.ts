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
 * Reads a property of a handler context that may not have it, e.g. `guild` of an event argument.
 *
 * @param subject - The handler context.
 * @param key - The property name.
 * @returns The property value, or `undefined` when the context is not an object or lacks it.
 */
export const readContextProperty = (subject: unknown, key: string): unknown => {
  if (typeof subject !== "object" || subject === null || !(key in subject)) {
    return undefined;
  }

  return Reflect.get(subject, key);
};
