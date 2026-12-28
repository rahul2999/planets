import { lords, type Sky } from './sky';
export const peakDegrees = [10, 33, 298, 165, 95, 357, 200];
export function combustionLimit(i: number, retrograde: boolean) {
  return [0, 12, 17, retrograde ? 12 : 14, 11, retrograde ? 8 : 10, 15][i] ?? 0;
}
export const exalted = [0, 1, 9, 5, 3, 11, 6];
export const signOf = (angle: number) => Math.floor(angle / 30);
export const house = (sign: number, origin: number) => ((sign + 12 - origin) % 12) + 1;
export const relative = (data: Sky) => data.longitudes.map(signOf);
export const angular = (sign: number, origin: number) => (sign - origin) % 3 === 0;

export function dignity(i: number, sign: number) {
  if (i >= 7) return '';
  if (sign === exalted[i]) return 'Exalted';
  if (sign === (exalted[i] + 6) % 12) return 'Debilitated';
  return lords[sign] === i ? 'Own sign' : '';
}
