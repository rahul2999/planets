import { karakas } from '../../astrology/indicators';
import { mansion, planets, sky, type Sky } from '../../astrology/sky';
import { divide } from '../../astrology/varga';
import type { Division } from '../../astrology/divisions';
import { blank, type Birth } from '../birth/birth';
import { comparisonTime } from '../reading/comparison';

export const practice: Birth[] = [
  {
    ...blank,
    name: 'Practice A',
    date: '2000-01-01',
    time: '17:30',
    place: 'New Delhi',
    site: { name: 'New Delhi', zone: 'Asia/Kolkata', lat: 28.61, lon: 77.21 },
  },
  {
    ...blank,
    name: 'Practice B',
    date: '1998-02-03',
    time: '11:42',
    place: 'London',
    site: { name: 'London', zone: 'Europe/London', lat: 51.51, lon: -0.13 },
  },
  {
    ...blank,
    name: 'Practice C',
    date: '1984-09-10',
    time: '08:16',
    place: 'Tokyo',
    site: { name: 'Tokyo', zone: 'Asia/Tokyo', lat: 35.68, lon: 139.69 },
  },
];

export type ResearchQuery = {
  eight: boolean;
  role: string;
  body: string;
  star: string;
  pada: string;
  division: Division;
};
export const initialQuery: ResearchQuery = {
  eight: false,
  role: 'Any',
  body: 'Any',
  star: 'Any',
  pada: 'Any',
  division: 'D1',
};
const cache = new WeakMap<Birth, Sky>();
export function researchSky(birth: Birth) {
  const stored = cache.get(birth);
  if (stored) return stored;
  const at = comparisonTime(birth);
  if (!birth.site || at === undefined) return;
  const data = sky(at, birth.site, birth.settings);
  cache.set(birth, data);
  return data;
}

export function matchingPlacements(data: Sky, q: ResearchQuery) {
  const roles = karakas(data, q.eight);
  return data.longitudes.flatMap((v, i) => {
    const role = roles.find((r) => r.i === i);
    if ((q.role !== 'Any' && q.role !== role?.code) || (q.body !== 'Any' && q.body !== planets[i])) return [];
    const angle = divide(v, q.division);
    const star = mansion(angle);
    if ((q.star !== 'Any' && q.star !== star.name) || (q.pada !== 'Any' && q.pada !== String(star.pada)))
      return [];
    return [{ planet: planets[i], role, angle, star }];
  });
}
