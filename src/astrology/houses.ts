import { AstroTime, e_tilt } from 'astronomy-engine';
import { norm, rad, type Sky } from './sky';
export const houseSystems = ['Whole sign', 'Equal', 'Sripati'] as const;
export type System = (typeof houseSystems)[number];

export function meridian(s: Sky) {
  const theta = s.sidereal * rad;
  const eps = e_tilt(new AstroTime(new Date(s.at))).tobl * rad;
  return norm(Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(eps)) / rad - s.offset);
}

// Bhava midpoints. Trisect each arc from an angle to the next for Sripati.
export function houses(s: Sky, system: System = 'Whole sign') {
  const mc = meridian(s);
  const arc = norm(s.asc - mc);
  if (system === 'Sripati' && (arc >= 180 || arc === 0)) return [];
  const centers = Array.from({ length: 12 }, (_, i) => {
    if (system === 'Whole sign') return norm(Math.floor(s.asc / 30) * 30 + 15 + i * 30);
    if (system === 'Equal') return norm(s.asc + i * 30);
    const j = i % 6;
    return norm(s.asc + (i >= 6 ? 180 : 0) + (Math.min(j, 3) * (180 - arc) + Math.max(j - 3, 0) * arc) / 3);
  });
  return centers.map((center, i) => {
    const start = norm(center - norm(center - centers[(i + 11) % 12]) / 2);
    const end = norm(center + norm(centers[(i + 1) % 12] - center) / 2);
    return {
      center,
      start,
      end,
      number: i + 1,
      occupants: s.longitudes.flatMap((v, j) => (norm(v - start) < norm(end - start) ? [j] : [])),
    };
  });
}
