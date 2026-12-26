import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
export const HOSTS = ['claude-code', 'codex', 'cursor', 'gemini-cli', 'copilot'];
export const STATUSES = ['pass', 'partial', 'fail', 'untested'];
export const TYPES = ['mcp-server', 'agent-skill', 'hook', 'integration'];
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const isHttps = v => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };
export function validateExtension(ext) {
  const errors = [];
  if (!ext || typeof ext !== 'object') return ['extension must be an object'];
  if (!/^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/.test(ext.id || '')) errors.push('id must be publisher/name');
  if (!TYPES.includes(ext.type)) errors.push('type must be one of ' + TYPES.join('/'));
  if (!SEMVER.test(ext.version || '')) errors.push('version must be exact semver');
  const pkgs = Array.isArray(ext.packages) ? ext.packages : [];
  const remotes = Array.isArray(ext.remotes) ? ext.remotes : [];
  if (!pkgs.length && !remotes.length) errors.push('at least one package or remote is required');
  for (const p of pkgs) {
    if (!p.registryType || !p.identifier) errors.push('package needs registryType and identifier');
    if (!SEMVER.test(p.version || '')) errors.push('package version must be exact semver');
    if (p.version !== ext.version) errors.push('package version must match extension version');
  }
  for (const r of remotes) if (!isHttps(r.url || '')) errors.push('remote url must be https');
  return errors;
}
export function validateResultFile(file, extensionsById) {
  const errors = [];
  const ext = extensionsById.get(file.extensionId);
  if (!ext) errors.push('unknown extensionId ' + file.extensionId);
  if (!SEMVER.test(file.extensionVersion || '')) errors.push('extensionVersion must be exact semver');
  if (ext && file.extensionVersion !== ext.version) errors.push('extensionVersion must match the extension entry');
  if (!Array.isArray(file.results)) return [...errors, 'results array required'];
  for (const r of file.results) {
    if (!HOSTS.includes(r.host)) errors.push('unknown host ' + r.host);
    if (!STATUSES.includes(r.status)) errors.push(r.host + ': status must be one of ' + STATUSES.join('/'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.testedAt || '')) errors.push(r.host + ': testedAt must be YYYY-MM-DD');
    if (r.status !== 'untested') {
      if (!r.hostVersion) errors.push(r.host + ': hostVersion required unless untested');
      if (!Array.isArray(r.evidence) || !r.evidence.length) errors.push(r.host + ': evidence required unless untested');
      else for (const e of r.evidence) if (!isHttps(e)) errors.push(r.host + ': evidence must be https URLs');
    }
  }
  return errors;
}
async function loadDir(dir) {
  let files = [];
  try { files = (await readdir(dir)).filter(f => f.endsWith('.json')).sort(); } catch { return []; }
  const out = [];
  for (const file of files) out.push({ file, data: JSON.parse(await readFile(path.join(dir, file), 'utf8')) });
  return out;
}
export async function validateRegistry(dir = 'registry') {
  const extLoaded = await loadDir(path.join(dir, 'extensions'));
  const resLoaded = await loadDir(path.join(dir, 'results'));
  const errors = [];
  if (!extLoaded.length) errors.push('registry/extensions is empty');
  const byId = new Map();
  for (const { file, data } of extLoaded) {
    for (const e of validateExtension(data)) errors.push('extensions/' + file + ': ' + e);
    if (byId.has(data.id)) errors.push('extensions/' + file + ': duplicate id ' + data.id);
    byId.set(data.id, data);
  }
  const results = [];
  for (const { file, data } of resLoaded) {
    for (const e of validateResultFile(data, byId)) errors.push('results/' + file + ': ' + e);
    results.push(data);
  }
  return { extensions: [...byId.values()], results, errors };
}
