import { ring } from './points';
import { stars } from './sky';

// End points in arcseconds. Garga uses half-units, Brahma Siddhanta
// reserves the remainder after 27 mean daily motions for Abhijit.
const half = [2, 6, 9, 15, 18, 24];
const long = [4, 7, 12, 16, 21, 26];
function limits(unit: number, abhijit: number) {
  let end = 0;
  return stars.flatMap((name, i) => {
    end += unit * (half.includes(i + 1) ? 0.5 : long.includes(i + 1) ? 1.5 : 1);
    const row = { name, end: end / 3600 };
    if (i !== 20 || !abhijit) return [row];
    end += abhijit;
    return [row, { name: ring[21], end: end / 3600 }];
  });
}
const equal = stars.map((name, i) => ({ name, end: ((i + 1) * 360) / 27 }));
const inserted = [...equal];
inserted.splice(
  20,
  1,
  { name: stars[20], end: 276 + 40 / 60 },
  { name: ring[21], end: 280 + 53 / 60 + 20 / 3600 },
);
export const starSchemes = {
  'Equal 27': equal,
  'Abhijit 28': inserted,
  Garga: limits(48000, 0),
  'Brahma Siddhanta': limits(47435, 15255),
};
export function compareStars(angle: number) {
  return Object.entries(starSchemes).map(([scheme, rows]) => {
    const i = rows.findIndex((r) => angle < r.end);
    return { scheme, from: rows[i - 1]?.end ?? 0, ...rows[i] };
  });
}
export function arcText(x: number) {
  const ticks = Math.round(x * 7200);
  return (
    Math.floor(ticks / 7200) +
    '°' +
    String(Math.floor(ticks / 120) % 60).padStart(2, '0') +
    '′' +
    (ticks % 120) / 2 +
    '″'
  );
}
