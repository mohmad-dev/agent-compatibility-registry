# Data model

This registry is global and vendor-neutral. Each agent has one file: `registry/<id>.json`, where `id` is lowercase kebab-case and matches the filename.

## Entry fields

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable identifier, e.g. `claude-code` |
| `name` | string | Display name |
| `vendor` | string | Company or maintainer |
| `homepage` | https URL | Official product page |
| `lastVerified` | `YYYY-MM-DD` | When evidence was last checked |
| `capabilities` | object | See below |

## Capabilities

Tracked capabilities: `mcp`, `skills`, `subagents`, `hooks`, `rulesFile`, `sandbox`, `headless`, `structuredOutput`.

Each capability has a `status`: `yes`, `partial`, `no`, or `unknown`. Any status other than `unknown` **must** include `evidence`: one or more https URLs (prefer official docs). Use `unknown` rather than guessing. Optional `notes` explain caveats.

Schemas: `schema/agent.schema.json` and `schema/compatibility.schema.json`.

## Commands

```sh
npm run validate   # validate registry/
npm run matrix     # print a Markdown compatibility matrix
npm test
```
