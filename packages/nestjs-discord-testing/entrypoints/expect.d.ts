import type { DiscordMatcherAssertions } from "../build/nestjs-discord-testing.js";

declare module "expect" {
  interface Matchers<R, T = unknown> extends DiscordMatcherAssertions<R> {}
  interface AsymmetricMatchers extends DiscordMatcherAssertions<void> {}
}
