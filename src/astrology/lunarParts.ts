import { norm, planets } from './sky';
import { limbs } from './calendar';
import { divisionPart, divide } from './varga';
import { signs } from './chart';
import { amsa } from './amsa';

export function lunarPart(moon: number, count: 12 | 36 | 60) {
  // Work in the complete circle so an exact star boundary always starts part one.
  const units = 27 * count;
  const raw = (norm(moon) * units) / 360;
  const i = Math.floor(raw + 1e-10) % units;
  return { count, part: 1 + (i % count), from: (i * 360) / units, to: ((i + 1) * 360) / units };
}
export const shares = ['D9', 'D12', 'D60'] as const;
export function grahaParts(longitudes: number[], anchor: number, division: (typeof shares)[number]) {
  const n = Number(division.slice(1));
  return longitudes.map((v, i) => {
    const distance = norm(v - longitudes[anchor]);
    return {
      planet: planets[i],
      distance,
      number: Math.floor(divisionPart(v % 30, n)) + 1,
      ruler: amsa(v, division),
      sign: signs[Math.floor(divide(v, division) / 30)],
      tithi: i === anchor ? 'Origin' : limbs(longitudes[anchor], v).Tithi,
    };
  });
}
