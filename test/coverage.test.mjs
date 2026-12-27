import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coverage, coverageGaps, untestedExtensions, latestByPair, knownEnvironments } from '../src/coverage.mjs';

const exts = [
  { id: 'acme/docs', type: 'mcp-server', version: '1.0.0' },
  { id: 'acme/db', type: 'mcp-server', version: '2.0.0' },
];
const res = (extensionId, env, status, testedAt = '2026-12-20') => ({
  extensionId, extensionVersion: '1.0.0', environment: { id: env, version: '1' }, status, testedAt, evidence: ['https://example.com/log'],
});
const results = [
  res('acme/docs', 'claude-code', 'pass'),
  res('acme/docs', 'codex', 'untested'),
  res('acme/db', 'claude-code', 'fail', '2026-12-01'),
  res('acme/db', 'claude-code', 'pass', '2026-12-25'),
];

test('knownEnvironments is sorted and de-duplicated', () => {
  assert.deepEqual(knownEnvironments(results), ['claude-code', 'codex']);
  assert.deepEqual(knownEnvironments([]), []);
});

test('latestByPair keeps the newest result per pair', () => {
  const latest = latestByPair(results);
  assert.equal(latest.get('acme/db\0claude-code').status, 'pass');
  assert.equal(latest.size, 3);
});

test('latestByPair same-day conflict keeps the conservative status', () => {
  const latest = latestByPair([res('a/b', 'codex', 'pass'), res('a/b', 'codex', 'fail')]);
  assert.equal(latest.get('a/b\0codex').status, 'fail');
});

test('coverage counts tested pairs overall and per environment', () => {
  const cov = coverage(exts, results);
  assert.equal(cov.testedPairs, 2);
  assert.equal(cov.totalPairs, 4);
  assert.equal(cov.percent, 50);
  assert.deepEqual(cov.perEnvironment['claude-code'], { tested: 2, total: 2, percent: 100 });
  assert.deepEqual(cov.perEnvironment.codex, { tested: 0, total: 2, percent: 0 });
});

test('coverage of empty inputs is zero, never NaN', () => {
  assert.equal(coverage([], []).percent, 0);
  assert.equal(coverage(exts, []).totalPairs, 0);
});

test('coverageGaps lists missing and untested pairs, sorted', () => {
  assert.deepEqual(coverageGaps(exts, results), [
    { extensionId: 'acme/db', environment: 'codex', status: 'untested' },
    { extensionId: 'acme/docs', environment: 'codex', status: 'untested' },
  ]);
});

test('untestedExtensions finds extensions with no tested result anywhere', () => {
  assert.deepEqual(untestedExtensions(exts, [res('acme/docs', 'codex', 'pass')]), ['acme/db']);
  assert.deepEqual(untestedExtensions(exts, results), []);
});
