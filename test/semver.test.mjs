import test from 'node:test';import assert from 'node:assert/strict';
import{parseSemver,isExactSemver,compareSemver}from'../src/semver.mjs';
test('parses exact versions and rejects ranges',()=>{assert.deepEqual(parseSemver('1.2.3'),{major:1,minor:2,patch:3,prerelease:null});assert.equal(isExactSemver('^1.2.3'),false);assert.equal(isExactSemver('1.2'),false);});
test('orders versions including prereleases',()=>{assert.ok(compareSemver('1.10.0','1.2.0')>0);assert.ok(compareSemver('2.0.0-beta','2.0.0')<0);assert.equal(compareSemver('1.0.0','1.0.0'),0);});
