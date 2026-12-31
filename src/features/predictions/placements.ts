import { conditions, debilitationChecks } from '../../astrology/analysis';
import { signs } from '../../astrology/chart';
import { house, dignity, signOf, relative } from '../../astrology/placements';
import { difference, degrees, lords, mansion, planets, position, type Sky } from '../../astrology/sky';
import { divide } from '../../astrology/varga';
import { taraBala } from '../../astrology/indicators';
import { taraReading } from '../reading/taraReadings';
import { placementReading, tendencies } from './readings';

export function placements(data: Sky) {
  const asc = signOf(data.asc);
  const zodiac = relative(data);
  const state = conditions(data);
  const cancellations = debilitationChecks(data);
  return data.longitudes.map((angle, i) => {
    const sign = zodiac[i],
      home = house(sign, asc);
    const star = mansion(angle);
    const d9 = signOf(divide(angle, 'D9'));
    const status = dignity(i, sign);
    const combustion = !!state[i]?.combust;
    const relief = cancellations.find((row) => row.planet === i)?.checks.find((c) => c.qualifies);
    const reasons: string[] = [];
    const rising = Math.abs(difference(angle, data.asc));
    const nearby = data.longitudes.flatMap((v, j) => {
      const arc = Math.abs(difference(angle, v));
      return i !== j && arc <= 3 ? [planets[j] + ' (' + degrees(arc) + ')'] : [];
    });
    const group = zodiac.filter((s) => s === sign).length;
    if (home === 1) reasons.push('In the first house');
    if (rising <= 3) reasons.push(degrees(rising) + ' from the Ascendant');
    if (i === lords[asc]) reasons.push('Rules the rising sign');
    if (nearby.length) reasons.push('Within 3° of ' + nearby.join(', '));
    if (group >= 3) reasons.push(group + ' bodies in ' + signs[sign]);
    if (status) reasons.push(status);
    if (relief)
      reasons.push('Possible cancellation · ' + planets[relief.lord] + ' angular from Lagna or Moon');
    if (combustion)
      reasons.push('Combust · ' + degrees(Math.abs(difference(angle, data.longitudes[0]))) + ' from Sun');
    if (d9 === sign) reasons.push('Vargottama · same sign in D1 and D9');
    return {
      i,
      name: planets[i],
      home,
      sign,
      status,
      combustion,
      relief,
      star,
      tara: taraReading(taraBala(data.longitudes[1], angle).index, planets[i]),
      longitude: position(angle),
      d9: signs[d9],
      reasons,
      reading: placementReading(i, home),
      ...tendencies[i],
    };
  });
}

export function highlights(rows: ReturnType<typeof placements>) {
  return rows
    .filter((p) => p.reasons.length)
    .sort((a, b) => Number(b.home === 1) - Number(a.home === 1) || b.reasons.length - a.reasons.length);
}
