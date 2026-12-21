import { limbs } from './calendar';
import { kaliDays, makaranda, type Bija, type MandaMethod } from './makaranda';
import { day } from './sky';

export function traditionalLimbs(at: number, method: MandaMethod, bija: Bija) {
  const [sun, moon] = makaranda(kaliDays(at), method, bija).longitudes;
  return limbs(sun, moon);
}

// Over two days none of these divisions can complete a full circuit.
export function traditionalEnd(
  at: number,
  key: keyof ReturnType<typeof limbs>,
  method: MandaMethod,
  bija: Bija,
) {
  const name = traditionalLimbs(at, method, bija)[key];
  let low = at,
    high = at + 2 * day;
  while (high - low > 1000) {
    const mid = Math.floor((low + high) / 2);
    if (traditionalLimbs(mid, method, bija)[key] === name) low = mid;
    else high = mid;
  }
  return { name, end: high };
}
