import { day, difference, longitudeAt, planets, stars, type Settings } from './sky';
import { bisect } from './month';

export type CrossingQuery = { start: number; days: number; settings: Settings; planet: string };
export type Crossing = {
  at: number;
  body: string;
  label: string;
  star?: string;
  pada?: number;
  kind?: string;
  until?: number;
  active?: boolean;
  continues?: boolean;
};

// Inspect every boundary swept by the short arc. Even a single Moon step can
// cross more than one edge of a narrow interval. Endpoints belong to the
// sector on their increasing-longitude side, as in the chart.
export function sweep(
  start: number,
  end: number,
  angle: (ms: number) => number,
  edges: number[],
  visit: (at: number, edge: number, direct: boolean) => void,
) {
  let from = start;
  let first = angle(start);
  while (from < end) {
    const to = Math.min(end, from + day / 4);
    const last = angle(to);
    const arc = difference(last, first);
    const direct = arc > 0;
    for (const edge of edges) {
      const delta = difference(edge, first);
      if (direct ? delta <= 0 || delta > arc : delta > 0 || delta <= arc) continue;
      const at = bisect(from, to, (t) => difference(angle(t), edge) >= 0 === direct);
      visit(at, edge, direct);
    }
    first = last;
    from = to;
  }
}

const quarters = Array.from({ length: 108 }, (_, i) => (i * 360) / 108);
export function padaCrossings({ start, days, settings, planet }: CrossingQuery) {
  const rows: (Crossing & { star: string; pada: number })[] = [];
  planets.forEach((body, i) => {
    if (planet && body !== planet) return;
    sweep(
      start,
      start + days * day,
      (t) => longitudeAt(t, i, settings),
      quarters,
      (at, edge, direct) => {
        const right = Math.round((edge * 108) / 360);
        const left = (right + 107) % 108;
        const [before, after] = direct ? [left, right] : [right, left];
        const previous = stars[Math.floor(before / 4)],
          star = stars[Math.floor(after / 4)];
        const pada = (after % 4) + 1;
        const label =
          previous +
          ' ' +
          ((before % 4) + 1) +
          ' → ' +
          (previous === star ? '' : star + ' ') +
          pada +
          ' · ' +
          (direct ? 'Direct' : 'Retrograde');
        rows.push({ at, body, star, pada, label });
      },
    );
  });
  return rows.sort((a, b) => a.at - b.at);
}
