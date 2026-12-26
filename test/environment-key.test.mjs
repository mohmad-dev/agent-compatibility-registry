import test from 'node:test';import assert from 'node:assert/strict';
import{normalizeEnvironmentId,environmentKey,sameEnvironment}from'../src/environment-key.mjs';
test('normalizes ids and builds keys',()=>{assert.equal(normalizeEnvironmentId(' Claude Code '),'claude-code');assert.equal(environmentKey({id:'Cursor',version:'1.0'}),'cursor@1.0');assert.equal(sameEnvironment({id:'a b'},{id:'a-b'}),true);});
