import type { Place } from './places';
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function kind(code: string) {
  if (code === 'PPLH') return 'Historic settlement';
  if (code === 'PPLQ') return 'Abandoned settlement';
  if (code.startsWith('PPL')) return 'Populated place';
  if (code === 'SCH') return 'School';
  if (code === 'CLNC' || code.startsWith('HSP')) return 'Health site';
  if (code === 'PO' || code === 'PSTB') return 'Postal site';
  return code.startsWith('ADM') ? 'Administrative area' : 'Locality';
}
export type Match = { place: Place; category: string };
// Keep one text buffer and a small index of line starts in the worker.
// Records are ordered with populated places and larger settlements first.
export function packSearch(text: string, country: string) {
  const buckets = new Map<string, number[]>();
  function add(key: string, offset: number) {
    if (!key) return;
    let row = buckets.get(key);
    if (!row) {
      row = [];
      buckets.set(key, row);
    }
    if (row.at(-1) !== offset) row.push(offset);
  }
  let offset = 0;
  while (offset < text.length) {
    const end = text.indexOf('\n', offset);
    const [name, alias] = text.slice(offset, end < 0 ? undefined : end).split('\t', 2);
    for (const item of [name, alias]) if (item) add(normalize(item).slice(0, 2), offset);
    if (end < 0) break;
    offset = end + 1;
  }
  return (query: string) => {
    const q = normalize(query);
    const exact: Match[] = [],
      starts: Match[] = [];
    for (const i of buckets.get(q.slice(0, 2)) ?? []) {
      const end = text.indexOf('\n', i);
      const [name, alias, region, lat, lon, zone, type] = text
        .slice(i, end < 0 ? undefined : end)
        .split('\t');
      const keys = [normalize(name), normalize(alias)];
      const list = keys.includes(q) ? exact : starts;
      if (list.length >= 32 || !keys.some((k) => k && (k + ' ' + normalize(region)).trim().startsWith(q)))
        continue;
      const label = [name, region !== name && region, country].filter(Boolean).join(', ');
      list.push({ place: { name: label.slice(0, 150), lat: +lat, lon: +lon, zone }, category: kind(type) });
      if (exact.length >= 32) break;
    }
    return [...exact, ...starts].slice(0, 32);
  };
}
