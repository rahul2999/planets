import { blank, validBirth, type Birth } from '../birth/birth';
import { resolveWall } from '../../locations/time';
import { comparisonTime } from '../reading/comparison';

export const stages = ['New', 'Reviewed', 'Verified'] as const;
export type Stage = (typeof stages)[number];
export type Review = {
  date: string;
  scope: 'Deceased adult';
  kind: 'Family or household' | 'Delivery record' | 'Civil record';
  clock: 'Civil' | 'Unresolved';
  conflicts: ('Birth clock' | 'Death day' | 'Death time')[];
  independentCheck?: string;
  alternativeTimes?: { time: string; source: string }[];
};
export type Person = {
  review: Review;
  id: string;
  name: string;
  aliases: string[];
  fields: string[];
  grade: 'A' | 'AA';
  status: Stage;
  birth: {
    date: string;
    time: string;
    city: string;
    country: string;
    lat: number;
    lon: number;
    zone: string;
    utc: string;
    precision: 'Recorded' | 'Approximate';
    evidence: string;
    sources: string[];
  };
  death: {
    personId: string;
    date: string;
    time: string | null;
    zone: string | null;
    place: string | null;
    sources: string[];
    registry?: { municipalityCode: string; record: string; file: string };
    timeChecks?: { personId: string; date: string; time: string; zone: string; source: string }[];
  };
  note: string;
};
export type Catalogue = {
  schema: 'planets.public.v1';
  revision: number;
  credit: string;
  license: string;
  licenseUrl: string;
  grades: Record<Person['grade'], string>;
  reviews: Record<Stage, string>;
  calendar: 'Gregorian';
  policies: Record<
    string,
    { publisher: string; basis: 'CC BY-SA 4.0' | 'Open Licence 2.0' | 'OGL 3.0' | 'Factual reference only' }
  >;
  retiredIds: string[];
  records: Person[];
};

export function publicBirth(person: Person): Birth {
  const { date, time, city, country, zone, lat, lon, precision } = person.birth;
  const place = city + ', ' + country;
  return {
    ...blank,
    name: person.name,
    date,
    time,
    place,
    site: { name: place, lat, lon, zone },
    precision: precision === 'Approximate' ? 'Approximate' : 'Exact',
  };
}

function links(items: string[]) {
  return (
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((s) => typeof s === 'string' && /^https:\/\//.test(s) && new URL(s).protocol === 'https:')
  );
}

function validReview(p: Person) {
  const r = p.review;
  if (
    r?.scope !== 'Deceased adult' ||
    !Array.isArray(r.conflicts) ||
    !['Civil', 'Unresolved'].includes(r.clock) ||
    !['Family or household', 'Delivery record', 'Civil record'].includes(r.kind) ||
    (p.grade === 'A') !== (r.kind === 'Family or household') ||
    !/^\d{4}-\d\d-\d\d$/.test(r.date) ||
    !Number.isFinite(Date.parse(r.date)) ||
    new Date(r.date).toISOString().slice(0, 10) !== r.date ||
    Date.parse(r.date) > Date.now() ||
    r.date < p.death.date
  )
    return false;
  const latestBirth = p.birth.date;
  const majority = String(Number(latestBirth.slice(0, 4)) + 18) + latestBirth.slice(4);
  const earliestDeath = p.death.date.length === 4 ? p.death.date + '-01-01' : p.death.date;
  if (earliestDeath < majority) return false;
  if (
    r.conflicts.some((c) => !['Birth clock', 'Death day', 'Death time'].includes(c)) ||
    (r.conflicts.length && !p.note.trim())
  )
    return false;
  if (r.conflicts.includes('Death day') && p.death.date.length !== 4) return false;
  if (r.conflicts.includes('Death time') && p.death.time !== null) return false;
  if (
    (r.clock === 'Unresolved') !== r.conflicts.includes('Birth clock') ||
    (r.clock === 'Unresolved' && p.status !== 'New')
  )
    return false;
  if (
    r.alternativeTimes?.length &&
    (r.clock !== 'Unresolved' ||
      !r.alternativeTimes.every(
        (t) => p.birth.sources.includes(t.source) && /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time),
      ))
  )
    return false;
  return p.status !== 'Verified' || (!r.conflicts.length && Boolean(r.independentCheck?.trim()));
}

function publishers(urls: string[]) {
  return new Set(urls.map((url) => new URL(url).hostname.replace(/^www\./, ''))).size;
}
export function checkPerson(p: Person) {
  const { birth: b, death: d } = p;
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id) ||
    !validReview(p) ||
    !p.name ||
    !p.fields?.length ||
    !Array.isArray(p.aliases) ||
    !['A', 'AA'].includes(p.grade) ||
    !stages.includes(p.status) ||
    !b.evidence ||
    !links(b.sources) ||
    !links(d.sources) ||
    !['Recorded', 'Approximate'].includes(b.precision)
  )
    return false;
  const birth = publicBirth(p);
  if (!validBirth(birth) || comparisonTime(birth) !== Date.parse(b.utc)) return false;
  if (d.personId !== p.id || !/^\d{4}(-\d{2}-\d{2})?$/.test(d.date)) return false;
  const day = d.date.length === 4 ? d.date + '-01-01' : d.date;
  if (
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day ||
    day < b.date ||
    Date.parse(day) > Date.now()
  )
    return false;
  if (
    d.registry &&
    (!d.place ||
      !/^\d{5}$/.test(d.registry.municipalityCode) ||
      !d.registry.record ||
      !d.registry.file ||
      d.date.length !== 10)
  )
    return false;
  if (p.status === 'Verified' && (publishers(b.sources) < 2 || publishers(d.sources) < 2)) return false;
  if (d.time === null) return d.zone === null && !d.timeChecks?.length;
  if (
    !d.zone ||
    d.date.length !== 10 ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time) ||
    resolveWall(d.date, d.time, d.zone).length !== 1
  )
    return false;
  // A clock time requires two distinct publishers agreeing on the same person and local instant.
  const checks = d.timeChecks ?? [];
  return (
    checks.every(
      (c) =>
        c.personId === p.id &&
        c.date === d.date &&
        c.time === d.time &&
        c.zone === d.zone &&
        d.sources.includes(c.source),
    ) && publishers(checks.map((c) => c.source)) >= 2
  );
}

export function parseCatalogue(value: unknown): Catalogue {
  const c = value as Catalogue;
  const ids = new Set<string>();
  if (
    c?.schema !== 'planets.public.v1' ||
    !Number.isInteger(c.revision) ||
    !Array.isArray(c.records) ||
    c.calendar !== 'Gregorian' ||
    !c.policies ||
    !Array.isArray(c.retiredIds) ||
    c.license !== 'CC BY-SA 4.0' ||
    c.licenseUrl !== 'https://creativecommons.org/licenses/by-sa/4.0/' ||
    !c.credit ||
    !c.license ||
    !c.grades ||
    !c.reviews
  )
    throw Error('Unrecognized catalogue');
  const retired = new Set(c.retiredIds);
  const identities = new Map<string, string>();
  for (const p of c.records) {
    if (retired.has(p.id)) throw Error('Retired public ID: ' + p.id);
    for (const url of [...p.birth.sources, ...p.death.sources]) {
      const link = new URL(url);
      const policy = c.policies[link.hostname];
      if (
        link.protocol !== 'https:' ||
        link.username ||
        link.password ||
        !policy?.publisher?.trim() ||
        !['CC BY-SA 4.0', 'Open Licence 2.0', 'OGL 3.0', 'Factual reference only'].includes(policy.basis)
      )
        throw Error('Missing publication basis: ' + p.id);
    }
    for (const label of [p.name, ...p.aliases]) {
      const identity = [normalize(label), p.birth.date, p.birth.country, normalize(p.birth.city)].join('|');
      const previous = identities.get(identity);
      if (previous && previous !== p.id) throw Error('Possible duplicate: ' + previous + ' and ' + p.id);
      identities.set(identity, p.id);
    }
    if (ids.has(p.id) || !checkPerson(p)) throw Error('Duplicate or inconsistent record: ' + p.id);
    ids.add(p.id);
  }
  return c;
}

export const cataloguePath = './research/public-charts.json';
export async function loadCatalogue(signal: AbortSignal) {
  const response = await fetch(cataloguePath, { signal, credentials: 'omit', mode: 'same-origin' });
  if (!response.ok) throw Error('Catalogue unavailable');
  return parseCatalogue(await response.json());
}
export const normalize = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
export function matchesPerson(p: Person, query: string) {
  const text = normalize(
    [p.name, ...p.aliases, ...p.fields, p.birth.city, p.birth.country, p.birth.date].join(' '),
  );
  return normalize(query)
    .split(' ')
    .every((word) => text.includes(word));
}
