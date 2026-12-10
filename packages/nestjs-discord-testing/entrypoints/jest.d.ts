import type { DiscordMatcherAssertions } from "../build/nestjs-discord-testing.js";

declare global {
  namespace jest {
    interface Matchers<R> extends DiscordMatcherAssertions<R> {}
  }
}
