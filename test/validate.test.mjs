import test from 'node:test';
import assert from 'node:assert/strict';
import { validateExtension, validateResultFile, validateRegistry } from '../src/validate.mjs';
const ext = { id: 'acme/docs-mcp', type: 'mcp-server', version: '1.2.3', packages: [{ registryType: 'npm', identifier: '@acme/docs-mcp', version: '1.2.3', transport: { type: 'stdio' } }], remotes: [] };
test('valid extension passes', () => assert.deepEqual(validateExtension(ext), []));
test('range versions are rejected', () => assert.ok(validateExtension({ ...ext, version: '^1.2.3' }).length));
test('non-untested result needs evidence and host version', () => {
  const errors = validateResultFile({ extensionId: ext.id, extensionVersion: '1.2.3', results: [{ host: 'codex', status: 'pass', testedAt: '2026-12-26', evidence: [] }] }, new Map([[ext.id, ext]]));
  assert.ok(errors.some(e => e.includes('evidence')));
});
test('bundled registry is valid', async () => {
  const { extensions, results, errors } = await validateRegistry('registry');
  assert.deepEqual(errors, []);
  assert.ok(extensions.length >= 3);
  assert.ok(results.length >= 3);
});
