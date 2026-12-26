import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEntry, validateRegistry, CAPABILITIES } from '../src/validate.mjs';
const caps = Object.fromEntries(CAPABILITIES.map(c => [c, { status: 'unknown' }]));
const good = { id: 'demo', name: 'Demo', vendor: 'Example', homepage: 'https://example.com/', lastVerified: '2026-12-26', capabilities: caps };
test('valid entry passes', () => assert.deepEqual(validateEntry(good, 'demo.json'), []));
test('non-unknown capability needs evidence', () => {
  const bad = structuredClone(good);
  bad.capabilities.mcp = { status: 'yes' };
  assert.ok(validateEntry(bad, 'demo.json').some(e => e.includes('evidence')));
});
test('filename must match id', () => assert.ok(validateEntry(good, 'other.json').length));
test('bundled registry is valid', async () => {
  const { entries, errors } = await validateRegistry('registry');
  assert.deepEqual(errors, []);
  assert.ok(entries.length >= 3);
});
