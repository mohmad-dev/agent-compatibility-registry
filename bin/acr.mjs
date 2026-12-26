#!/usr/bin/env node
import { HOSTS, validateRegistry } from '../src/validate.mjs';
const [command = 'validate', dir = 'registry'] = process.argv.slice(2);
if (!['validate', 'matrix'].includes(command)) { console.error('Usage: acr <validate|matrix> [registry-dir]'); process.exit(2); }
const { extensions, results, errors } = await validateRegistry(dir);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (command === 'validate') console.log('Validated ' + extensions.length + ' extension(s), ' + results.length + ' result file(s).');
else {
  const byExt = new Map(results.map(r => [r.extensionId, new Map(r.results.map(x => [x.host, x.status]))]));
  const mark = { pass: '✅', partial: '◐', fail: '❌', untested: '?' };
  console.log('| Extension | Version | ' + HOSTS.join(' | ') + ' |');
  console.log('| --- | --- | ' + HOSTS.map(() => '---').join(' | ') + ' |');
  for (const e of extensions) console.log('| ' + e.id + ' | ' + e.version + ' | ' + HOSTS.map(h => mark[byExt.get(e.id)?.get(h)] || '—').join(' | ') + ' |');
}
