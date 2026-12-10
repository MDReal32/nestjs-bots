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
 * Tests a `customId` or message text against an exact string or a pattern.
 *
 * @param trigger - The string to equal, or the pattern to match.
 * @param text - The tested text.
 * @returns Whether it matches.
 */
export const matchesTrigger = (trigger: string | RegExp, text: string) => {
  if (typeof trigger === "string") {
    return trigger === text;
  }

  trigger.lastIndex = 0;
  return trigger.test(text);
};
