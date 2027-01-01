import { locate, chartBodies, type Placement } from './chart';
import type { Division } from './divisions';
import { mansion, norm, type ChartPositions } from './sky';

// A computed boundary (e.g. 30 + 30/11) can round just below an integer.
export function divisionPart(within: number, n: number) {
  const unit = (within * n) / 30;
  const rounded = Math.round(unit);
  return rounded < n && Math.abs(unit - rounded) < 1e-11 ? rounded : unit;
}

// Zero-based signs. Keep the fraction of the occupied part until display.
export function divide(longitude: number, id: Division): number {
  if (id === 'D1' || id === 'Moon' || id === 'Sun') return longitude;
  if (id === 'D81') return divide(divide(longitude, 'D9'), 'D9');
  if (id === 'D108') return divide(divide(longitude, 'D9'), 'D12');
  if (id === 'D144') return divide(divide(longitude, 'D12'), 'D12');
  const sign = Math.floor(longitude / 30);
  const odd = sign % 2 === 0;
  const within = longitude % 30;
  if (id === 'D30') {
    const limits = odd ? [0, 5, 10, 18, 25, 30] : [0, 5, 12, 20, 25, 30];
    const index = limits.findIndex((v) => within < v) - 1;
    const signs = odd ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7];
    return 30 * (signs[index] + (within - limits[index]) / (limits[index + 1] - limits[index]));
  }
  const unit = divisionPart(within, Number(id.slice(1)));
  const part = Math.floor(unit);
  const destination = {
    D2: odd === (part === 0) ? 4 : 3,
    D3: sign + 4 * part,
    D4: sign + 3 * part,
    D5: (odd ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7])[part],
    D6: (odd ? 0 : 6) + part,
    D8: [0, 8, 4][sign % 3] + part,
    D11: -sign + part,
    D7: sign + (odd ? 0 : 6) + part,
    D9: 9 * sign + part,
    D10: sign + (odd ? 0 : 8) + part,
    D12: sign + part,
    D16: (sign % 3) * 4 + part,
    D20: [0, 8, 4][sign % 3] + part,
    D24: (odd ? 4 : 3) + part,
    D27: (sign % 4) * 3 + part,
    D40: (odd ? 0 : 6) + part,
    D45: (sign % 3) * 4 + part,
    D60: sign + part,
  }[id];
  return norm(30 * (destination + (unit - part)));
}

// Use the projected longitudes before the display drops fractions of an arcminute.
export function chartNakshatras(sky: ChartPositions, id: Division) {
  const bodies = sky.longitudes.map((x) => mansion(divide(x, id)));
  const lagna = id === 'Moon' ? bodies[1] : id === 'Sun' ? bodies[0] : mansion(divide(sky.asc, id));
  return { lagna, bodies };
}

export function chartFor(sky: ChartPositions, id: Division) {
  const ascendant = Math.floor(
    (id === 'Sun' ? sky.longitudes[0] : id === 'Moon' ? sky.longitudes[1] : divide(sky.asc, id)) / 30,
  );
  const bodies: Placement[] = sky.longitudes.map((v, i) => {
    const angle = divide(v, id);
    const { name, symbol } = chartBodies[i];
    return {
      name,
      symbol,
      prompt: '',
      ...locate(Math.floor(angle * 60), ascendant),
      angle: angle - 30 * ascendant,
      retrograde: sky.speed[i] < 0,
    };
  });
  return { ascendant, bodies };
}

export const methods: Record<Division, string> = {
  D1: 'Each 30° sign occupies a house, beginning at the rising sign.',
  Moon: 'The Moon’s sign becomes the first house. Planetary degrees stay unchanged.',
  Sun: 'The Sun’s sign becomes the first house. Planetary degrees stay unchanged.',
  D2: 'Two equal halves. Odd signs start with Leo then Cancer. Even signs reverse the order.',
  D3: 'The three parts take the sign itself, the fifth and the ninth from it.',
  D4: 'Count in steps of three signs from the natal sign for the four quarters.',
  D5: 'Five equal parts follow the odd or even sequence of signs used in D30.',
  D6: 'Count six equal parts from Aries for odd signs or Libra for even signs.',
  D8: 'Start at Aries, Sagittarius or Leo for movable, fixed or dual signs.',
  D11: 'Count the natal sign number backwards from Aries, then advance one sign per part.',
  D81: 'Apply D9 twice, keeping the full position between steps.',
  D108: 'Apply D12 to the D9 longitude.',
  D144: 'Apply D12 twice.',
  D7: 'Count seven parts forward from the sign itself for odd signs or its opposite for even signs.',
  D9: 'Count nine parts forward. Movable signs start at themselves, fixed signs at the ninth and dual signs at the fifth.',
  D10: 'Count ten parts from the sign itself for odd signs or the ninth for even signs.',
  D12: 'Count twelve parts forward from the occupied sign.',
  D16: 'Start at Aries, Leo or Sagittarius for movable, fixed or dual signs and count sixteen parts.',
  D20: 'Start at Aries, Sagittarius or Leo for movable, fixed or dual signs and count twenty parts.',
  D24: 'Count twenty-four parts from Leo for odd signs and Cancer for even signs.',
  D27: 'Count twenty-seven parts from Aries, Cancer, Libra or Capricorn for fire, earth, air or water.',
  D30: 'Odd signs split at 5°, 10°, 18° and 25° into Aries, Aquarius, Sagittarius, Gemini and Libra. Even signs split at 5°, 12°, 20° and 25° into Taurus, Virgo, Pisces, Capricorn and Scorpio.',
  D40: 'Count forty parts from Aries for odd signs and Libra for even signs.',
  D45: 'Count forty-five parts from Aries, Leo or Sagittarius for movable, fixed or dual signs.',
  D60: 'Count sixty half-degree parts forward from the natal sign, wrapping every twelve parts.',
};
