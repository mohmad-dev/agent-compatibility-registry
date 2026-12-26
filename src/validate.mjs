import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
export const STATUSES = ['yes', 'partial', 'no', 'unknown'];
export const CAPABILITIES = ['mcp', 'skills', 'subagents', 'hooks', 'rulesFile', 'sandbox', 'headless', 'structuredOutput'];
function isHttps(v) { try { return new URL(v).protocol === 'https:'; } catch { return false; } }
export function validateEntry(entry, file = '') {
  const errors = [];
  if (!entry || typeof entry !== 'object') return ['entry must be an object'];
  for (const k of ['id', 'name', 'vendor', 'homepage', 'lastVerified']) if (!entry[k] || typeof entry[k] !== 'string') errors.push('missing string field ' + k);
  if (entry.id && !/^[a-z0-9][a-z0-9-]*$/.test(entry.id)) errors.push('id must be lowercase kebab-case');
  if (file && entry.id && file !== entry.id + '.json') errors.push('filename must be <id>.json');
  if (entry.homepage && !isHttps(entry.homepage)) errors.push('homepage must be https');
  if (entry.lastVerified && !/^\d{4}-\d{2}-\d{2}$/.test(entry.lastVerified)) errors.push('lastVerified must be YYYY-MM-DD');
  if (!entry.capabilities || typeof entry.capabilities !== 'object') errors.push('capabilities object required');
  else for (const cap of CAPABILITIES) {
    const c = entry.capabilities[cap];
    if (!c) { errors.push('missing capability ' + cap); continue; }
    if (!STATUSES.includes(c.status)) errors.push(cap + '.status must be one of ' + STATUSES.join('/'));
    if (c.status !== 'unknown') {
      if (!Array.isArray(c.evidence) || !c.evidence.length) errors.push(cap + ' needs evidence unless unknown');
      else for (const e of c.evidence) if (!isHttps(e)) errors.push(cap + ' evidence must be https URLs');
    }
  }
  return errors;
}
export async function loadRegistry(dir) {
  const files = (await readdir(dir)).filter(f => f.endsWith('.json')).sort();
  const entries = [];
  for (const file of files) entries.push({ file, entry: JSON.parse(await readFile(path.join(dir, file), 'utf8')) });
  return entries;
}
export async function validateRegistry(dir) {
  const loaded = await loadRegistry(dir);
  const errors = [];
  if (!loaded.length) errors.push('registry is empty');
  const ids = new Set();
  for (const { file, entry } of loaded) {
    for (const e of validateEntry(entry, file)) errors.push(file + ': ' + e);
    if (ids.has(entry.id)) errors.push(file + ': duplicate id ' + entry.id);
    ids.add(entry.id);
  }
  return { entries: loaded.map(x => x.entry), errors };
}
