import type { DiscordMatcherAssertions } from "../build/nestjs-discord-testing.js";

declare module "vitest" {
  // biome-ignore lint/suspicious/noExplicitAny: must match the default of vitest's own Assertion<T = any>
  interface Assertion<T = any> extends DiscordMatcherAssertions<T> {}
  interface AsymmetricMatchersContaining extends DiscordMatcherAssertions<void> {}
}
