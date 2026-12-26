import test from 'node:test';import assert from 'node:assert/strict';
import{pickLatest,groupByExtension}from'../src/latest-result.mjs';
test('picks the newest result',()=>{const a={extensionId:'x',testedAt:'2026-01-01'};const b={extensionId:'x',testedAt:'2026-02-01'};assert.equal(pickLatest([a,b]),b);assert.equal(pickLatest([]),null);assert.equal(groupByExtension([a,b]).get('x').length,2);});
