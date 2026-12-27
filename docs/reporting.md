# Reporting, coverage, and diffs

Five small dependency-free modules in `src/` turn the raw registry JSON
into answers a maintainer or contributor actually asks for. Each has a
matching test file in `test/`; run `npm test` before changing them.

- `csv.mjs` — RFC 4180 CSV export: `matrixToCsv(matrix)` for the
  compatibility matrix and `resultsToCsv(results)` for flat results,
  newest first, with evidence counts.
- `coverage.mjs` — where evidence is missing: `coverage()` (tested
  pairs overall and per environment), `coverageGaps()` (the concrete
  extension x environment pairs still untested — the contributor
  to-do list), and `untestedExtensions()`. Same-day conflicting
  results keep the conservative status, matching the matrix rule.
- `filter.mjs` — pure filters: `filterExtensions()` by type, license,
  capability, or free-text query; `filterResults()` by status,
  environment, extension, inclusive `testedAt` range, or evidence
  presence. An absent criterion matches everything.
- `diff.mjs` — compare two registry snapshots: `diffRegistry(before,
  after)` reports added/removed extensions, version changes, and
  latest-status changes per pair, so a reviewer can see what a PR
  actually changed without eyeballing JSON.
- `report.mjs` — `buildReport(extensions, results)` renders one
  Markdown page (counts, coverage, per-environment table, capped gap
  list) suitable for a release note or PR description.

None of these modules execute extension code, fetch URLs, or upgrade a
status: a pair with no tested result is always reported as `untested`.
