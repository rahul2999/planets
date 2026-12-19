import { AstroTime, Observer, e_tilt } from 'astronomy-engine';
import { solarCrossing } from './calendar';
import { conditions, house, relative, signOf } from './analysis';
import { meridian } from './houses';
import { relationship } from './relationships';
import { day, difference, lords, norm, planets, rad, type Sky } from './sky';
import { divide } from './varga';
import { localDate } from '../locations/places';

const minimum = [390, 360, 300, 420, 390, 330, 300];
const seven = ['D1', 'D2', 'D3', 'D7', 'D9', 'D12', 'D30'] as const;
const sum = (items: number[]) => items.reduce((a, b) => a + b, 0);
const arc = (a: number, b: number) => Math.abs(difference(a, b));
export function moola(i: number, v: number) {
  const [sign, start, end] = [
    [4, 0, 20],
    [1, 3, 30],
    [0, 0, 12],
    [5, 16, 20],
    [8, 0, 10],
    [6, 0, 15],
    [10, 0, 20],
  ][i];
  return signOf(v) === sign && v % 30 >= start && v % 30 < end;
}
function positional(s: Sky, i: number, uchcha: number) {
  const v = s.longitudes[i];
  const vargas = seven.map((id) => {
    const angle = divide(v, id);
    const lord = lords[signOf(angle)];
    if (id === 'D1' && moola(i, v)) return 45;
    return lord === i ? 30 : [2, 4, 10, 15, 20][relationship(s, i, lord).compound + 2];
  });
  const parity = [v, divide(v, 'D9')].filter((a) => signOf(a) % 2 === Number(i === 1 || i === 5)).length * 15;
  const h = house(signOf(v), signOf(s.asc));
  const parts = {
    Uchcha: uchcha,
    Saptavargaja: sum(vargas),
    Ojhayugma: parity,
    Kendradi: [60, 30, 15][(h - 1) % 3],
    Drekkana: Math.floor((v % 30) / 10) === [0, 1, 0, 2, 0, 1, 2][i] ? 15 : 0,
  };
  return { parts, vargas, sthana: sum(Object.values(parts)) };
}

export function aspect(i: number, from: number, to: number) {
  const d = norm(to - from);
  if (d < 30 || d >= 300) return 0;
  const base =
    d < 60
      ? (d - 30) / 2
      : d < 90
        ? d - 45
        : d < 120
          ? 30 + (120 - d) / 2
          : d < 150
            ? 150 - d
            : d < 180
              ? 2 * (d - 150)
              : (300 - d) / 2;
  const sector = Math.floor(d / 30);
  const bonus =
    i === 2 && [3, 7].includes(sector)
      ? 15
      : i === 4 && [4, 8].includes(sector)
        ? 30
        : i === 6 && [2, 9].includes(sector)
          ? 45
          : 0;
  return Math.min(60, base + bonus);
}
export function benefics(s: Sky) {
  const p = relative(s);
  const waxing = norm(s.longitudes[1] - s.longitudes[0]) < 180;
  return [
    false,
    waxing,
    false,
    ![0, 2, 6, ...(waxing ? [] : [1])].some((i) => p[i] === p[3]),
    true,
    true,
    false,
  ];
}
export function drishti(s: Sky, target: number, bhava = false) {
  return benefics(s).map(
    (good, i) =>
      aspect(i, s.longitudes[i], target) * (good ? 1 : -1) * (bhava && (i === 3 || i === 4) ? 1 : 0.25),
  );
}
export function solarClock(s: Sky) {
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
  const part = daylight ? (at - rise) / (set - rise) : (at - set) / (next - set);
  const date = localDate(new Date(rise), site.zone);
  const weekday = new Date(date).getUTCDay();
  const hour = Math.floor(part * 12) + (daylight ? 0 : 12);
  const days = 714404108573 + Math.round((date - Date.UTC(1860, 0, 1)) / day);
  const ab = norm(s.longitudes[0] + s.offset) * rad;
  const tilt = e_tilt(new AstroTime(new Date(at))).tobl * rad;
  const ra = Math.atan2(Math.cos(tilt) * Math.sin(ab), Math.cos(ab)) / rad;
  return {
    rise,
    set,
    next,
    daylight,
    third: (daylight ? [3, 0, 6] : [1, 5, 2])[Math.floor(part * 3)],
    noon: 60 - arc(s.sidereal, ra) / 3,
    weekday,
    hora: (weekday + 5 * hour) % 7,
    year: (Math.floor(days / 360) * 3) % 7,
    month: (Math.floor(days / 30) * 2) % 7,
  };
}

// JPL approximate long-term mean ecliptic longitudes (Table 2a).
// The inferior planets exchange mean and fast points with the Sun.
function kendra(s: Sky, i: number) {
  const t = new AstroTime(new Date(s.at)).tt / 36525;
  const mean = (x: number, v: number) => norm(x + v * t + ((5028.796195 + 1.1054348 * t) * t) / 3600);
  const sun = mean(280.46691572, 35999.37306329);
  const planet = mean(
    [-4.56813164, 252.25166724, 34.33479152, 181.9797085, 50.07571329][i - 2],
    [19140.29934243, 149472.67486623, 3034.90371757, 58517.8156026, 1222.11494724][i - 2],
  );
  const inner = i === 3 || i === 5;
  const base = inner ? sun : planet;
  const center = base + difference(s.longitudes[i] + s.offset, base) / 2;
  return arc(inner ? planet : sun, center);
}

export function shadbala(s: Sky) {
  const clock = solarClock(s);
  if (!clock) return;
  const mc = meridian(s);
  const good = benefics(s);
  const phase = arc(s.longitudes[1], s.longitudes[0]) / 3;
  const rows = conditions(s).map(({ name, uccha, natural }, i) => {
    const v = s.longitudes[i];
    const position = positional(s, i, uccha);
    const dig = arc(v, [mc + 180, mc, mc + 180, s.asc + 180, s.asc + 180, mc, s.asc][i]) / 3;
    const dec = s.declination[i];
    const signed = i === 3 ? Math.abs(dec) : i === 1 || i === 6 ? -dec : dec;
    const ayana = Math.min(60, Math.max(0, 30 + (signed * 30) / 23.45)) * (i === 0 ? 2 : 1);
    const paksha = (good[i] ? phase : 60 - phase) * (i === 1 ? 2 : 1);
    const time = {
      Nathonnata: i === 3 ? 60 : [0, 4, 5].includes(i) ? clock.noon : 60 - clock.noon,
      Paksha: paksha,
      Tribhaga: i === 4 || i === clock.third ? 60 : 0,
      Varsha: clock.year === i ? 15 : 0,
      Masa: clock.month === i ? 30 : 0,
      Vara: clock.weekday === i ? 45 : 0,
      Hora: clock.hora === i ? 60 : 0,
      Ayana: ayana,
      Yuddha: 0,
    };
    const kala = sum(Object.values(time));
    const cheshta = i === 0 ? ayana : i === 1 ? paksha : kendra(s, i) / 3;
    const aspects = drishti(s, v);
    const drik = sum(aspects);
    const total = position.sthana + dig + kala + cheshta + natural + drik;
    const motion = Math.min(60, cheshta);
    return {
      ...position,
      i,
      name,
      dig,
      time,
      kala,
      cheshta,
      natural,
      drik,
      aspects,
      total,
      minimum: minimum[i],
      ishta: Math.sqrt(uccha * motion),
      kashta: Math.sqrt((60 - uccha) * (60 - motion)),
      wars: [] as string[],
    };
  });
  // Compare pre-war strengths so multiple encounters are order independent.
  for (let i = 2; i < 7; i++)
    for (let j = i + 1; j < 7; j++) {
      if (arc(s.longitudes[i], s.longitudes[j]) >= 1) continue;
      const delta = Math.sign(s.latitudes[i] - s.latitudes[j]) * Math.abs(rows[i].total - rows[j].total);
      rows[i].time.Yuddha += delta;
      rows[j].time.Yuddha -= delta;
      rows[i].wars.push(planets[j]);
      rows[j].wars.push(planets[i]);
    }
  return rows.map((r) => ({
    ...r,
    kala: r.kala + r.time.Yuddha,
    total: r.total + r.time.Yuddha,
    daylight: clock.daylight,
  }));
}
