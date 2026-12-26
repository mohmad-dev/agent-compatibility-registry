# Data model

This registry is global and vendor-neutral. It tracks whether an agent **extension** works in an agent **host**, at exact versions, with evidence.

## Extensions — `registry/extensions/*.json`

| Field | Notes |
| --- | --- |
| `id` | `publisher/name`, e.g. `modelcontextprotocol/filesystem` |
| `type` | `mcp-server`, `agent-skill`, `hook`, or `integration` |
| `version` | Exact semver — no ranges, no `latest` |
| `packages` | Installable packages: `registryType`, `identifier`, exact `version`, `transport` |
| `remotes` | Remote endpoints: https `url`, `transport` |

At least one package or remote is required. Schema: `schema/extension.schema.json`.

## Results — `registry/results/*.json`

Each file pins `extensionId` + exact `extensionVersion` and lists per-host results.

Hosts: `claude-code`, `codex`, `cursor`, `gemini-cli`, `copilot`.

Statuses: `pass`, `partial`, `fail`, `untested`. Any status other than `untested` requires `hostVersion`, `testedAt` (`YYYY-MM-DD`), and https `evidence` links. Use `untested` rather than guessing. Schema: `schema/result.schema.json`.

## Commands

```sh
npm run validate   # validate registry/extensions + registry/results
npm run matrix     # print a Markdown matrix (✅ pass, ◐ partial, ❌ fail, ? untested)
npm test
```
