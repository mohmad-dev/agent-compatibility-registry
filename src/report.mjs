// Human-readable Markdown report over a registry snapshot.
// One page a maintainer can paste into a release note or a PR: counts,
// coverage, latest statuses, and the gaps that need a tester. Statuses
// come from the latest result per pair; nothing is upgraded or hidden.

import { coverage, coverageGaps, latestByPair } from './coverage.mjs';

const escapeCell = (v) => String(v ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');

/** Count latest results by status; all four statuses always present. */
export function statusCounts(results) {
  const counts = { pass: 0, partial: 0, fail: 0, untested: 0 };
  for (const r of latestByPair(results).values()) {
    if (r.status in counts) counts[r.status] += 1;
  }
  return counts;
}

/**
 * Build the Markdown report. `options.title` and `options.maxGaps`
 * (default 20, so a huge registry cannot produce an endless page;
 * the remainder is summarised in one line) are the only knobs.
 */
export function buildReport(extensions, results, options = {}) {
  const title = options.title ?? 'Agent Compatibility Registry report';
  const maxGaps = options.maxGaps ?? 20;
  const cov = coverage(extensions, results);
  const counts = statusCounts(results);
  const gaps = coverageGaps(extensions, results);
  const lines = [
    `# ${title}`,
    '',
    `- Extensions: ${cov.extensions}`,
    `- Environments: ${cov.environments.join(', ') || 'none yet'}`,
    `- Coverage: ${cov.testedPairs}/${cov.totalPairs} extension x environment pairs tested (${cov.percent}%)`,
    `- Latest statuses: pass ${counts.pass}, partial ${counts.partial}, fail ${counts.fail}, untested ${counts.untested}`,
    '',
    '## Coverage by environment',
    '',
  ];
  if (cov.environments.length === 0) {
    lines.push('No results recorded yet, so there is nothing to cover.');
  } else {
    lines.push('| Environment | Tested | Total | Coverage |', '|---|---|---|---|');
    for (const env of cov.environments) {
      const p = cov.perEnvironment[env];
      lines.push(`| ${escapeCell(env)} | ${p.tested} | ${p.total} | ${p.percent}% |`);
    }
  }
  lines.push('', '## Gaps needing a tester', '');
  if (gaps.length === 0) {
    lines.push(cov.environments.length ? 'No gaps: every pair has a tested result.' : 'No environments yet.');
  } else {
    for (const gap of gaps.slice(0, maxGaps)) {
      lines.push(`- \`${escapeCell(gap.extensionId)}\` in \`${escapeCell(gap.environment)}\` (${gap.status})`);
    }
    if (gaps.length > maxGaps) lines.push(`- ... and ${gaps.length - maxGaps} more gap(s)`);
  }
  return lines.join('\n') + '\n';
}
