import { bindus } from './analysis';
import { house, signOf } from './placements';
import { reductions } from './measures';
import { planets, type Sky } from './sky';

export function transitBindus(
  birth: Sky,
  live: Sky,
  body: number,
  major: number | undefined,
  raw = bindus(birth),
) {
  const sign = signOf(live.longitudes[body]);
  const row = raw[sign];
  const reduced = reductions(birth);
  const points = row.points.map((sources, i) => ({
    name: planets[i],
    sources,
    trine: reduced[i].trine[sign],
    final: reduced[i].final[sign],
  }));
  const bases = [-1, 1, major].map((index, j) => {
    if (index === undefined) return undefined;
    const origin = signOf(index === -1 ? birth.asc : birth.longitudes[index]);
    const name = index === -1 ? 'Lagna' : planets[index];
    return {
      index,
      origin,
      name,
      label: j === 2 ? 'Mahadasha · ' + name : name,
      house: house(sign, origin),
      contributes: index < 7 && body < 7 ? points[body].sources.includes(name) : undefined,
    };
  });
  return { sign: row.sign, total: row.total, points, bases };
}
