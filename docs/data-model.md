# Data model

This registry is global and vendor-neutral. It tracks whether an agent **extension** works in an agent **environment**, at exact versions, with evidence. All entries use `schemaVersion: 1`.

Use the linked JSON Schemas to prepare entries, then run the CLI validator. The schema and CLI rules are not identical: the schema describes required keys and field types, while the CLI checks additional constraints and relationships between files. The tables distinguish them where they differ.

## Extensions — `registry/extensions/*.json`

One file describes an extension version. See [extension.schema.json](../schema/extension.schema.json).

| Field | Required by schema? | Notes and CLI rules |
| --- | --- | --- |
| `schemaVersion` | Yes | Integer `1`, the format version (not the extension version). |
| `id` | Yes | Unique lowercase `namespace/name`. Both parts start with a letter or digit. The schema allows lowercase letters, digits and hyphens; the CLI also accepts dots and underscores. |
| `name` | Yes | Display name; the CLI requires it and limits it to 100 characters. |
| `description` | Yes | Short description; the CLI requires it and limits it to 200 characters. |
| `type` | Yes | `mcp-server`, `agent-skill`, `hook`, or `integration`. |
| `version` | Yes | Exact semver, e.g. `1.2.3` or `1.2.3-beta.1`; not a range or `latest`. |
| `repository` | No | Official HTTPS repository URL; required by the CLI. |
| `license` | No | License identifier (e.g. `MIT` or `proprietary`); required by the CLI. |
| `packages` | Yes | Array of package objects with `registryType`, `identifier`, and `transport`. Use `[]` if none. |
| `remotes` | Yes | Array of remote objects. See the remote-field difference below; use `[]` if none. |
| `capabilities` | No | Array of nonempty capability strings, e.g. `["tools"]`; required by the CLI. |

The CLI requires at least one package or remote for `mcp-server` only. Include both arrays, even when empty, because the schema requires them. For remote objects the schema currently requires an HTTPS `url` and `transport`; the CLI checks an HTTPS `url` and `type` (`streamable-http` or `sse`) for MCP servers. Check both rules before proposing remote metadata.

Illustrative extension (not a real registry entry):

```json
{
  "schemaVersion": 1,
  "id": "example/docs-mcp",
  "name": "Example Docs MCP",
  "description": "Search example documentation",
  "type": "mcp-server",
  "version": "1.2.3",
  "repository": "https://example.com/docs-mcp",
  "license": "MIT",
  "packages": [{ "registryType": "npm", "identifier": "@example/docs-mcp", "transport": "stdio" }],
  "remotes": [],
  "capabilities": ["tools"]
}
```

Here `registryType` identifies the package registry, `identifier` names the package within it, and `transport` describes the connection method. These are metadata, not commands to install or execute.

## Results — `registry/results/*.json`

One file describes one extension/environment result. See [result.schema.json](../schema/result.schema.json).

Keep one result per extension ID, extension version, environment ID and environment
version. Update that file when retesting the same combination. The CLI reports
both filenames for a duplicate, even if the status differs.

| Field | Required by schema? | Notes and CLI rules |
| --- | --- | --- |
| `schemaVersion` | Yes | Integer `1`. |
| `extensionId` | Yes | Must match a registered extension's `id`. |
| `extensionVersion` | Yes | Exact semver matching the extension entry's `version`. |
| `environment` | Yes | Object with `id` and `version` (string or `null`). See supported IDs below. |
| `status` | Yes | `pass`, `partial`, `fail`, or `untested`. |
| `testedAt` | Yes | Date in `YYYY-MM-DD` form. Use a real, non-future date; for an untested entry the date is not evidence of a test. |
| `method` | Yes | Brief reproducible test method, or `null` for untested entries. |
| `evidence` | Yes | Array of public HTTPS evidence URLs; use `[]` when untested with no evidence. |
| `notes` | No | Context or limitations of a result; no private data. |

The schema lists `claude-code`, `codex`, `cursor`, `gemini-cli`, and `copilot`. The CLI additionally supports `mcp-inspector`; that ID is not yet listed in the schema.

| Status | Meaning |
| --- | --- |
| `pass` | Tested and worked in the stated environment. |
| `partial` | Tested; some capabilities worked and others did not. |
| `fail` | Tested but did not work in the stated environment. |
| `untested` | No compatibility claim. |

Every status except `untested` requires a nonempty environment version, method and at least one HTTPS evidence link in the CLI. For untested entries, still include the schema-required keys (using `null` and `[]` as above). Any supplied evidence URL must be HTTPS. Evidence should be a public, reproducible log, report or CI run supporting the stated outcome. Do not include secrets, tokens or private URLs or infer compatibility from a package listing.

Illustrative result for the example extension above (untested, not a compatibility claim):

```json
{
  "schemaVersion": 1,
  "extensionId": "example/docs-mcp",
  "extensionVersion": "1.2.3",
  "environment": { "id": "codex", "version": null },
  "status": "untested",
  "testedAt": "2026-12-26",
  "method": null,
  "evidence": []
}
```

## Commands

From the repository root:

```sh
npm run validate
npm run matrix   # latest result per extension/environment; ? = untested
npm test
```

The matrix summarizes recorded statuses; neither command runs an extension or verifies that a linked report establishes compatibility. See [CONTRIBUTING.md](../CONTRIBUTING.md) for submission guidance.
