import "reflect-metadata";
import { expect } from "vitest";

import { registerDiscordMatchers } from "../build/matchers.js";

registerDiscordMatchers(expect);
