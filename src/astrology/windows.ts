import { regionalSlots, type Regional } from './regional';
import { calendar, choghadiya, shiftDate, limbs, type Window } from './calendar';
import { taraBala } from './indicators';
import { house, signOf } from './placements';
import { day, luminaries, type Settings } from './sky';
import type { Place } from '../locations/places';
import { resolveWall } from '../locations/time';

export function dayWindows(hours: Window[], blocked: Window[], allowed?: Window[]) {
  const slots = choghadiya(hours);
  return slots.flatMap(([slot, a, b]) =>
    hours.flatMap(([planet, c, d]) =>
      (allowed ?? [['', c, d] as Window]).flatMap(([regional, x, y]) => {
        const from = Math.max(a, c, x);
        const to = Math.min(b, d, y);
        if (to - from < 60000) return [];
        const overlaps = blocked
          .filter(([, x, y]) => Math.min(to, y) - Math.max(from, x) > 1)
          .map(([name]) => name);
        return [{ from, to, slot, planet, regional, avoid: overlaps.length > 0, overlaps }];
      }),
    ),
  );
}

export function moonStrength(natal: number, moon: number) {
  const tara = taraBala(natal, moon);
  const chandra = house(signOf(moon), signOf(natal));
  return {
    tara: tara.name,
    group: tara.index + 1,
    chandra,
    taraMatch: [2, 4, 6, 8, 9].includes(tara.index + 1),
    chandraMatch: [1, 3, 6, 7, 10, 11].includes(chandra),
  };
}

export type Search = {
  start: string;
  end: string;
  site: Place;
  settings: Settings;
  natalMoon?: number;
  regional?: Regional;
};
export function rangeDays(start: string, end: string) {
  for (const date of [start, end]) {
    const t = Date.parse(date);
    if (
      !Number.isFinite(t) ||
      date < '1900-01-01' ||
      date > '2100-12-31' ||
      new Date(t).toISOString().slice(0, 10) !== date
    )
      return 0;
  }
  const length = 1 + (Date.parse(end) - Date.parse(start)) / day;
  return length >= 1 && length <= 90 ? length : 0;
}
export function searchWindows({ start, end, site, settings, natalMoon, regional = 'Off' }: Search) {
  const days = rangeDays(start, end);
  if (!days) throw new RangeError('Choose 1 to 90 dates from 1900 to 2100.');
  const missing: string[] = [];
  const windows = Array.from({ length: days }, (_, i) => shiftDate(start, i, 'day')).flatMap((iso) => {
    const noon = resolveWall(iso, '12:00', site.zone)[0];
    const data = noon === undefined ? undefined : calendar(noon, site, settings);
    if (!data || data.horas.length < 24) missing.push(iso);
    if (!data) return [];
    return dayWindows(
      data.horas,
      data.periods.slice(0, 3),
      regional === 'Off' ? undefined : regionalSlots(data.horas, site, settings, regional),
    ).map((window) => {
      const [sun, moon] = luminaries((window.from + window.to) / 2, settings);
      const personal = natalMoon === undefined ? undefined : moonStrength(natalMoon, moon);
      return { ...window, ...limbs(sun, moon), personal };
    });
  });
  return { windows, missing };
}
export type Matches = ReturnType<typeof searchWindows>;
