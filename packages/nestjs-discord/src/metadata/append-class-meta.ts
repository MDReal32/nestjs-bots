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
 * Appends one binding to a class's metadata list, as every method decorator does.
 *
 * @typeParam TMeta - The binding type.
 * @param key - The metadata key.
 * @param ctor - The provider class.
 * @param meta - The binding to append.
 */
export const appendClassMeta = <TMeta>(key: symbol, ctor: object, meta: TMeta) => {
  const list = (Reflect.getMetadata(key, ctor) as TMeta[] | undefined) ?? [];
  Reflect.defineMetadata(key, [...list, meta], ctor);
};
