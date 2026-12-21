import { tabularManda } from './manda';
import { day, difference, norm, rad } from './sky';

// Surya Siddhanta I.29–44. The Sun's mean position is also the
// mean longitude of the two interior planets in this construction.
export type MandaMethod = 'Tables' | 'Epicycles';
const days = 1577917828;
const revolutions = [4320000, 57753336, 2296832, 17937060, 364220, 7022376, 146568];
const apses = [387, 0, 204, 368, 900, 535, 39];
// Peripheries at the ends of even and odd quadrants (II.34–38).
const manda = [
  [14, 14 - 1 / 3],
  [32, 32 - 1 / 3],
  [75, 72],
  [30, 28],
  [33, 32],
  [12, 11],
  [49, 48],
];
const sighra = [
  [235, 232],
  [133, 132],
  [70, 72],
  [262, 260],
  [39, 40],
];
const revolution = (n: number, elapsed: number) => norm((360 * n * elapsed) / days);
export function kaliDays(ms: number) {
  return ms / day + 2440587.5 - 588465.5 + (75 + 46 / 60) / 360;
}

// Build one-degree entries analytically, then interpolate the adjacent
// entries. No printed almanac's local corrections are applied.
function equation(angle: number, dimensions: number[], fast = false, units = 60) {
  const [even, odd] = dimensions;
  function entry(deg: number) {
    const s = Math.sin(deg * rad);
    const ratio = (even + (odd - even) * Math.abs(s)) / 360;
    const arc = fast ? Math.atan2(ratio * s, 1 + ratio * Math.cos(deg * rad)) : Math.asin(ratio * s);
    return Math.round((arc / rad) * units) / units;
  }
  const x = norm(angle),
    a = Math.floor(x);
  return entry(a) + (entry(a + 1) - entry(a)) * (x - a);
}
export function traditionalPlace(
  i: number,
  mean: number,
  apogee: number,
  fast: number,
  method: MandaMethod = 'Epicycles',
) {
  const half = i < 2 ? 0 : equation(fast - mean, sighra[i - 2], true) / 2;
  const argument = apogee - (mean + half);
  const slow =
    method === 'Tables' && i >= 2
      ? tabularManda(i, argument)
      : equation(argument, manda[i], false, method === 'Tables' ? 3600 : 60);
  const last = i < 2 ? 0 : equation(fast - (mean + slow), sighra[i - 2], true);
  return { mean, half, slow, last, longitude: norm(mean + slow + last) };
}
export function makaranda(elapsed: number, method: MandaMethod = 'Epicycles') {
  const raw = revolutions.map((n) => revolution(n, elapsed));
  const rows = raw.map((v, i) => {
    const inner = i === 3 || i === 5;
    const apogee =
      i === 1
        ? norm(90 + revolution(488203, elapsed))
        : norm(360 * apses[i] * (1955880000 / 4320000000 + elapsed / (days * 1000)));
    return traditionalPlace(i, inner ? raw[0] : v, apogee, inner ? v : raw[0], method);
  });
  const ketu = revolution(-232238, elapsed);
  return { rows, longitudes: [...rows.map((r) => r.longitude), norm(ketu + 180), ketu] };
}
export function historicalLongitudes(ms: number, method: MandaMethod = 'Epicycles') {
  const elapsed = kaliDays(ms);
  const result = makaranda(elapsed, method);
  const before = makaranda(elapsed - 1 / 48, method).longitudes;
  const after = makaranda(elapsed + 1 / 48, method).longitudes;
  return { ...result, elapsed, speed: after.map((v, i) => difference(v, before[i]) * 24) };
}
