require("reflect-metadata");
const { expect } = require("expect");
const { registerDiscordMatchers } = require("../build/matchers.cjs");

registerDiscordMatchers(expect);
