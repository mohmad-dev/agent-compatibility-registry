// Diff two registry snapshots (before / after a PR, or two releases).
// Reviewers should not have to eyeball JSON to answer "what changed?":
// added/removed extensions, version bumps, and status changes per
// extension x environment pair, all deterministically sorted.

import { latestByPair } from './coverage.mjs';

const byId = (extensions) => new Map((extensions ?? []).map((e) => [e.id, e]));

/**
 * Compare extension lists. Returns sorted id arrays plus version
 * changes as { id, from, to } for extensions present in both.
 */
export function diffExtensions(before, after) {
  const a = byId(before);
  const b = byId(after);
  const added = [...b.keys()].filter((id) => !a.has(id)).sort();
  const removed = [...a.keys()].filter((id) => !b.has(id)).sort();
  const versionChanges = [...b.keys()]
    .filter((id) => a.has(id) && a.get(id).version !== b.get(id).version)
    .sort()
    .map((id) => ({ id, from: a.get(id).version, to: b.get(id).version }));
  return { added, removed, versionChanges };
}

/**
 * Compare latest status per extension x environment pair between two
 * result sets. A pair only in `after` counts as from 'untested'; a pair
 * only in `before` counts as to 'untested' (evidence was removed).
 */
export function diffStatuses(beforeResults, afterResults) {
  const a = latestByPair(beforeResults);
  const b = latestByPair(afterResults);
  const keys = new Set([...a.keys(), ...b.keys()]);
  const changes = [];
  for (const key of keys) {
    const from = a.get(key)?.status ?? 'untested';
    const to = b.get(key)?.status ?? 'untested';
    if (from === to) continue;
    const [extensionId, environment] = key.split('\0');
    changes.push({ extensionId, environment, from, to });
  }
  return changes.sort(
    (x, y) =>
      x.extensionId.localeCompare(y.extensionId) || x.environment.localeCompare(y.environment),
  );
}

/** Full snapshot diff: extensions plus status changes, with a summary. */
export function diffRegistry(before, after) {
  const extensions = diffExtensions(before?.extensions, after?.extensions);
  const statusChanges = diffStatuses(before?.results, after?.results);
  return {
    ...extensions,
    statusChanges,
    summary: {
      added: extensions.added.length,
      removed: extensions.removed.length,
      versionChanges: extensions.versionChanges.length,
      statusChanges: statusChanges.length,
    },
  };
}
