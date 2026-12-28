import { dateISO, events, limbs, shiftDate } from './calendar';
import { luminaries, mansion, planets, norm, type Settings } from './sky';
import { localDate, type Place } from '../locations/places';
import { resolveWall } from '../locations/time';

const deities = [
  'Agni',
  'Brahma',
  'Gauri',
  'Ganesha',
  'Nagas',
  'Kartikeya',
  'Surya',
  'Shiva',
  'Durga',
  'Yama',
  'Vishvedevas',
  'Vishnu',
  'Kamadeva',
  'Shiva',
  'Chandra',
];
export function explain(sun: number, moon: number, weekday: number) {
  const separation = norm(moon - sun);
  const index = Math.floor(separation / 12);
  const number = (index % 15) + 1;
  const star = mansion(moon);
  const deity = index === 29 ? 'Pitris' : deities[number - 1];
  const eligible = [0, 2, 6].includes(weekday) && [2, 7, 12].includes(number);
  const yoga = !eligible
    ? undefined
    : [4, 13, 22].includes(star.index)
      ? 'Dwipushkar'
      : [2, 6, 11, 15, 20, 24].includes(star.index)
        ? 'Tripushkar'
        : undefined;
  return { deity, number, separation, star, yoga, weekday: planets[weekday], tithi: limbs(sun, moon).Tithi };
}
function sunrise(date: string, site: Place, settings: Settings) {
  const noon = resolveWall(date, '12:00', site.zone)[0];
  return noon === undefined ? undefined : events(noon, site, settings).Sunrise;
}
export function instantGuide(ms: number, site: Place, settings: Settings) {
  let date = dateISO(localDate(new Date(ms), site.zone));
  let rise = sunrise(date, site, settings);
  if (rise !== undefined && ms < rise) {
    date = shiftDate(date, -1, 'day');
    rise = sunrise(date, site, settings);
  }
  const [sun, moon] = luminaries(ms, settings);
  const selected = explain(sun, moon, new Date(date).getUTCDay());
  return { selected, date, dina: rise === undefined ? undefined : mansion(luminaries(rise, settings)[1]) };
}
export function upcomingDays(start: string, site: Place, settings: Settings) {
  const days = [];
  let missing = 0;
  for (let i = 0; i < 31; i++) {
    const date = shiftDate(start, i, 'day');
    if (date > '2100-12-31') break;
    const rise = sunrise(date, site, settings);
    if (rise === undefined) {
      missing++;
      continue;
    }
    const [sun, moon] = luminaries(rise, settings);
    days.push({ date, rise, ...explain(sun, moon, new Date(date).getUTCDay()) });
  }
  return { days, missing };
}
