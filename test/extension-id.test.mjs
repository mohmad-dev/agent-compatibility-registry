import test from 'node:test';import assert from 'node:assert/strict';
import{parseExtensionId,isValidExtensionId,extensionFileName}from'../src/extension-id.mjs';
test('parses owner/name ids',()=>{assert.deepEqual(parseExtensionId('acme/docs-mcp'),{owner:'acme',name:'docs-mcp'});assert.equal(isValidExtensionId('acme'),false);assert.equal(extensionFileName('acme/docs-mcp'),'acme-docs-mcp.json');});
