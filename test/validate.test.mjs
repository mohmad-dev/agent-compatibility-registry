import { test } from 'node:test';
import assert from 'node:assert/strict';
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
test('bundled registry is valid', async () => {
  const { extensions, results, errors } = await validateRegistry('registry');
  assert.deepEqual(errors, []);
  assert.ok(extensions.length >= 4);
  assert.ok(results.length >= 4);
});
