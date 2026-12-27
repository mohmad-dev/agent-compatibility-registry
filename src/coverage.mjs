// Coverage analysis: where is evidence missing?
// A registry is only useful if readers can see the gaps, not just the
// passes. These helpers work on plain extension/result arrays and never
// invent a status: a pair with no tested result is reported as a gap.

const isTested = (r) => r && r.status && r.status !== 'untested';

/**
 * Latest tested-or-not result per extension x environment pair.
 * Same-day conflicts keep the conservative status (fail > partial >
 * untested > pass), matching the matrix rule in validate.mjs.
 */
const SEVERITY = { fail: 3, partial: 2, untested: 1, pass: 0 };

export function latestByPair(results) {
  const latest = new Map();
  for (const r of results ?? []) {
    if (!r?.extensionId || !r?.environment?.id) continue;
    const key = `${r.extensionId}\0${r.environment.id}`;
    const current = latest.get(key);
    if (
      !current ||
      r.testedAt > current.testedAt ||
      (r.testedAt === current.testedAt &&
        (SEVERITY[r.status] ?? 0) > (SEVERITY[current.status] ?? 0))
    ) {
      latest.set(key, r);
    }
  }
  return latest;
}

/** Environments seen in results, sorted; empty when there are none. */
export function knownEnvironments(results) {
  return [...new Set((results ?? []).map((r) => r?.environment?.id).filter(Boolean))].sort();
}

/**
 * Coverage summary overall and per environment.
 * `percent` is tested pairs / total pairs, rounded; 0 when there are
 * no extensions or no environments (never NaN).
 */
export function coverage(extensions, results) {
  const exts = extensions ?? [];
  const environments = knownEnvironments(results);
  const latest = latestByPair(results);
  const perEnvironment = {};
  let testedPairs = 0;
  for (const env of environments) {
    let tested = 0;
    for (const e of exts) {
      if (isTested(latest.get(`${e.id}\0${env}`))) tested += 1;
    }
    testedPairs += tested;
    perEnvironment[env] = {
      tested,
      total: exts.length,
      percent: exts.length ? Math.round((tested / exts.length) * 100) : 0,
    };
  }
  const totalPairs = exts.length * environments.length;
  return {
    extensions: exts.length,
    environments,
    testedPairs,
    totalPairs,
    percent: totalPairs ? Math.round((testedPairs / totalPairs) * 100) : 0,
    perEnvironment,
  };
}

/**
 * The concrete gaps: every extension x environment pair whose latest
 * result is missing or `untested`, sorted by extension then environment.
 * This is the contributor to-do list.
 */
export function coverageGaps(extensions, results) {
  const environments = knownEnvironments(results);
  const latest = latestByPair(results);
  const gaps = [];
  for (const e of [...(extensions ?? [])].sort((a, b) => a.id.localeCompare(b.id))) {
    for (const env of environments) {
      const r = latest.get(`${e.id}\0${env}`);
      if (!isTested(r)) gaps.push({ extensionId: e.id, environment: env, status: r?.status ?? 'untested' });
    }
  }
  return gaps;
}

/** Extensions with no tested result in any environment, sorted by id. */
export function untestedExtensions(extensions, results) {
  const tested = new Set(
    [...latestByPair(results).values()].filter(isTested).map((r) => r.extensionId),
  );
  return (extensions ?? []).filter((e) => !tested.has(e.id)).map((e) => e.id).sort();
}
