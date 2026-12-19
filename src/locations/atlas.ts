import source from './cities.txt?raw';
import { places, type Place } from './places';

const countries = new Intl.DisplayNames('en', { type: 'region' });
const countryNames = new Map<string, string>();
function clean(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const index = source
  .trim()
  .split('\n')
  .map((line) => {
    const [city, region, code, lat, lon, zone, alias] = line.split('|');
    if (!countryNames.has(code)) countryNames.set(code, countries.of(code) || code);
    const name = [city, region !== city && region, countryNames.get(code)].filter(Boolean).join(', ');
    return { name, zone, lat: +lat, lon: +lon, city: clean(city), key: clean(name), alias: clean(alias) };
  });
export const zones = [...new Set(['UTC', ...index.map((place) => place.zone)])].sort();
const aliases: Record<string, string> = {
  bangalore: 'bengaluru',
  calcutta: 'kolkata',
  bombay: 'mumbai',
  gurgaon: 'gurugram',
  nyc: 'new york city',
  'new york': 'new york city',
  madras: 'chennai',
};

export function search(query: string): Place[] {
  const term = clean(query);
  if (!term) return places;
  const alt = Object.hasOwn(aliases, term) ? aliases[term] : term;
  const exact: Place[] = [];
  const prefix: Place[] = [];
  for (const p of index) {
    if (p.key === term || p.city === term || p.city === alt || p.alias === term) exact.push(p);
    else if (prefix.length < 24 && (p.key.startsWith(term) || p.alias.startsWith(term))) prefix.push(p);
  }
  return [...exact, ...prefix].slice(0, 24).map(({ name, zone, lat, lon }) => ({ name, zone, lat, lon }));
}

export function byName(name: string) {
  return places.find((p) => p.name === name) ?? search(name).find((p) => p.name === name);
}
