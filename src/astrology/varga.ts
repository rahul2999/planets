import { locate, sample, type Placement } from './chart';
import type { Division } from './divisions';
import { norm, type Sky } from './sky';

// Zero-based signs. Keep the fraction of the occupied part until display.
export function divide(longitude: number, id: Division) {
  if (id === 'D1' || id === 'Moon' || id === 'Sun') return longitude;
  const sign = Math.floor(longitude / 30);
  const odd = sign % 2 === 0;
  const within = longitude % 30;
  if (id === 'D30') {
    const limits = odd ? [0, 5, 10, 18, 25, 30] : [0, 5, 12, 20, 25, 30];
    const index = limits.findIndex((v) => within < v) - 1;
    const signs = odd ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7];
    return 30 * (signs[index] + (within - limits[index]) / (limits[index + 1] - limits[index]));
  }
  const unit = (within * Number(id.slice(1))) / 30;
  const part = Math.floor(unit);
  const destination = {
    D2: odd === (part === 0) ? 4 : 3,
    D3: sign + 4 * part,
    D4: sign + 3 * part,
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

export function chartFor(sky: Sky, id: Division) {
  const ascendant = Math.floor(
    (id === 'Sun' ? sky.longitudes[0] : id === 'Moon' ? sky.longitudes[1] : divide(sky.asc, id)) / 30,
  );
  const bodies: Placement[] = sky.longitudes.map((v, i) => {
    const angle = divide(v, id);
    const { name, symbol } = sample[i];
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
