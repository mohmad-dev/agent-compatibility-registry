import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { validateExtension, validateResult, buildMatrix, validateRegistry } from '../src/validate.mjs';

const ext = { schemaVersion: 1, id: 'acme/docs-mcp', type: 'mcp-server', name: 'Docs MCP',
  description: 'Search docs', version: '1.2.3', repository: 'https://github.com/acme/docs-mcp',
  license: 'MIT', packages: [{ registryType: 'npm', identifier: '@acme/docs-mcp', transport: 'stdio' }],
  capabilities: ['tools'] };
const res = { schemaVersion: 1, extensionId: 'acme/docs-mcp', extensionVersion: '1.2.3',
  environment: { id: 'claude-code', version: '2.0' }, status: 'pass', testedAt: '2026-12-26',
  method: 'mcp-inspector tools/list', evidence: ['https://github.com/acme/docs-mcp/actions/runs/1'] };
const byId = new Map([[ext.id, ext]]);

test('valid extension passes', () => assert.deepEqual(validateExtension(ext), []));
test('version range rejected', () => assert.ok(validateExtension({ ...ext, version: '^1.2.3' }).length));
test('mcp-server needs package or remote', () =>
  assert.ok(validateExtension({ ...ext, packages: [] }).length));
test('integration needs no package', () =>
  assert.deepEqual(validateExtension({ ...ext, type: 'integration', packages: [] }), []));
test('bad id rejected', () => assert.ok(validateExtension({ ...ext, id: 'Docs MCP' }).length));
test('non-string capability rejected', () =>
  assert.ok(validateExtension({ ...ext, capabilities: [42] }).length));
test('name and description accept the limit but not one character more', () => {
  for (const [field, limit] of [['name', 100], ['description', 200]]) {
    const value = 'a'.repeat(limit);
    assert.deepEqual(validateExtension({ ...ext, [field]: value }), []);
    assert.deepEqual(validateExtension({ ...ext, [field]: value + 'b' }),
      [`${field} is required (max ${limit} chars)`]);
  }
});

test('testedAt accepts leap day but rejects invalid dates and missing padding', () => {
  assert.deepEqual(validateResult({ ...res, testedAt: '2024-02-29' }, byId), []);
  for (const testedAt of ['2023-02-29', '2024-04-31', '2024-2-29']) {
    assert.deepEqual(validateResult({ ...res, testedAt }, byId),
      ['testedAt must be a real YYYY-MM-DD date'], testedAt);
  }
});

test('notes are optional, but supplied notes must be strings of at most 500 characters', () => {
  assert.deepEqual(validateResult({ ...res, notes: 'a'.repeat(500) }, byId), []);
  for (const notes of ['a'.repeat(501), 42]) {
    assert.deepEqual(validateResult({ ...res, notes }, byId),
      ['notes must be a string (max 500 chars)']);
  }
});

test('valid result passes', () => assert.deepEqual(validateResult(res, byId), []));
test('pass without evidence rejected', () =>
  assert.ok(validateResult({ ...res, evidence: [] }, byId).length));
test('partial without evidence rejected', () =>
  assert.ok(validateResult({ ...res, status: 'partial', evidence: [] }, byId).length));
test('untested may omit method and environment version', () =>
  assert.deepEqual(validateResult(
    { ...res, status: 'untested', method: null, evidence: [],
      environment: { id: 'codex', version: null } }, byId), []));
test('future testedAt rejected', () =>
  assert.ok(validateResult({ ...res, testedAt: '2999-01-01' }, byId).length));
test('extensionVersion must match the extension entry', () =>
  assert.ok(validateResult({ ...res, extensionVersion: '9.9.9' }, byId).length));
test('unknown environment rejected', () =>
  assert.ok(validateResult({ ...res, environment: { id: 'nope', version: '1' } }, byId).length));
test('matrix uses latest result', () => {
  const m = buildMatrix([ext], [res, { ...res, status: 'fail', testedAt: '2026-12-20' }]);
  assert.equal(m.rows[0].cells['claude-code'], 'pass');
  assert.equal(m.rows[0].cells['cursor'], 'untested');
});
test('duplicate results identify both files, but different environments and versions are valid', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'acr-results-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, 'extensions'));
  await mkdir(path.join(dir, 'results'));
  await writeFile(path.join(dir, 'extensions', 'ext.json'), JSON.stringify(ext));
  const save = (name, data) => writeFile(path.join(dir, 'results', name), JSON.stringify(data));

  await save('a.json', res);
  await save('b.json', { ...res, environment: { ...res.environment, version: '2.1' } });
  await save('c.json', { ...res, environment: { ...res.environment, id: 'cursor' } });
  assert.deepEqual((await validateRegistry(dir)).errors, []);

  await save('d.json', { ...res, status: 'fail' });
  const pending = { ...res, status: 'untested', method: null, evidence: [] };
  await save('e.json', { ...pending, environment: { id: 'codex', version: null } });
  await save('f.json', { ...pending, environment: { id: 'codex' } });
  assert.deepEqual((await validateRegistry(dir)).errors, [
    'results/d.json: duplicate result of results/a.json',
    'results/f.json: duplicate result of results/e.json',
  ]);
});

test('bundled registry is valid', async () => {
  const { extensions, results, errors } = await validateRegistry('registry');
  assert.deepEqual(errors, []);
  assert.ok(extensions.length >= 4);
  assert.ok(results.length >= 4);
});
