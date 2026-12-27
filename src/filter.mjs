// Filtering helpers for extensions and results.
// All filters are pure, case-insensitive where text is involved, and
// treat an absent criterion as "match everything" so callers can build
// a criteria object incrementally (CLI flags, query params, ...).

const norm = (v) => String(v ?? '').toLowerCase();

/**
 * Filter extensions by any of: type, license, capability, and a free
 * text query (every whitespace-separated term must appear in id, name,
 * description, type, or capabilities). Result is sorted by id.
 */
export function filterExtensions(extensions, criteria = {}) {
  const terms = norm(criteria.query).split(/\s+/).filter(Boolean);
  return (extensions ?? [])
    .filter((e) => {
      if (criteria.type && e.type !== criteria.type) return false;
      if (criteria.license && norm(e.license) !== norm(criteria.license)) return false;
      if (criteria.capability && !(e.capabilities ?? []).includes(criteria.capability)) return false;
      if (terms.length) {
        const haystack = [e.id, e.name, e.description, e.type, ...(e.capabilities ?? [])]
          .join(' ')
          .toLowerCase();
        if (!terms.every((t) => haystack.includes(t))) return false;
      }
      return true;
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * Filter results by any of: status (string or array), environment id,
 * extensionId, and an inclusive testedAt range (`from` / `to`,
 * YYYY-MM-DD; string comparison is correct for ISO dates).
 * Result is newest first, ties broken by extensionId for determinism.
 */
export function filterResults(results, criteria = {}) {
  const statuses = criteria.status
    ? new Set(Array.isArray(criteria.status) ? criteria.status : [criteria.status])
    : null;
  return (results ?? [])
    .filter((r) => {
      if (statuses && !statuses.has(r.status)) return false;
      if (criteria.environment && r.environment?.id !== criteria.environment) return false;
      if (criteria.extensionId && r.extensionId !== criteria.extensionId) return false;
      if (criteria.from && String(r.testedAt) < criteria.from) return false;
      if (criteria.to && String(r.testedAt) > criteria.to) return false;
      if (criteria.withEvidence && !(Array.isArray(r.evidence) && r.evidence.length > 0)) return false;
      return true;
    })
    .sort(
      (a, b) =>
        String(b.testedAt).localeCompare(String(a.testedAt)) ||
        String(a.extensionId).localeCompare(String(b.extensionId)),
    );
}

/** Distinct sorted values of a field, e.g. all licenses or types in use. */
export function distinctValues(items, field) {
  return [...new Set((items ?? []).map((i) => i?.[field]).filter((v) => v !== undefined && v !== null && v !== ''))].sort();
}
