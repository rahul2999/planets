import type { Division } from './divisions';
import { divide } from './varga';
import { house, signOf } from './placements';
import { mansion, type ChartPositions } from './sky';
import { chartBodies, signs } from './chart';

function placements(chart: ChartPositions, id: Division) {
  return [chart.asc, ...chart.longitudes].map((v, i) => {
    const angle = divide(v, id);
    return { name: i ? chartBodies[i - 1].name : 'Asc', angle, sign: signOf(angle), star: mansion(angle) };
  });
}
export function overlay(
  first: ChartPositions,
  second: ChartPositions,
  a: Division,
  b: Division,
  reverse: boolean,
) {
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
