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
import { isObservable, lastValueFrom } from "rxjs";

/**
 * Waits for a handler's result: the last value of an `Observable`, a `Promise`, or nothing.
 *
 * @param result - What the handler returned.
 * @returns The settled value.
 */
export const settleHandlerResult = async (result: unknown) => {
  if (isObservable(result)) {
    return lastValueFrom(result);
  }

  return result;
};
