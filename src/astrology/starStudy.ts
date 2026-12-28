import { birthStar } from './matching';
import { mansion, planets, stars, type Sky } from './sky';
import { signs } from './chart';
import { taraBala } from './indicators';
import { divide } from './varga';
import type { Division } from './divisions';
import { current, dasha, children } from './timing';
import { latta, starAspects } from './points';

const deities = [
  'Ashvins',
  'Yama',
  'Agni',
  'Prajapati',
  'Soma',
  'Rudra',
  'Aditi',
  'Brihaspati',
  'Nagas',
  'Pitris',
  'Bhaga',
  'Aryaman',
  'Savitar',
  'Tvashtar',
  'Vayu',
  'Indra and Agni',
  'Mitra',
  'Indra',
  'Nirriti',
  'Apas',
  'Vishvedevas',
  'Vishnu',
  'Vasus',
  'Varuna',
  'Aja Ekapad',
  'Ahir Budhnya',
  'Pushan',
];
export const starGuide = stars.map((name, index) => {
  const padas = Array.from({ length: 4 }, (_, i) => {
    const angle = ((index * 4 + i + 0.5) * 360) / 108;
    return { syllable: birthStar(angle).syllable, navamsha: signs[Math.floor(divide(angle, 'D9') / 30)] };
  });
  const center = ((index + 0.5) * 360) / 27;
  const { yoni, gana, nadi } = birthStar(center);
  return { name, index, padas, yoni, gana, nadi, deity: deities[index], lord: mansion(center).lord };
});
export function grahaTaras(origins: number[], moon: number) {
  return origins.map((x, i) => ({ planet: planets[i], star: mansion(x).name, ...taraBala(x, moon) }));
}
export function starContext(natal: Sky, live: Sky, planet: number, division: Division) {
  const major = current(live.at, dasha(natal.at, natal.longitudes[1], natal.settings.year));
  const sub = major && current(live.at, children(major));
  const periods = live.at < natal.at ? [] : [major, sub].flatMap((p) => (p ? [planets[p.lord]] : []));
  const placements = (
    [
      ['D1', natal.longitudes[planet]],
      [division, divide(natal.longitudes[planet], division)],
      ['Transit', live.longitudes[planet]],
    ] as const
  )
    .filter(([label], i) => i !== 1 || label !== 'D1')
    .map(([label, angle]) => {
      const star = mansion(angle);
      return {
        label,
        star,
        contacts: live.longitudes.flatMap((v, i) => (mansion(v).index === star.index ? [planets[i]] : [])),
        hits: periods.flatMap((ruler, i) => (ruler === star.lord ? [i ? 'Sub' : 'Major'] : [])),
        latta: latta(star.index, planet),
        aspects: starAspects(star.index, planet),
      };
    });
  return { placements, periods };
}
