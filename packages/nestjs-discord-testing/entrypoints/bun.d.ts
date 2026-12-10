import type { DiscordMatcherAssertions } from "../build/nestjs-discord-testing.js";

declare module "bun:test" {
  interface Matchers<T = unknown> extends DiscordMatcherAssertions<T> {}
  interface AsymmetricMatchers extends DiscordMatcherAssertions<unknown> {}
}
