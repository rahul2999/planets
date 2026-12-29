import type { Division } from './divisions';
import { divide } from './varga';
import { house, signOf } from './placements';
import { mansion, planets, type Sky } from './sky';
import { signs } from './chart';

function placements(chart: Sky, id: Division) {
  return [chart.asc, ...chart.longitudes].map((v, i) => {
    const angle = divide(v, id);
    return { name: i ? planets[i - 1] : 'Asc', angle, sign: signOf(angle), star: mansion(angle) };
  });
}
export function overlay(first: Sky, second: Sky, a: Division, b: Division, reverse: boolean) {
  const left = placements(first, a),
    right = placements(second, b);
  const origin = (reverse ? right : left)[0].sign;
  const cells = signs.map((name, i) => ({
    name,
    house: house(i, origin),
    a: left.filter((v) => v.sign === i),
    b: right.filter((v) => v.sign === i),
  }));
  return { origin, cells, left, right };
}
