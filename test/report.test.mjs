import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, statusCounts } from '../src/report.mjs';

const exts = [
  { id: 'acme/docs', type: 'mcp-server', version: '1.0.0' },
  { id: 'acme/db', type: 'mcp-server', version: '2.0.0' },
];
const res = (extensionId, env, status, testedAt = '2026-12-20') => ({
  extensionId, environment: { id: env, version: '1' }, status, testedAt, evidence: ['https://example.com/log'],
});
const results = [res('acme/docs', 'claude-code', 'pass'), res('acme/db', 'claude-code', 'fail', '2026-12-01'), res('acme/db', 'claude-code', 'partial', '2026-12-25')];

test('statusCounts counts latest per pair, all statuses present', () => {
  assert.deepEqual(statusCounts(results), { pass: 1, partial: 1, fail: 0, untested: 0 });
  assert.deepEqual(statusCounts([]), { pass: 0, partial: 0, fail: 0, untested: 0 });
});

test('buildReport summarises counts, coverage, and per-environment table', () => {
  const md = buildReport(exts, results);
  assert.match(md, /^# Agent Compatibility Registry report/);
  assert.match(md, /Extensions: 2/);
  assert.match(md, /Coverage: 2\/2 .* \(100%\)/);
  assert.match(md, /\| claude-code \| 2 \| 2 \| 100% \|/);
  assert.match(md, /No gaps/);
});

test('buildReport lists gaps and caps them with a remainder line', () => {
  const many = Array.from({ length: 5 }, (_, i) => ({ id: `acme/e${i}`, type: 'hook', version: '1.0.0' }));
  const md = buildReport(many, [res('acme/e0', 'codex', 'pass')], { maxGaps: 2 });
  assert.match(md, /`acme\/e1` in `codex` \(untested\)/);
  assert.match(md, /\.\.\. and 2 more gap\(s\)/);
});

test('buildReport handles an empty registry without NaN or crashes', () => {
  const md = buildReport([], []);
  assert.match(md, /Extensions: 0/);
  assert.match(md, /none yet/);
  assert.doesNotMatch(md, /NaN/);
});

test('buildReport honours a custom title and escapes pipes in env names', () => {
  const md = buildReport(exts, [res('acme/docs', 'weird|env', 'pass')], { title: 'Weekly' });
  assert.match(md, /^# Weekly/);
  assert.match(md, /weird\\\|env/);
});
