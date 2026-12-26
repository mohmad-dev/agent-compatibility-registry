import test from 'node:test';import assert from 'node:assert/strict';
import{ageDays,isStale}from'../src/age.mjs';
test('computes age in whole days',()=>{assert.equal(ageDays('2026-01-01','2026-01-11'),10);assert.equal(ageDays('nope'),null);assert.equal(isStale('2025-01-01',{now:'2026-01-01'}),true);assert.equal(isStale('2026-01-01',{now:'2026-01-02'}),false);});
