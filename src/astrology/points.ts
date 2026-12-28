import { bhriguBindu } from './sensitive';
import { signOf } from './analysis';
import { day, horizon, longitudeAt, lords, mansion, norm, stars, cycle, planets, type Sky } from './sky';
import { solarClock } from './strength';
import { localDate } from '../locations/places';
import { resolveWall } from '../locations/time';
import { dateISO } from './calendar';

export type Clock = 'Sunrise' | '06:00 mean solar' | '06:00 civil';
export function timeParts(s: Sky, clock: Clock) {
  const { at, site } = s;
  const delta = (site.lon * day) / 360;
  const civil = localDate(new Date(at), site.zone);
  const mean = Math.floor((at + delta) / day - 0.25) * day + day / 4 - delta;
  const wall = (d: number) => resolveWall(dateISO(civil + d * day), '06:00', site.zone)[0];
  const offset = at < wall(0) ? -1 : 0;
  const start = clock === '06:00 civil' ? wall(offset) : mean;
  const bounds =
    clock === 'Sunrise'
      ? solarClock(s)
      : {
          rise: start,
          set: start + day / 2,
          next: clock === '06:00 civil' ? wall(offset + 1) : start + day,
          weekday: new Date(clock === '06:00 civil' ? civil + offset * day : mean + delta).getUTCDay(),
        };
  if (!bounds || !Number.isFinite(bounds.next) || !Number.isFinite(bounds.rise)) return;
  const { rise, set, next, weekday } = bounds;
  const light = at < set,
    begin = light ? rise : set,
    end = light ? set : next;
  const fraction = (at - begin) / (end - begin);
  const portion = (lord: number) => (lord === 7 ? 7 : (lord + 7 - weekday + (light ? 0 : 3)) % 7);
  const asc = (slot: number, phase: number) =>
    horizon(Math.round(begin + ((slot + phase) * (end - begin)) / 8), site, s.settings).asc;
  const hour = fraction * 12 + (light ? 0 : 12);
  const kala = Math.floor(fraction * 8);
  return {
    rise,
    weekday,
    hour,
    part: Math.floor(hour * 12) % 12,
    hora: (weekday + 5 * Math.floor(hour)) % 7,
    kaala: kala === 7 ? undefined : (weekday + kala + (light ? 0 : 4)) % 7,
    asc,
    portion,
  };
}
export function varnada(lagna: number, hora: number) {
  const count = (s: number) => (s % 2 === 0 ? s + 1 : 12 - s);
  const x = count(lagna),
    y = count(hora);
  const n = (x % 2 === y % 2 ? x + y : Math.abs(x - y)) % 12 || 12;
  return n % 2 === 1 ? n - 1 : 12 - n;
}
export function sphutas(asc: number, sun: number, moon: number, g: number, deha = g) {
  return {
    'Prana sphuta': norm(5 * asc + g),
    'Deha sphuta': norm(8 * moon + deha),
    'Mrityu sphuta': norm(7 * g + sun),
    Trisphuta: norm(asc + moon + g),
  };
}
export const vyatipataMethods = ['Reflection', 'Add 53°20′'] as const;
export type Vyatipata = (typeof vyatipataMethods)[number];
export function solarPoints(sun: number, method: Vyatipata) {
  const dhuma = norm(sun + 400 / 3);
  const reflected = method === 'Reflection';
  const vyati = norm(reflected ? -dhuma : dhuma + 160 / 3);
  const parivesha = norm(vyati + 180);
  const chapa = norm(reflected ? -parivesha : parivesha - 160 / 3);
  return {
    Dhuma: dhuma,
    Vyatipata: vyati,
    Parivesha: parivesha,
    Indrachapa: chapa,
    Upaketu: norm(chapa + 50 / 3),
  };
}
export function points(
  s: Sky,
  clock: Clock = 'Sunrise',
  gulika = 6,
  mandi = 6,
  phase = 0,
  mPhase = 0.5,
  other = 0,
  method: Vyatipata = 'Reflection',
  deha: 'Gulika' | 'Mandi' = 'Gulika',
) {
  const [sun, moon] = s.longitudes,
    rahu = s.longitudes[7],
    a = s.asc;
  const yogi = norm(sun + moon + 280 / 3);
  const ninth = (x: number) => [30, 16, 6, 8, 10, 12, 1][lords[(signOf(x) + 8) % 12]];
  const indu = norm(30 * (signOf(moon) + ((ninth(a) + ninth(moon) + 11) % 12)) + (moon % 30));
  const angles: Record<string, number> = {
    'Sree Lagna': norm(a + moon * 27),
    'Indu Lagna': indu,
    Kunda: norm(a * 81),
    'Bhrigu Bindu': bhriguBindu(moon, rahu),
    ...solarPoints(sun, method),
    Yogi: yogi,
    Avayogi: norm(yogi + 560 / 3),
  };
  const time = timeParts(s, clock);
  if (time) {
    const minutes = (s.at - time.rise) / 60000,
      sunrise = longitudeAt(time.rise, 0, s.settings);
    const g = time.asc(time.portion(gulika), phase);
    const m = time.asc(time.portion(mandi), mPhase);
    Object.assign(angles, {
      'Bhava Lagna': norm(sunrise + minutes / 4),
      'Hora Lagna': norm(sunrise + minutes / 2),
      'Ghati Lagna': norm(sunrise + minutes * 1.25),
      'Vighati Lagna': norm(sunrise + minutes * 15),
      'Pranapada Lagna': norm(sun + minutes * 5 + [0, 240, 120][signOf(sun) % 3]),
      Gulika: g,
      Mandi: m,
      Kala: time.asc(time.portion(0), other),
      Mrityu: time.asc(time.portion(2), other),
      Arthaprahara: time.asc(time.portion(3), other),
      Yamaghantaka: time.asc(time.portion(4), other),
      ...sphutas(a, sun, moon, g, deha === 'Mandi' ? m : g),
    });
  }
  return angles;
}
// Count from the occupied star as one, using the same 27-star scheme in both views.
const aspects = [
  [14, 15],
  [14, 15],
  [1, 3, 7, 8, 15],
  [1, 15],
  [10, 15, 19],
  [1, 15],
  [3, 5, 15, 19],
];

export function starAspects(index: number, planet: number) {
  return aspects[planet]?.map((k) => stars[(index + k - 1) % 27]) ?? [];
}

export const latta = (index: number, i: number) =>
  stars[(index + [11, -21, 2, -6, 5, -4, 7, -8, -8][i] + 27) % 27];
export const ring = [...stars.slice(0, 21), 'Abhijit', ...stars.slice(21)];
export function star28(x: number) {
  return x >= 276 + 40 / 60 && x < 280 + 53 / 60 + 20 / 3600 ? 21 : ring.indexOf(mansion(x).name);
}
export function specialStars(x: number) {
  const index = star28(x);
  return [1, 10, 16, 18, 19, 23, 26, 27, 28].map((i) => ring[(index + i - 1) % 28]);
}
export function taraRows(s: Sky, origin: number) {
  const start = mansion(origin).index;
  return s.longitudes.map((x, i) => {
    const r = mansion(x);
    const label = (n: number) =>
      ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyak', 'Sadhana', 'Naidhana', 'Mitra', 'Parama Mitra'][
        (n + 27 - start) % 9
      ];
    return [
      planets[i],
      r.name,
      label(r.index),
      label(cycle.indexOf(i)),
      latta(r.index, i),
      starAspects(r.index, i).join(', ') || '—',
    ];
  });
}
