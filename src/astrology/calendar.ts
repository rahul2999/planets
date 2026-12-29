import { Body, Observer, SearchAltitude, SearchRiseSet, SearchMoonPhase } from 'astronomy-engine';
import { signs } from './chart';
import {
  planets,
  stars,
  day,
  defaults,
  luminaries,
  mansion,
  norm,
  rad,
  type Sky,
  type Settings,
} from './sky';
import { localDate, type Place } from '../locations/places';
import { resolveWall } from '../locations/time';

const weekdays = ['Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara'];
const tithis = [
  'Pratipada',
  'Dwitiya',
  'Tritiya',
  'Chaturthi',
  'Panchami',
  'Shashthi',
  'Saptami',
  'Ashtami',
  'Navami',
  'Dashami',
  'Ekadashi',
  'Dwadashi',
  'Trayodashi',
  'Chaturdashi',
  'Purnima',
];
const yogas = [
  'Vishkambha',
  'Priti',
  'Ayushman',
  'Saubhagya',
  'Shobhana',
  'Atiganda',
  'Sukarma',
  'Dhriti',
  'Shula',
  'Ganda',
  'Vriddhi',
  'Dhruva',
  'Vyaghata',
  'Harshana',
  'Vajra',
  'Siddhi',
  'Vyatipata',
  'Variyana',
  'Parigha',
  'Shiva',
  'Siddha',
  'Sadhya',
  'Shubha',
  'Shukla',
  'Brahma',
  'Indra',
  'Vaidhriti',
];
const movable = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];

const lastKaranas = ['Shakuni', 'Chatushpada', 'Naga'];
export const limbNames = {
  Tithi: [
    ...tithis.map((name) => 'Shukla ' + name),
    ...tithis.slice(0, 14).map((name) => 'Krishna ' + name),
    'Krishna Amavasya',
  ],
  Nakshatra: stars,
  Yoga: yogas,
  Karana: ['Kimstughna', ...movable, ...lastKaranas],
};

export function limbs(sun: number, moon: number) {
  const separation = norm(moon - sun);
  const half = Math.floor(separation / 6);
  const lunarDay = Math.floor(half / 2);
  const star = mansion(moon);
  return {
    Tithi: limbNames.Tithi[lunarDay],
    Nakshatra: star.name,
    Yoga: yogas[Math.floor((norm(moon + sun) * 27) / 360)],
    Karana: half === 0 ? limbNames.Karana[0] : half > 56 ? lastKaranas[half - 57] : movable[(half - 1) % 7],
  };
}

export function panchang(ms: number, settings = defaults) {
  const [sun, moon] = luminaries(ms, settings);
  return limbs(sun, moon);
}

export function nextChange(ms: number, key: keyof ReturnType<typeof limbs>, settings = defaults) {
  const value = panchang(ms, settings)[key];
  let low = ms;
  let high = ms + 2 * day;
  while (high - low > 1000) {
    const mid = Math.floor((high + low) / 2);
    if (panchang(mid, settings)[key] === value) low = mid;
    else high = mid;
  }
  return high;
}

export const dateISO = (at: number) => new Date(at).toISOString().slice(0, 10);

export function solarDay(s: Sky) {
  const { site, at } = s;
  const observer = new Observer(site.lat, site.lon, 0);
  const event = (t: number, direction: number, limit: number) =>
    solarCrossing(observer, direction, new Date(t), limit, s.settings)?.date.getTime();
  const rise = event(at + 1, 1, -1.2);
  if (rise === undefined) return;
  const set = event(rise, -1, 1.1);
  const next = event(rise + 60000, 1, 1.1);
  if (set === undefined || next === undefined || set >= next || at >= next || at < rise) return;
  const daylight = at < set;
  return { rise, set, next, daylight };
}
export function solarCrossing(
  observer: Observer,
  direction: number,
  start: Date,
  days: number,
  settings: Settings,
) {
  if (settings.rise === 'True center' || settings.rise === 'True tip')
    return SearchAltitude(
      Body.Sun,
      observer,
      direction,
      start,
      days,
      settings.rise === 'True center' ? 0 : -16 / 60,
    );
  return SearchRiseSet(Body.Sun, observer, direction, start, days);
}
export function events(ms: number, site: Place, settings = defaults) {
  const date = localDate(new Date(ms), site.zone);
  // Start at local midnight so a previous evening's crossing cannot
  // obscure a second crossing late on the requested date.
  const start =
    resolveWall(dateISO(date), '00:00', site.zone)[0] ??
    resolveWall(dateISO(date), '01:00', site.zone)[0] ??
    ms;
  const observer = new Observer(site.lat, site.lon, 0);
  function crossing(body: Body, direction: number) {
    const event =
      body === Body.Sun
        ? solarCrossing(observer, direction, new Date(start), 1.2, settings)
        : SearchRiseSet(body, observer, direction, new Date(start), 1.2);
    if (event && localDate(event.date, site.zone) === date) return event.date.getTime();
  }
  return {
    Sunrise: crossing(Body.Sun, 1),
    Sunset: crossing(Body.Sun, -1),
    Moonrise: crossing(Body.Moon, 1),
    Moonset: crossing(Body.Moon, -1),
  };
}

const months = [
  'Chaitra',
  'Vaishakha',
  'Jyeshtha',
  'Ashadha',
  'Shravana',
  'Bhadrapada',
  'Ashwin',
  'Kartika',
  'Margashirsha',
  'Pausha',
  'Magha',
  'Phalguna',
];

function lunarMonth(ms: number, settings: Settings) {
  const before = SearchMoonPhase(0, new Date(ms), -32);
  const after = SearchMoonPhase(0, new Date(ms), 32);
  if (!before || !after) return 'Unavailable';
  const sign = (date: Date) => Math.floor(luminaries(+date, settings)[0] / 30);
  const first = sign(before.date);
  const delta = (sign(after.date) + 12 - first) % 12;
  if (delta > 1) return 'Two solar ingresses · check local convention';
  return (delta === 0 ? 'Adhika ' : '') + months[(first + 1) % 12];
}

export function calendar(ms: number, site: Place, settings: Settings) {
  const times = events(ms, site, settings);
  const weekday = new Date(localDate(new Date(ms), site.zone)).getUTCDay();
  const vara = weekdays[(weekday + (times.Sunrise && ms < times.Sunrise ? 6 : 0)) % 7];
  const { Sunrise, Sunset } = times;
  const horas: [string, number, number][] = [];
  const periods: [string, number, number][] = [];
  if (Sunrise !== undefined && Sunset !== undefined && Sunset > Sunrise) {
    const nextSun = solarCrossing(
      new Observer(site.lat, site.lon, 0),
      1,
      new Date(Sunset),
      1,
      settings,
    )?.date;
    const order = [0, 5, 3, 1, 6, 4, 2];
    const first = order.indexOf(weekday);
    for (let i = 0; i < (nextSun ? 24 : 12); i++) {
      const start = i < 12 ? Sunrise : Sunset;
      const finish = i < 12 ? Sunset : nextSun?.getTime();
      if (finish === undefined) break;
      const length = (finish - start) / 12;
      horas.push([
        planets[order[(first + i) % 7]],
        start + (i % 12) * length,
        start + ((i % 12) + 1) * length,
      ]);
    }
    const duration = Sunset - Sunrise;
    for (const [name, slots] of [
      ['Rahu Kalam', [7, 1, 6, 4, 5, 3, 2]],
      ['Yamaganda', [4, 3, 2, 1, 0, 6, 5]],
      ['Gulika', [6, 5, 4, 3, 2, 1, 0]],
    ] as const) {
      const start = Sunrise + (duration * slots[weekday]) / 8;
      periods.push([name, start, start + duration / 8]);
    }
    periods.push(['Abhijit', Sunrise + (duration * 7) / 15, Sunrise + (duration * 8) / 15]);
  }
  const [sun, moon] = luminaries(ms, settings);
  return {
    times,
    vara,
    periods,
    horas,
    month: lunarMonth(
      settings.month === 'Purnimanta' && norm(moon - sun) >= 180
        ? (SearchMoonPhase(0, new Date(ms), 32)?.date.getTime() ?? ms) + 60000
        : ms,
      settings,
    ),
    sun: signs[Math.floor(sun / 30)],
    moon: signs[Math.floor(moon / 30)],
    illumination: Math.round(50 * (1 - Math.cos((moon - sun) * rad))),
  };
}

export type Window = [string, number, number];

function eighths(horas: Window[], label: (weekday: number, i: number) => string): Window[] {
  if (horas.length !== 12 && horas.length !== 24) return [];
  const weekday = planets.indexOf(horas[0][0]);
  return Array.from({ length: horas.length === 24 ? 16 : 8 }, (_, i) => {
    const offset = i < 8 ? 0 : 12;
    const start = horas[offset][1];
    const length = (horas[offset + 11][2] - start) / 8;
    return [label(weekday, i), start + (i % 8) * length, start + ((i % 8) + 1) * length];
  });
}

export function choghadiya(horas: Window[]): Window[] {
  const dayOrder = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'];
  const nightOrder = ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'];
  return eighths(horas, (weekday, i) =>
    i < 8 ? dayOrder[(weekday * 3 + i) % 7] : nightOrder[(weekday * 2 + i - 8) % 7],
  );
}

// Count the fifth ruler inclusively on the same wheel at sunset.
export function kalaChakra(horas: Window[]): Window[] {
  const wheel = [0, 2, 4, 3, 5, 6, 1, 7];
  return eighths(horas, (weekday, i) => planets[wheel[(wheel.indexOf(weekday) + i + (i < 8 ? 0 : 4)) % 8]]);
}

// The hours before sunrise belong to the preceding sunrise's schedule.
export function activeHours(ms: number, site: Place, settings: Settings, today: ReturnType<typeof calendar>) {
  const previous = today.times.Sunrise !== undefined && ms < today.times.Sunrise;
  const date = dateISO(localDate(new Date(ms), site.zone) - day);
  const noon = previous && resolveWall(date, '12:00', site.zone)[0];
  const hours = noon ? calendar(noon, site, settings).horas : today.horas;
  const active = ([, start, end]: Window) => start <= ms && ms < end;
  return {
    hora: hours.find(active),
    kala: kalaChakra(hours).find(active),
    slot: choghadiya(hours).find(active),
  };
}

export function shiftDate(date: string, amount: number, unit: 'day' | 'month' | 'year') {
  const value = new Date(date);
  if (unit === 'day') value.setUTCDate(value.getUTCDate() + amount);
  else {
    const d = value.getUTCDate();
    value.setUTCDate(1);
    value.setUTCMonth(value.getUTCMonth() + amount * (unit === 'year' ? 12 : 1));
    const last = new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 0)).getUTCDate();
    value.setUTCDate(Math.min(d, last));
  }
  return dateISO(+value);
}
