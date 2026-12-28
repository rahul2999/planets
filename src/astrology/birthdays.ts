import { nextBirthday, type BirthdayMethod } from './events';
import { atSite, day, sky } from './sky';
import { birthWindow } from '../locations/time';
import type { Birth } from '../features/birth/birth';

export type BirthdayInput = Pick<Birth, 'date' | 'time' | 'end' | 'precision' | 'site' | 'settings' | 'fold'>;
export type Birthday = { index: number; kind: BirthdayMethod; at: number };
export function birthSky(b: BirthdayInput) {
  if (!b.site || b.precision === 'Unknown' || b.precision === 'Time range') return;
  const { start } = birthWindow(b, b.site);
  return sky(start, b.site, atSite(b.site, b.settings));
}
export function birthdays(entries: BirthdayInput[], after: number) {
  const rows: Birthday[] = [],
    skipped: number[] = [];
  let missing = 0;
  entries.forEach((entry, index) => {
    try {
      const data = birthSky(entry);
      if (!data) {
        skipped.push(index);
        return;
      }
      for (const kind of ['Tithi Pravesha', 'Nakshatra Pravesha'] as const) {
        const at = nextBirthday(data, kind, after);
        if (at === undefined) {
          missing++;
          continue;
        }
        rows.push({ index, kind, at });
        // The natal solar sign may contain two lunar returns.
        const again = nextBirthday(data, kind, at + day);
        if (again !== undefined && again - at < 35 * day) rows.push({ index, kind, at: again });
      }
    } catch {
      skipped.push(index);
    }
  });
  return { rows: rows.sort((a, b) => a.at - b.at), skipped, missing };
}
