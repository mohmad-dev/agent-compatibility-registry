# Agent Compatibility Registry (ACR)

A community registry of AI-agent extensions — MCP servers and agent skills first — with **reproducible compatibility evidence**, not just links.

Directories tell you that a server exists. ACR aims to tell you whether it actually worked, in which environment, at which version, how it was tested, and where the evidence is.

> **Status: early MVP.** The data model, validator, CLI, and tests are in place. The registry currently contains a small number of seed entries, including honest `untested` results. A web UI and a public API are planned, but not built yet.

## Why this exists

Agent tooling moves fast, and "it works" usually means "it worked once, somewhere, for someone." Compatibility depends on the exact extension version, the client or host environment, and how the test was run. ACR records those details in plain JSON files in Git, so every claim can be reviewed, reproduced, or challenged in a pull request.

Core principles:

- **Evidence over claims.** A `pass` result must link to evidence: a CI run, a log, or a public report.
- **`untested` is a valid, honest status.** No evidence means no compatibility claim.
- **Exact versions only.** Extension versions are exact semantic versions, never ranges like `^1.2.3`.
- **Data, not code.** Registry entries are metadata. The validator never executes extension code.
- **One small change per PR.** One extension or one result per pull request keeps review fast.

## Quick start

Requirements: Node.js 20 or newer. There are no runtime dependencies and nothing to install.

```bash
npm test
node bin/acr.mjs validate registry
node bin/acr.mjs matrix registry
```

- `validate` checks every extension and result file against the rules in `src/validate.mjs`, including that each result refers to a known extension.
- `matrix` prints a Markdown compatibility matrix using the latest result for each extension and environment. Extensions with no result in an environment are shown as `untested`.

## Repository layout

```text
registry/extensions/   One JSON file per extension
registry/results/      One JSON file per compatibility test result
schema/                JSON Schemas for extension and result files
src/validate.mjs       Zero-dependency validator and matrix builder
bin/acr.mjs            Command-line interface (validate, matrix)
test/                  Tests (Node's built-in test runner)
docs/data-model.md     Field-by-field explanation of the data model
```

## Add an extension

1. Copy an existing file in `registry/extensions/` to a new file named after the extension, for example `registry/extensions/acme-docs-mcp.json` for the id `acme/docs-mcp`.
2. Fill in the metadata. See `schema/extension.schema.json` and `docs/data-model.md`.
3. Run `node bin/acr.mjs validate registry`.
4. Open a pull request with that one extension.

Example:

```json
{
  "schemaVersion": 1,
  "id": "acme/docs-mcp",
  "type": "mcp-server",
  "name": "Docs MCP",
  "description": "Search product documentation from an AI agent",
  "version": "1.2.3",
  "repository": "https://github.com/acme/docs-mcp",
  "license": "MIT",
  "packages": [
    { "registryType": "npm", "identifier": "@acme/docs-mcp", "transport": "stdio" }
  ],
  "remotes": [],
  "capabilities": ["tools"]
}
```

The CLI requires at least one entry in `packages[]` or `remotes[]` for MCP servers only. Include both arrays (empty if unused) for schema validation; see the [data model](docs/data-model.md) for differences between schema and CLI requirements. Supported types are `mcp-server`, `agent-skill`, `hook`, and `integration`.

## Add a compatibility result

Add one JSON file in `registry/results/`. See `schema/result.schema.json` and `docs/data-model.md`.

| Status     | Meaning                                                        |
|------------|----------------------------------------------------------------|
| `pass`     | Tested and worked. Requires at least one evidence URL.         |
| `partial`  | Tested; some capabilities worked and some did not.             |
| `fail`     | Tested and did not work in this environment.                   |
| `untested` | Not tested yet. This makes no compatibility claim.             |

Example:

```json
{
  "schemaVersion": 1,
  "extensionId": "acme/docs-mcp",
  "extensionVersion": "1.2.3",
  "environment": { "id": "claude-code", "version": "2.0" },
  "status": "pass",
  "testedAt": "2026-12-26",
  "method": "MCP Inspector CLI: initialize, then tools/list",
  "evidence": ["https://github.com/acme/docs-mcp/actions/runs/1"]
}
```

`fail`, `partial`, and `untested` reports are valuable too — they save the next person from guessing. Please never include secrets, tokens, or private URLs in metadata, notes, or evidence links.

## Contributing

Contributions from anywhere are welcome: add an extension you use, test one in your environment, improve the docs, or translate them. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, and run `npm test` and `node bin/acr.mjs validate registry` before opening a pull request.

## Security

Never run an untrusted community extension with production secrets or unrestricted privileges. See [SECURITY.md](SECURITY.md) for how to report a vulnerability.

## License

[MIT](LICENSE)
