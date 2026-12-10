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
import type { DiscoveryService } from "@nestjs/core";

/** A provider instance found by Nest's `DiscoveryService`. */
export type DiscoveredProvider = ReturnType<DiscoveryService["getProviders"]>[number];

/**
 * Lists the providers a binder can scan for handler metadata: those with a created
 * instance and a class (`metatype`).
 *
 * @param discovery - Nest's `DiscoveryService`.
 * @returns The providers to scan.
 */
export const getDecoratedProviders = (discovery: DiscoveryService) =>
  discovery
    .getProviders()
    .filter(wrapper => !!wrapper.instance && !!wrapper.metatype && typeof wrapper.metatype === "function");
