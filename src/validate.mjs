import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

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
  if (ext.type === 'mcp-server') {
    const pkgs = Array.isArray(ext.packages) ? ext.packages : [];
    const remotes = Array.isArray(ext.remotes) ? ext.remotes : [];
    if (!pkgs.length && !remotes.length)
      errors.push('mcp-server needs packages[] or remotes[]');
    for (const p of pkgs)
      if (!p.registryType || !p.identifier || !p.transport)
        errors.push('each package needs registryType, identifier, transport');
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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result.testedAt || '') ||
      Number.isNaN(Date.parse(result.testedAt)))
    errors.push('testedAt must be YYYY-MM-DD');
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
  for (const { file, data } of resLoaded) {
    for (const e of validateResult(data, byId)) errors.push('results/' + file + ': ' + e);
    results.push(data);
  }
  return { extensions: [...byId.values()], results, errors };
}
