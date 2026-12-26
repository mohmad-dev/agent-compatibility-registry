#!/usr/bin/env node
import { ENVIRONMENTS, validateRegistry } from '../src/validate.mjs';
const [command = 'validate', dir = 'registry'] = process.argv.slice(2);
if (!['validate', 'matrix'].includes(command)) { console.error('Usage: acr <validate|matrix> [registry-dir]'); process.exit(2); }
const { extensions, results, errors } = await validateRegistry(dir);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (command === 'validate') console.log('Validated ' + extensions.length + ' extension(s), ' + results.length + ' result(s).');
else {
  const latest = new Map();
  for (const r of [...results].sort((a, b) => a.testedAt.localeCompare(b.testedAt))) latest.set(r.extensionId + '|' + r.environment.id, r.status);
  const mark = { pass: '✅', partial: '◐', fail: '❌', untested: '?' };
  console.log('| Extension | Version | ' + ENVIRONMENTS.join(' | ') + ' |');
  console.log('| --- | --- | ' + ENVIRONMENTS.map(() => '---').join(' | ') + ' |');
  for (const e of extensions) console.log('| ' + e.id + ' | ' + e.version + ' | ' + ENVIRONMENTS.map(h => mark[latest.get(e.id + '|' + h)] || '?').join(' | ') + ' |');
}
