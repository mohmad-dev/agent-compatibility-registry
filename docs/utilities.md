# Registry utilities

Small dependency-free helpers in `src/`, each covered by a matching test in `test/`:

- `semver.mjs` — parse, validate, and compare exact semantic versions.
- `status.mjs` — the four compatibility statuses, their rank, and labels.
- `environment-key.mjs` — normalize environment ids into stable keys.
- `latest-result.mjs` — pick the newest result and group by extension.
- `evidence.mjs` — keep only HTTPS evidence URLs; `pass` requires evidence.
- `extension-id.mjs` — parse `owner/name` ids and derive file names.
- `age.mjs` — report age in days and staleness checks.
- `summary.mjs` — count results by status and compute the pass rate.
- `matrix-cell.mjs` — format compatibility-matrix cells safely.

Run `npm test` before changing any of them.
