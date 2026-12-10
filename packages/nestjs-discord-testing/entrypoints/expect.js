import { expect } from "expect";
import "reflect-metadata";

import { registerDiscordMatchers } from "../build/matchers.js";

registerDiscordMatchers(expect);
