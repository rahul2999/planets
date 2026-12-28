import { day, luminaries, norm, rad, type Settings } from './sky';
import { dateISO, limbNames, limbs } from './calendar';
import { localDate } from '../locations/places';
import { resolveWall } from '../locations/time';
import { signs } from './chart';
import { bisect } from './month';

type Mark = { at: number; name: string };
export function lunarGrid(month: string, zone: string, settings: Settings) {
  const [y, m] = month.split('-').map(Number);
  const start = Date.UTC(y, m - 1, 1),
    end = Date.UTC(y, m, 1);
  const groups = new Map<string, Mark[]>();
  const mark = (at: number, name: string) => {
    const date = dateISO(localDate(new Date(at), zone));
    const list = groups.get(date) ?? [];
    list.push({ at, name });
    groups.set(date, list);
  };
  function sample(t: number) {
    const [sun, moon] = luminaries(t, settings);
    const angle = norm(moon - sun);
    return [Math.floor(angle / 12), Math.floor(angle / 90), Math.floor(sun / 30)];
  }
  let before = sample(start - day);
  for (let a = start - day; a < end + day; a += day / 4) {
    const b = a + day / 4,
      after = sample(b);
    for (let i = 0; i < 3; i++) {
      if (before[i] === after[i]) continue;
      const target = after[i];
      if (i === 0 && !/Ekadashi|Amavasya|Purnima/.test(limbNames.Tithi[target])) continue;
      const at = bisect(a, b, (t) => sample(t)[i] !== before[i]);
      mark(
        at,
        i === 0
          ? limbNames.Tithi[target] + ' begins'
          : i === 1
            ? ['New Moon', 'First quarter', 'Full Moon', 'Last quarter'][target]
            : signs[target] + ' Sankranti',
      );
    }
    before = after;
  }
  return Array.from({ length: (end - start) / day }, (_, i) => {
    const date = dateISO(start + i * day),
      at = resolveWall(date, '12:00', zone)[0];
    if (at === undefined) return { date, marks: [], angle: 0, light: undefined, tithi: '' };
    const [sun, moon] = luminaries(at, settings),
      angle = norm(moon - sun);
    return {
      date,
      marks: (groups.get(date) ?? []).sort((a, b) => a.at - b.at),
      angle,
      light: Math.round(50 * (1 - Math.cos(angle * rad))),
      tithi: limbs(sun, moon).Tithi,
    };
  });
}
export type LunarDate = ReturnType<typeof lunarGrid>[number];
