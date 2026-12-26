import test from 'node:test';import assert from 'node:assert/strict';
import{summarize,passRate}from'../src/summary.mjs';
test('counts statuses and pass rate',()=>{const r=[{status:'pass'},{status:'fail'},{status:'untested'},{status:'x'}];assert.deepEqual(summarize(r),{total:4,pass:1,partial:0,fail:1,untested:1,unknown:1});assert.equal(passRate(r),0.5);assert.equal(passRate([{status:'untested'}]),null);});
