import test from 'node:test';import assert from 'node:assert/strict';
import{matrixCell,escapeCell}from'../src/matrix-cell.mjs';
test('formats cells and escapes pipes',()=>{assert.equal(matrixCell({status:'pass'}),'✅ pass');assert.equal(matrixCell(null),'⬜ untested');assert.equal(escapeCell('a|b\nc'),'a\\|b c');});
