import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { environmentKey } from './environment-key.mjs';

export const ENVIRONMENTS = ['claude-code', 'codex', 'cursor', 'gemini-cli', 'copilot', 'mcp-inspector'];
export const STATUSES = ['pass', 'partial', 'fail', 'untested'];
export const TYPES = ['mcp-server', 'agent-skill', 'hook', 'integration'];
const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
const isHttps = v => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };

export function validateExtension(ext) {
  const errors = [];
  if (!ext || typeof ext !== 'object') return ['extension must be an object'];
  if (ext.schemaVersion !== 1) errors.push('schemaVersion must be 1');
  if (!/^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/.test(ext.id || ''))
    errors.push('id must be namespace/name in lowercase');
  if (!TYPES.includes(ext.type)) errors.push('type must be one of ' + TYPES.join('/'));
  if (!ext.name || ext.name.length > 100) errors.push('name is required (max 100 chars)');
  if (!ext.description || ext.description.length > 200)
    errors.push('description is required (max 200 chars)');
  if (!SEMVER.test(ext.version || '')) errors.push('version must be exact semver, not a range');
  if (!isHttps(ext.repository || '')) errors.push('repository must be an https URL');
  if (!ext.license) errors.push('license is required (SPDX id or "proprietary")');
  if (!Array.isArray(ext.capabilities) ||
      ext.capabilities.some(c => typeof c !== 'string' || !c.trim()))
    errors.push('capabilities must be an array of non-empty strings');
  else if (new Set(ext.capabilities).size !== ext.capabilities.length)
    errors.push('capabilities must not contain duplicates');
  if (typeof ext.license === 'string' && !/^[A-Za-z0-9.+-]+$/.test(ext.license))
    errors.push('license must be a single SPDX id or "proprietary"');
  if (ext.type === 'mcp-server') {
    const pkgs = Array.isArray(ext.packages) ? ext.packages : [];
    const remotes = Array.isArray(ext.remotes) ? ext.remotes : [];
    if (!pkgs.length && !remotes.length)
      errors.push('mcp-server needs packages[] or remotes[]');
    for (const p of pkgs)
      if (!p.registryType || !p.identifier || !p.transport)
        errors.push('each package needs registryType, identifier, transport');
    const pkgKeys = pkgs.map(p => `${p.registryType}:${p.identifier}`);
    if (new Set(pkgKeys).size !== pkgKeys.length)
      errors.push('packages must not contain duplicates');
    for (const r of remotes)
      if (!['streamable-http', 'sse'].includes(r.type) || !isHttps(r.url || ''))
        errors.push('each remote needs type streamable-http|sse and https url');
  }
  return errors;
}

export function validateResult(result, extensionsById = new Map()) {
  const errors = [];
  if (!result || typeof result !== 'object') return ['result must be an object'];
  if (result.schemaVersion !== 1) errors.push('schemaVersion must be 1');
  const ext = extensionsById.get(result.extensionId);
  if (extensionsById.size && !ext) errors.push('unknown extensionId ' + result.extensionId);
  if (!result.extensionId) errors.push('extensionId is required');
  if (!SEMVER.test(result.extensionVersion || ''))
    errors.push('extensionVersion must be exact semver');
  if (ext && result.extensionVersion !== ext.version)
    errors.push('extensionVersion must match the extension entry');
  if (!result.environment || !ENVIRONMENTS.includes(result.environment.id))
    errors.push('environment.id must be one of ' + ENVIRONMENTS.join('/'));
  if (!STATUSES.includes(result.status)) errors.push('status must be one of ' + STATUSES.join('/'));
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(result.testedAt || '');
  const parsed = dateMatch
    ? new Date(Date.UTC(+dateMatch[1], +dateMatch[2] - 1, +dateMatch[3])) : null;
  if (!parsed || parsed.getUTCMonth() !== +dateMatch[2] - 1 ||
      parsed.getUTCDate() !== +dateMatch[3])
    errors.push('testedAt must be a real YYYY-MM-DD date');
  else if (Date.parse(result.testedAt) > Date.now() + 86400000)
    errors.push('testedAt cannot be in the future');
  if (result.status !== 'untested') {
    if (!result.environment?.version) errors.push('environment.version required unless untested');
    if (!result.method) errors.push('method required unless untested');
    if (!Array.isArray(result.evidence) || !result.evidence.length)
      errors.push('evidence required unless untested');
  }
  for (const e of result.evidence || [])
    if (!isHttps(e)) errors.push('evidence must be https URLs');
  if (Array.isArray(result.evidence) &&
      new Set(result.evidence).size !== result.evidence.length)
    errors.push('evidence must not contain duplicates');
  if (result.method != null && (typeof result.method !== 'string' || !result.method.trim()))
    errors.push('method must be a non-empty string or null');
  if (result.environment?.version != null &&
      typeof result.environment.version !== 'string')
    errors.push('environment.version must be a string or null');
  if (result.notes !== undefined &&
      (typeof result.notes !== 'string' || result.notes.length > 500))
    errors.push('notes must be a string (max 500 chars)');
  return errors;
}

export function buildMatrix(extensions, results) {
  const rows = extensions.map(e => {
    const cells = {};
    for (const env of ENVIRONMENTS) {
      const rs = results
        .filter(r => r.extensionId === e.id && r.environment.id === env)
        .sort((a, b) => Date.parse(b.testedAt) - Date.parse(a.testedAt));
      cells[env] = rs[0] ? rs[0].status : 'untested';
    }
    return { id: e.id, type: e.type, version: e.version, cells };
  });
  return { environments: [...ENVIRONMENTS], rows };
}

async function loadDir(dir) {
  let files = [];
  try { files = (await readdir(dir)).filter(f => f.endsWith('.json')).sort(); }
  catch { return []; }
  const out = [];
  for (const file of files)
    out.push({ file, data: JSON.parse(await readFile(path.join(dir, file), 'utf8')) });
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
  const firstResult = new Map();
  for (const { file, data } of resLoaded) {
    const problems = validateResult(data, byId);
    for (const e of problems) errors.push('results/' + file + ': ' + e);
    if (!problems.length) {
      const key = JSON.stringify([data.extensionId, data.extensionVersion, environmentKey(data.environment)]);
      if (firstResult.has(key))
        errors.push('results/' + file + ': duplicate result of results/' + firstResult.get(key));
      else firstResult.set(key, file);
    }
    results.push(data);
  }
  return { extensions: [...byId.values()], results, errors };
}

/** Case-insensitive substring search over id, name, description, capabilities. */
export function searchExtensions(extensions, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return [...extensions];
  return extensions.filter(e =>
    [e.id, e.name, e.description, e.type, ...(e.capabilities ?? [])]
      .join(' ').toLowerCase().includes(q));
}

/** Machine-readable index of the whole registry (for a future web UI / API). */
export function buildIndex(extensions, results) {
  const byStatus = Object.fromEntries(STATUSES.map(s => [s, 0]));
  for (const r of results) if (r.status in byStatus) byStatus[r.status]++;
  return {
    schemaVersion: 1,
    counts: { extensions: extensions.length, results: results.length, byStatus },
    extensions: [...extensions].sort((a, b) => a.id.localeCompare(b.id)),
    matrix: buildMatrix(
      [...extensions].sort((a, b) => a.id.localeCompare(b.id)), results),
  };
}
