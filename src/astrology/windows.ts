import { calendar, choghadiya, shiftDate, limbs, type Window } from './calendar';
import { taraBala } from './indicators';
import { luminaries, type Settings } from './sky';
import type { Place } from '../locations/places';
import { resolveWall } from '../locations/time';

export function dayWindows(hours: Window[], blocked: Window[]) {
  const slots = choghadiya(hours);
  return slots.flatMap(([slot, a, b]) =>
    hours.flatMap(([planet, c, d]) => {
      const from = Math.max(a, c);
      const to = Math.min(b, d);
      if (to - from < 60000) return [];
      const avoid = blocked.some(([, x, y]) => Math.min(to, y) - Math.max(from, x) > 1);
      return [{ from, to, slot, planet, avoid }];
    }),
  );
}

export function weekWindows(date: string, site: Place, settings: Settings, natalMoon?: number) {
  return Array.from({ length: 7 }, (_, i) => shiftDate(date, i, 'day')).flatMap((iso) => {
    if (iso > '2100-12-31') return [];
    const noon = resolveWall(iso, '12:00', site.zone)[0];
    if (noon === undefined) return [];
    const data = calendar(noon, site, settings);
    return dayWindows(data.horas, data.periods.slice(0, 3)).map((window) => {
      const [sun, moon] = luminaries((window.from + window.to) / 2, settings);
      const tara = natalMoon === undefined ? undefined : taraBala(natalMoon, moon).name;
      return { ...window, ...limbs(sun, moon), tara };
    });
  });
}
