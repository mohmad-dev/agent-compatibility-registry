import test from 'node:test';import assert from 'node:assert/strict';
import{isHttpsUrl,evidenceUrls,hasEvidence,requiresEvidence}from'../src/evidence.mjs';
test('keeps only https evidence',()=>{assert.equal(isHttpsUrl('https://example.com/run'),true);assert.equal(isHttpsUrl('http://example.com'),false);assert.deepEqual(evidenceUrls({evidence:['https://a.dev','nope']}),['https://a.dev']);assert.equal(hasEvidence({evidence:[]}),false);assert.equal(requiresEvidence('pass'),true);});
