# Data model

This registry is global and vendor-neutral. It tracks whether an agent **extension** works in an agent **environment**, at exact versions, with evidence. All entries use `schemaVersion: 1`.

## Extensions — `registry/extensions/*.json`

| Field | Notes |
| --- | --- |
| `id` | `publisher/name`, e.g. `modelcontextprotocol/filesystem` |
| `name`, `description` | Display name and one-line description |
| `type` | `mcp-server`, `agent-skill`, `hook`, or `integration` |
| `version` | Exact semver — no ranges, no `latest` |
| `repository`, `license` | Official repo (https) and SPDX license |
| `packages` | `registryType`, `identifier`, `transport` (e.g. `stdio`) |
| `remotes` | https `url`, `transport` |
| `capabilities` | e.g. `["tools"]` |

At least one package or remote is required. Schema: `schema/extension.schema.json`.

## Results — `registry/results/*.json`

One file per result: `extensionId`, exact `extensionVersion`, `environment` (`id` + `version`), `status`, `testedAt`, `method`, `evidence`.

Environments: `claude-code`, `codex`, `cursor`, `gemini-cli`, `copilot`.

Statuses: `pass`, `partial`, `fail`, `untested`. Any status other than `untested` requires `environment.version`, `method`, and https `evidence` links. Use `untested` rather than guessing. Schema: `schema/result.schema.json`.

## Commands

```sh
npm run validate
npm run matrix   # latest result per extension/environment; ? = untested
npm test
```
