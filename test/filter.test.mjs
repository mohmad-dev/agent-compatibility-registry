import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterExtensions, filterResults, distinctValues } from '../src/filter.mjs';

const exts = [
  { id: 'acme/docs', name: 'Docs', description: 'Search documentation', type: 'mcp-server', license: 'MIT', capabilities: ['tools'] },
  { id: 'acme/db', name: 'DB', description: 'Query databases', type: 'mcp-server', license: 'Apache-2.0', capabilities: ['resources'] },
  { id: 'acme/skill', name: 'Skill', description: 'Docs helper skill', type: 'agent-skill', license: 'MIT', capabilities: [] },
];
const res = (extensionId, env, status, testedAt, evidence = ['https://example.com/log']) => ({
  extensionId, environment: { id: env, version: '1' }, status, testedAt, evidence,
});
const results = [
  res('acme/docs', 'claude-code', 'pass', '2026-12-20'),
  res('acme/db', 'claude-code', 'fail', '2026-12-10'),
  res('acme/docs', 'codex', 'partial', '2026-12-25', []),
];

test('filterExtensions by type and license (case-insensitive license)', () => {
  assert.deepEqual(filterExtensions(exts, { type: 'agent-skill' }).map((e) => e.id), ['acme/skill']);
  assert.deepEqual(filterExtensions(exts, { license: 'mit' }).map((e) => e.id), ['acme/docs', 'acme/skill']);
});

test('filterExtensions by capability and free-text AND query', () => {
  assert.deepEqual(filterExtensions(exts, { capability: 'resources' }).map((e) => e.id), ['acme/db']);
  assert.deepEqual(filterExtensions(exts, { query: 'docs' }).map((e) => e.id), ['acme/docs', 'acme/skill']);
  assert.deepEqual(filterExtensions(exts, { query: 'acme databases' }).map((e) => e.id), ['acme/db']);
  assert.deepEqual(filterExtensions(exts, { query: 'nope' }), []);
});

test('filterExtensions with no criteria returns all, sorted by id', () => {
  assert.deepEqual(filterExtensions(exts).map((e) => e.id), ['acme/db', 'acme/docs', 'acme/skill']);
  assert.deepEqual(filterExtensions(null), []);
});

test('filterResults by status (string or array) and environment', () => {
  assert.equal(filterResults(results, { status: 'pass' }).length, 1);
  assert.equal(filterResults(results, { status: ['pass', 'fail'] }).length, 2);
  assert.equal(filterResults(results, { environment: 'codex' }).length, 1);
  assert.equal(filterResults(results, { extensionId: 'acme/docs' }).length, 2);
});

test('filterResults date range is inclusive, newest first', () => {
  const out = filterResults(results, { from: '2026-12-10', to: '2026-12-20' });
  assert.deepEqual(out.map((r) => r.testedAt), ['2026-12-20', '2026-12-10']);
  assert.deepEqual(filterResults(results).map((r) => r.testedAt), ['2026-12-25', '2026-12-20', '2026-12-10']);
});

test('filterResults withEvidence drops evidence-free results', () => {
  assert.equal(filterResults(results, { withEvidence: true }).length, 2);
});

test('distinctValues returns sorted unique non-empty values', () => {
  assert.deepEqual(distinctValues(exts, 'license'), ['Apache-2.0', 'MIT']);
  assert.deepEqual(distinctValues(exts, 'missing'), []);
});
