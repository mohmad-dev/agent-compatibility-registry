import test from 'node:test';
import assert from 'node:assert/strict';
import { validateExtension, validateResult, validateRegistry } from '../src/validate.mjs';
const ext = { schemaVersion: 1, id: 'acme/docs-mcp', name: 'Docs MCP', description: 'Docs.', type: 'mcp-server', version: '1.2.3', packages: [{ registryType: 'npm', identifier: '@acme/docs-mcp', transport: 'stdio' }], remotes: [], capabilities: ['tools'] };
test('valid extension passes', () => assert.deepEqual(validateExtension(ext), []));
test('range versions are rejected', () => assert.ok(validateExtension({ ...ext, version: '^1.2.3' }).length));
test('non-untested result needs evidence, method and environment version', () => {
  const errors = validateResult({ schemaVersion: 1, extensionId: ext.id, extensionVersion: '1.2.3', environment: { id: 'codex', version: null }, status: 'pass', testedAt: '2026-12-26', method: null, evidence: [] }, new Map([[ext.id, ext]]));
  assert.ok(errors.some(e => e.includes('evidence')));
});
test('bundled registry is valid', async () => {
  const { extensions, results, errors } = await validateRegistry('registry');
  assert.deepEqual(errors, []);
  assert.ok(extensions.length >= 3);
  assert.ok(results.length >= 3);
});
