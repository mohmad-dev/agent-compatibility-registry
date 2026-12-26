# Agent Compatibility Registry (ACR)

A community registry of AI-agent extensions — MCP servers and agent skills first — with **reproducible compatibility evidence**, not just links.

Directories tell you a server exists. ACR tells you whether it actually worked, in which environment, at which version, how it was tested, and where the evidence is.

## Quick start

```bash
npm test
node bin/acr.mjs validate registry
node bin/acr.mjs matrix registry
```

## Add an extension

1. Copy an example in `registry/extensions/` to `<namespace>-<name>.json`.
2. Fill the metadata (see `schema/extension.schema.json`).
3. Run `node bin/acr.mjs validate registry`.
4. Open a PR. One extension per PR.

## Add a compatibility result

Add a file in `registry/results/` (see `schema/result.schema.json`). A `pass` needs `evidence[]` — a CI run, log, or report URL. No evidence, no pass. `untested` is an honest, welcome status.

## Status

MVP foundation: schema v1, zero-dependency validator + CLI, compatibility matrix generator, tests. Web UI and public API are planned. See `MUZ_PROJECT_STATE.md`.
