import { expect } from "bun:test";
import "reflect-metadata";

import { registerDiscordMatchers } from "../build/matchers.js";

registerDiscordMatchers(expect);
