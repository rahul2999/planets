import { AstroTime, e_tilt } from 'astronomy-engine';
import { norm, rad, type Sky } from './sky';
export const houseSystems = [
  'Whole sign',
  'Equal',
  'Nine Padas',
  'Sripati',
  'Porphyry',
  'Placidus',
  'Koch',
  'Regiomontanus',
  'Campanus',
  'Axial rotation',
  'Polich/Page',
  'Alcabitius',
] as const;
export type System = (typeof houseSystems)[number];

export function meridian(s: Sky) {
  const theta = s.sidereal * rad;
  const eps = e_tilt(new AstroTime(new Date(s.at))).tobl * rad;
  return norm(Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(eps)) / rad - s.offset);
}

export function defaultAnchor(system: System = 'Whole sign') {
  return system === 'Sripati' || system === 'Equal' ? 'Middle' : 'Start';
}
function quadrants(s: Sky, system: System) {
  const e = e_tilt(new AstroTime(new Date(s.at))).tobl * rad;
  const t = s.sidereal,
    phi = s.site.lat * rad,
    tan = Math.tan(phi),
    ce = Math.cos(e),
    se = Math.sin(e);
  const mc = meridian(s),
    arc = norm(s.asc - mc);
  if (system !== 'Axial rotation' && (arc >= 180 || arc === 0)) return [];
  const project = (a: number, p = 0) =>
    norm(Math.atan2(Math.sin(a * rad), Math.cos(a * rad) * ce - p * se) / rad - s.offset);
  const ad = (x: number) => Math.asin(tan * Math.tan(Math.asin(Math.sin((x + s.offset) * rad) * se))) / rad;
  const semi = 90 + ad(s.asc);
  const seq = Array.from({ length: 6 }, (_, j) => {
    const a = t + j * 30,
      alpha = j * 30 * rad;
    if (system === 'Axial rotation') return project(a);
    if (j === 0) return mc;
    if (j === 3) return s.asc;
    const f = j <= 3 ? j / 3 : (6 - j) / 3;
    switch (system) {
      case 'Placidus': {
        // Solve for the ecliptic point whose own semi-arc is divided in thirds.
        let x = project(a);
        for (let k = 0; k < 60; k++) {
          const y = project(a + f * ad(x));
          if (Math.abs(y - x) < 1e-9) return y;
          x = y;
        }
        return Number.NaN;
      }
      case 'Koch':
        return project(t + 90 + ((j - 3) * (90 + ad(mc))) / 3, tan);
      case 'Alcabitius':
        return project(t + (j < 3 ? f * semi : 180 - f * (180 - semi)));
      case 'Polich/Page':
        return project(a, tan * f);
      case 'Regiomontanus':
        return project(a, tan * Math.sin(alpha));
      case 'Campanus': {
        const angle = Math.atan2(Math.sin(alpha) * Math.cos(phi), Math.cos(alpha));
        return project(t + angle / rad, tan * Math.sin(angle));
      }
      default:
        return norm(mc + (j < 3 ? arc * f : 180 - (180 - arc) * f));
    }
  });
  if (seq.some((x) => !Number.isFinite(x))) return [];
  const points = seq.concat(seq.map((x) => norm(x + 180)));
  return points.slice(3).concat(points.slice(0, 3));
}
export function houses(
  s: Sky,
  system: System = 'Whole sign',
  anchor: 'Start' | 'Middle' = defaultAnchor(system),
  ref: 'Lagna' | 'Moon' | 'Sun' = 'Lagna',
) {
  const origin = ref === 'Lagna' ? s.asc : s.longitudes[ref === 'Moon' ? 1 : 0];
  const direct = system === 'Whole sign' || system === 'Equal' || system === 'Nine Padas';
  const base =
    system === 'Whole sign'
      ? Math.floor(origin / 30) * 30
      : system === 'Nine Padas'
        ? ((Math.floor(origin * 0.3) + (anchor === 'Middle' ? 0.5 : 0)) * 10) / 3
        : origin;
  const raw = direct ? Array.from({ length: 12 }, (_, i) => norm(base + i * 30)) : quadrants(s, system);
  if (!raw.length) return [];
  const points = raw.map((x) => norm(x + (direct || ref === 'Lagna' ? 0 : origin - raw[0])));
  const span = points.map((x, i) => norm(points[(i + 1) % 12] - x));
  if (span.some((v) => !(v > 0 && v < 180)) || Math.abs(span.reduce((a, b) => a + b, 0) - 360) > 1e-6)
    return [];
  const starts = anchor === 'Start' || system === 'Whole sign';
  const centers = points.map((x, i) => (starts ? norm(x + span[i] / 2) : x));
  return centers.map((center, i) => {
    const start = starts ? points[i] : norm(center - span[(i + 11) % 12] / 2);
    const end = starts ? points[(i + 1) % 12] : norm(center + span[i] / 2);
    return {
      center,
      start,
      end,
      number: i + 1,
      occupants: s.longitudes.flatMap((v, j) => (norm(v - start) < norm(end - start) ? [j] : [])),
    };
  });
}

export function chartHouses(s: Sky, longitudes = s.longitudes) {
  return houses({ ...s, longitudes }, s.settings.houses, s.settings.anchor, s.settings.reference);
}
