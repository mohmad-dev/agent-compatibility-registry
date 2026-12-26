#!/usr/bin/env node
import { CAPABILITIES, validateRegistry } from '../src/validate.mjs';
const [command = 'validate', dir = 'registry'] = process.argv.slice(2);
if (!['validate', 'matrix'].includes(command)) { console.error('Usage: acr <validate|matrix> [registry-dir]'); process.exit(2); }
const { entries, errors } = await validateRegistry(dir);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (command === 'validate') console.log('Validated ' + entries.length + ' agent(s): ' + entries.map(e => e.id).join(', '));
else {
  console.log('| Agent | ' + CAPABILITIES.join(' | ') + ' |');
  console.log('| --- | ' + CAPABILITIES.map(() => '---').join(' | ') + ' |');
  const mark = { yes: '✅', partial: '◐', no: '—', unknown: '?' };
  for (const e of entries) console.log('| [' + e.name + '](' + e.homepage + ') | ' + CAPABILITIES.map(c => mark[e.capabilities[c].status]).join(' | ') + ' |');
}
