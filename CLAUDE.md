# Repository

Follow [`RULES.md`](RULES.md): it governs implementation structure, code style and module boundaries. [`README.md`](README.md) describes project behavior and usage.

- Preserve public APIs and documented behavior unless the task explicitly asks for a breaking change.
- Never commit secrets, bot tokens, chat IDs, private keys or local credentials. Keep environment-specific values in environment variables or ignored local files.
- Keep platform (Telegram, Discord), configuration and external API boundaries explicit.
- Prefer explicit generics on collection transforms when they clarify the output shape, e.g. `items.flatMap<ResultType>(...)`.
- Do not weaken types with `any` unless there is no practical local alternative.
- After a code change, run the narrowest relevant test, lint or typecheck. If it cannot run, say why and give the exact command to run later.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->
