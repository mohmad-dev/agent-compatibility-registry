import test from 'node:test';import assert from 'node:assert/strict';
import{isStatus,statusRank,isPassing,statusLabel}from'../src/status.mjs';
test('recognizes and ranks statuses',()=>{assert.equal(isStatus('pass'),true);assert.equal(isStatus('ok'),false);assert.ok(statusRank('pass')>statusRank('partial'));assert.throws(()=>statusRank('ok'));});
test('labels statuses',()=>{assert.equal(isPassing('pass'),true);assert.equal(statusLabel('untested'),'Untested');assert.equal(statusLabel('x'),'Unknown');});
