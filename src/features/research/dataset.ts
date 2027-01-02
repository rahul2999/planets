import { chartBodies, signs } from '../../astrology/chart';
import { displayPositions, mansion, sky, defaults } from '../../astrology/sky';
import { divide } from '../../astrology/varga';
import { karakas } from '../../astrology/indicators';
import type { Division } from '../../astrology/divisions';
import { publicBirth, type Catalogue, type Person } from './catalogue';

// Only published records can enter this export. A fixed profile makes results reproducible.
export function profile(person: Person, divisions: Division[] = ['D1', 'D9']) {
  const birth = publicBirth(person);
  if (!birth.site) throw Error('Missing public chart site');
  const data = sky(Date.parse(person.birth.utc), birth.site, defaults);
  const points = displayPositions(data, true);
  const seven = karakas(data),
    eight = karakas(data, true);
  return {
    id: person.id,
    name: person.name,
    fields: person.fields,
    country: person.birth.country,
    birthYear: Number(person.birth.date.slice(0, 4)),
    grade: person.grade,
    status: person.status,
    precision: person.birth.precision,
    placements: divisions.flatMap((division) => {
      const asc = Math.floor(divide(data.asc, division) / 30);
      return [...points.longitudes, points.asc].map((value, i) => {
        const lagna = i === points.longitudes.length;
        const longitude = divide(value, division);
        const sign = Math.floor(longitude / 30);
        const star = mansion(longitude);
        return {
          division,
          body: lagna ? 'Lagna' : chartBodies[i].name,
          longitude,
          sign: signs[sign],
          house: ((sign - asc + 12) % 12) + 1,
          nakshatra: star.name,
          pada: star.pada,
          lord: star.lord,
          retrograde: lagna ? null : points.speed[i] < 0,
          karaka7: seven.find((r) => r.i === i)?.code ?? null,
          karaka8: eight.find((r) => r.i === i)?.code ?? null,
        };
      });
    }),
  };
}

export function dataset(c: Catalogue, records = c.records, divisions: Division[] = ['D1', 'D9']) {
  const included = new Set(records.map((p) => p.id));
  return {
    schema: 'planets.placements.v1',
    revision: c.revision,
    license: c.license,
    licenseUrl: c.licenseUrl,
    credit: c.credit,
    source: 'public-charts.json',
    catalogueCount: c.records.length,
    awaitingReview: c.records.filter((p) => p.status === 'New').length,
    grades: c.grades,
    reviews: c.reviews,
    profile: {
      model: 'Planets 0.1 · Astronomy Engine 2.1.19',
      calendar: c.calendar,
      zodiac: defaults.zodiac,
      nodes: 'Mean',
      houses: 'Whole sign',
      divisions,
      longitudeUnit: 'degrees from Aries',
      karakas: 'D1',
      retrograde: 'D1',
    },
    guidance:
      'Join by id and revision. Count people once per condition. Exclude New. Approximate times can change placements, especially houses and divisions. Repeat counts with Recorded times only. This selected historical collection is not representative. Report associations only.',
    records: c.records
      .filter((p) => p.status !== 'New' && included.has(p.id))
      .map((p) => profile(p, divisions)),
  };
}
