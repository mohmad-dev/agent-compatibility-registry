# Supported environments

A compatibility result is only meaningful with the environment it was
measured in. Record these fields for every result:

- `agent`: the coding agent or host (for example Claude Code, Codex,
  Cursor, Copilot, Gemini CLI, OpenCode, Windsurf, Zed).
- `agentVersion`: the exact version tested, not a range.
- `os`: operating system and version.
- `runtime`: Node.js version used to run the extension or test.
- `method`: how it was verified (`manual`, `automated`, or `ci`).
- `testedAt`: ISO date (`YYYY-MM-DD`) of the test.

## Rules

1. One result per environment. Do not copy a passing result from one
   agent to another without testing it there.
2. Re-test after a major agent or extension release and update
   `testedAt`; stale results are flagged by the validator.
3. If an environment cannot load the extension at all, record the
   failure with evidence instead of omitting the environment.
4. Keep evidence links public and durable (CI run, issue, or release
   notes), never a private dashboard.

## Adding a new environment

Open an issue naming the environment and how extensions are installed
there, then add results for existing registry entries before adding
new extensions that only work in that environment.
