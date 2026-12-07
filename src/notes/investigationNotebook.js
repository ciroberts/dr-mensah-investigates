// Presentation-only grouping: saved source records are never rewritten.
export function paginateNotebook(entries, { maxEntries = 6, maxCharacters = 1800 } = {}) {
  const groups = new Map();
  const seen = new Set();
  for (const entry of entries) {
    if (!entry?.id || seen.has(entry.id) || !Array.isArray(entry.content)) continue;
    seen.add(entry.id);
    const key = `${entry.locationId}:${entry.areaId}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  const pages = [];
  for (const [key, group] of groups) {
    let page = null, characters = 0, continuation = 0;
    for (const entry of group) {
      const size = entry.content.join('').length;
      if (!page || page.entries.length >= maxEntries || (characters + size > maxCharacters && page.entries.length)) {
        continuation += 1;
        page = { id: `${key}:${entry.id}`, locationId: entry.locationId, locationLabel: entry.locationLabel,
          areaId: entry.areaId, areaLabel: entry.areaLabel, continuation, entries: [] };
        pages.push(page);
        characters = 0;
      }
      page.entries.push(entry);
      characters += size;
    }
  }
  return pages;
}
