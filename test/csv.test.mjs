import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvField, rowsToCsv, matrixToCsv, resultsToCsv } from '../src/csv.mjs';

test('csvField quotes only when needed and doubles quotes', () => {
  assert.equal(csvField('plain'), 'plain');
  assert.equal(csvField('a,b'), '"a,b"');
  assert.equal(csvField('say "hi"'), '"say ""hi"""');
  assert.equal(csvField('line1\nline2'), '"line1\nline2"');
  assert.equal(csvField(null), '');
  assert.equal(csvField(0), '0');
});

test('rowsToCsv uses CRLF and a trailing newline; empty input is empty', () => {
  assert.equal(rowsToCsv([['a', 'b'], ['1', '2']]), 'a,b\r\n1,2\r\n');
  assert.equal(rowsToCsv([]), '');
  assert.equal(rowsToCsv(null), '');
});

test('matrixToCsv renders header, rows, and untested defaults', () => {
  const csv = matrixToCsv({
    environments: ['claude-code', 'codex'],
    rows: [{ id: 'acme/docs', type: 'mcp-server', version: '1.2.3', cells: { 'claude-code': 'pass' } }],
  });
  assert.equal(
    csv,
    'extension,type,version,claude-code,codex\r\nacme/docs,mcp-server,1.2.3,pass,untested\r\n',
  );
});

test('matrixToCsv of an empty matrix is just the header', () => {
  assert.equal(matrixToCsv({ environments: [], rows: [] }), 'extension,type,version\r\n');
  assert.equal(matrixToCsv(null), 'extension,type,version\r\n');
});

test('resultsToCsv is newest first with evidence counts', () => {
  const csv = resultsToCsv([
    { extensionId: 'a/b', extensionVersion: '1.0.0', environment: { id: 'codex', version: '1' }, status: 'fail', testedAt: '2026-12-01', evidence: ['https://x'] },
    { extensionId: 'a/b', extensionVersion: '1.0.0', environment: { id: 'codex', version: '2' }, status: 'pass', testedAt: '2026-12-20', evidence: ['https://x', 'https://y'] },
  ]);
  const lines = csv.trim().split('\r\n');
  assert.match(lines[1], /pass,2026-12-20,2$/);
  assert.match(lines[2], /fail,2026-12-01,1$/);
});

test('resultsToCsv tolerates missing environment and evidence', () => {
  const csv = resultsToCsv([{ extensionId: 'a/b', extensionVersion: '1.0.0', status: 'untested', testedAt: '2026-12-01' }]);
  assert.match(csv, /a\/b,1\.0\.0,,,untested,2026-12-01,0/);
});
