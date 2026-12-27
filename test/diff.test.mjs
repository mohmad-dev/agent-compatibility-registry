import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffExtensions, diffStatuses, diffRegistry } from '../src/diff.mjs';

const ext = (id, version) => ({ id, type: 'mcp-server', version });
const res = (extensionId, env, status, testedAt = '2026-12-20') => ({
  extensionId, environment: { id: env, version: '1' }, status, testedAt,
});

test('diffExtensions reports added, removed, and version changes', () => {
  const out = diffExtensions(
    [ext('acme/docs', '1.0.0'), ext('acme/old', '0.1.0')],
    [ext('acme/docs', '1.1.0'), ext('acme/new', '2.0.0')],
  );
  assert.deepEqual(out.added, ['acme/new']);
  assert.deepEqual(out.removed, ['acme/old']);
  assert.deepEqual(out.versionChanges, [{ id: 'acme/docs', from: '1.0.0', to: '1.1.0' }]);
});

test('diffExtensions of identical lists is empty', () => {
  assert.deepEqual(diffExtensions([ext('a/b', '1.0.0')], [ext('a/b', '1.0.0')]), {
    added: [], removed: [], versionChanges: [],
  });
  assert.deepEqual(diffExtensions(null, null).added, []);
});

test('diffStatuses reports status changes per pair', () => {
  const out = diffStatuses(
    [res('acme/docs', 'claude-code', 'fail')],
    [res('acme/docs', 'claude-code', 'pass', '2026-12-26')],
  );
  assert.deepEqual(out, [{ extensionId: 'acme/docs', environment: 'claude-code', from: 'fail', to: 'pass' }]);
});

test('diffStatuses treats new pairs as from untested and removed as to untested', () => {
  assert.deepEqual(diffStatuses([], [res('a/b', 'codex', 'pass')]), [
    { extensionId: 'a/b', environment: 'codex', from: 'untested', to: 'pass' },
  ]);
  assert.deepEqual(diffStatuses([res('a/b', 'codex', 'pass')], []), [
    { extensionId: 'a/b', environment: 'codex', from: 'pass', to: 'untested' },
  ]);
  assert.deepEqual(diffStatuses([], [res('a/b', 'codex', 'untested')]), []);
});

test('diffStatuses uses only the latest result on each side', () => {
  const before = [res('a/b', 'codex', 'pass', '2026-12-01'), res('a/b', 'codex', 'fail', '2026-12-20')];
  assert.deepEqual(diffStatuses(before, [res('a/b', 'codex', 'fail', '2026-12-26')]), []);
});

test('diffRegistry combines both diffs with a summary', () => {
  const out = diffRegistry(
    { extensions: [ext('a/b', '1.0.0')], results: [] },
    { extensions: [ext('a/b', '1.0.1'), ext('c/d', '1.0.0')], results: [res('a/b', 'codex', 'pass')] },
  );
  assert.deepEqual(out.summary, { added: 1, removed: 0, versionChanges: 1, statusChanges: 1 });
});
