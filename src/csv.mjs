// CSV export for registry data (RFC 4180 quoting), zero dependencies.
// Spreadsheet tools are how many people first explore a registry, so the
// matrix and the raw results should both be exportable without a library.

/** Quote one CSV field only when it needs it (comma, quote, or newline). */
export function csvField(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

/** Render rows (arrays of values) as CSV text with a trailing newline. */
export function rowsToCsv(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return '';
  return rows.map((row) => row.map(csvField).join(',')).join('\r\n') + '\r\n';
}

/**
 * Render a buildMatrix()-shaped object ({ environments, rows }) as CSV:
 * one row per extension, one column per environment.
 */
export function matrixToCsv(matrix) {
  const environments = matrix?.environments ?? [];
  const header = ['extension', 'type', 'version', ...environments];
  const rows = (matrix?.rows ?? []).map((row) => [
    row.id,
    row.type,
    row.version,
    ...environments.map((env) => row.cells?.[env] ?? 'untested'),
  ]);
  return rowsToCsv([header, ...rows]);
}

/** Render compatibility results as flat CSV, newest first. */
export function resultsToCsv(results) {
  const header = ['extensionId', 'extensionVersion', 'environment', 'environmentVersion', 'status', 'testedAt', 'evidenceCount'];
  const rows = [...(results ?? [])]
    .sort((a, b) => String(b.testedAt).localeCompare(String(a.testedAt)))
    .map((r) => [
      r.extensionId,
      r.extensionVersion,
      r.environment?.id ?? '',
      r.environment?.version ?? '',
      r.status,
      r.testedAt,
      Array.isArray(r.evidence) ? r.evidence.length : 0,
    ]);
  return rowsToCsv([header, ...rows]);
}
