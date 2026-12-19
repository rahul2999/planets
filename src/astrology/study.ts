import { dignity, house, relative, signOf } from './analysis';
import { signs } from './chart';
import { project, mapping } from './customVarga';
import type { Division } from './divisions';
import { signAspects } from './indicators';
import { weights, vimsopakaPoints, age } from './measures';
import { relationship } from './relationships';
import { day, lords, mansion, planets, type Sky } from './sky';
import { benefics, moola, solarClock } from './strength';

export const sets = {
  Shad: { D1: 6, D2: 2, D3: 4, D9: 5, D12: 2, D30: 1 },
  Sapta: { D1: 5, D2: 2, D3: 3, D7: 2.5, D9: 4.5, D12: 2, D30: 1 },
  Dasa: { D1: 3, D2: 1.5, D3: 1.5, D7: 1.5, D9: 1.5, D10: 1.5, D12: 1.5, D16: 1.5, D30: 1.5, D60: 5 },
  Shodasa: weights,
};
const parijata = 'Parijata Uttama Gopura Simhasana Paravata Devaloka Brahmaloka Sakravahana Sridhama'.split(
  ' ',
);
const titles = {
  Shad: 'Kimsuka Vyanjana Chamara Chatra Kundala'.split(' '),
  Sapta: parijata,
  Dasa: parijata,
  Shodasa:
    'Bhedaka Kusuma Nagapushpa Kanduka Kerala Kalpavriksha Chandanavana Purnachandra Uchchaihshravas Dhanvantari Suryakanta Vidruma Sakrasimhasana Goloka Srivallabha'.split(
      ' ',
    ),
};
export const relations = ['Great enemy', 'Enemy', 'Neutral', 'Friend', 'Great friend'];
export const seven = planets.slice(0, 7);
export type Basis = 'compound' | 'permanent';
export function vargaScores(s: Sky, i: number, basis: Basis = 'compound', natal = true) {
  const parts = Object.keys(weights).map((key) => {
    const id = key as keyof typeof weights;
    const d = project(s, mapping(id)),
      v = d.longitudes[i],
      sign = signOf(v),
      lord = lords[sign];
    const rel = relationship(natal ? s : d, i, lord)[basis];
    const points = vimsopakaPoints(i, lord, rel);
    const status = dignity(i, sign);
    const good = lord === i || status === 'Exalted' || moola(i, v);
    return { id, sign, lord, points, good, label: status || relations[rel + 2] };
  });
  return (Object.keys(sets) as (keyof typeof sets)[]).map((name) => {
    const set: Partial<typeof weights> = sets[name];
    const details = parts.flatMap((p) => {
      const weight = set[p.id];
      return weight ? [{ ...p, weight, value: (weight * p.points) / 20 }] : [];
    });
    const count = details.filter((p) => p.good).length;
    return {
      name,
      details,
      count,
      title: titles[name][count - 2] ?? '—',
      total: details.reduce((a, b) => a + b.value, 0),
    };
  });
}
// Tajaka friendships are defined by the distance between the two planets.
export function dwadasa(s: Sky, i: number) {
  return Array.from({ length: 12 }, (_, k) => {
    const d = project(s, mapping(('D' + (k + 1)) as Division)),
      sign = signOf(d.longitudes[i]);
    const h = house(signOf(d.longitudes[lords[sign]]), sign);
    const status = dignity(i, sign);
    if (status === 'Debilitated') return -1;
    if (status || [3, 5, 9, 11].includes(h)) return 1;
    return [1, 4, 7, 10].includes(h) ? -1 : 0;
  });
}
const activities =
  'Shayana Upaveshana Netrapani Prakashana Gamana Agamana Sabha Agama Bhojana Nrityalipsa Kautuka Nidra'.split(
    ' ',
  );
export function sayanadi(s: Sky, i: number, rise: number | undefined) {
  if (rise === undefined) return 'Unavailable';
  const a = s.longitudes[i],
    n = Math.floor(((a % 30) * 9) / 30) + 1;
  const total =
    (mansion(a).index + 1) * (i + 1) * n +
    mansion(s.longitudes[1]).index +
    1 +
    Math.floor(((s.at - rise) * 60) / day) +
    signOf(s.asc) +
    1;
  return activities[(total - 1) % 12];
}
export function states(s: Sky, d: Sky, basis: Basis, natal: boolean) {
  const p = relative(d),
    good = benefics(d),
    rise = solarClock(s)?.rise;
  return planets.map((name, i) => {
    const sign = p[i],
      lord = lords[sign],
      status = dignity(i, sign);
    const base = [name, age(s.longitudes[i]), sayanadi(s, i, rise)];
    if (i >= 7) return [...base, '—', '—'];
    const rel = relationship(natal ? s : d, i, lord)[basis];
    const alert = status === 'Debilitated' ? 'Asleep' : status ? 'Awake' : rel < 0 ? 'Asleep' : 'Dreaming';
    const moods = [
      status === 'Exalted'
        ? 'Dipta'
        : i === lord
          ? 'Swastha'
          : ['Dukhita', 'Dukhita', 'Dina', 'Shanta', 'Mudita'][2 + rel],
    ];
    if (p.some((x, j) => x === sign && j !== i && !good[j])) moods.push('Vikala');
    if (!good[lord]) moods.push('Khala');
    if (i !== 0 && p[0] === sign) moods.push('Kopa');
    return [...base, alert, moods.join(' · ')];
  });
}
const marana = [[12], [8], [7], [4, 7], [3], [6], [1], [9], [4]];
export function vulnerable(d: Sky) {
  const lagna = signOf(d.asc);
  return relative(d).map((sign, i) => {
    const h = house(sign, lagna);
    const owns = lords.flatMap((j, k) => (j === i ? [house(k, lagna)] : [])).sort((a, b) => a - b);
    return [
      planets[i],
      marana[i].includes(h) ? 'Yes' : '—',
      String(h),
      owns.join(', ') || '—',
      marana[i].join(', '),
    ];
  });
}
const helpers = [
  [6, 2, 4, 5],
  [5, 2, 6, 0],
  [0, 1, 6, 3],
  [1, 4, 5, 2],
  [6, 2, 1, 0],
  [3, 0, 4, 6],
  [5, 1, 4, 2],
];
const offsets = [
  [6, 7, 9, 11],
  [5, 9, 11, 3],
  [2, 6, 11, 12],
  [2, 4, 5, 5],
  [6, 8, 7, 12],
  [2, 6, 12, 4],
  [3, 11, 6, 7],
];
export function pachaka(d: Sky, i: number) {
  const p = relative(d);
  return ['Pachaka', 'Bodhaka', 'Karaka', 'Vedhaka'].map((role, k) => {
    const j = helpers[i][k],
      h = offsets[i][k],
      target = (p[i] + h - 1) % 12;
    return [role, planets[j], String(h), signs[target], p[j] === target ? 'Yes' : '—', signs[p[j]]];
  });
}
export function lessons(d: Sky, i: number) {
  const origin = signOf(d.longitudes[i]);
  const full = [7, ...[[], [], [4, 8], [], [5, 9], [], [3, 10]][i]];
  return signs.map((name, k) => {
    const h = house(k, origin);
    return {
      name,
      h,
      graha: full.includes(h),
      rasi: signAspects(origin).includes(name),
      argala: [2, 4, 11, 5].includes(h),
      block: [12, 10, 3, 9].includes(h),
      dignity: [
        lords[k] === i ? 'Own' : '',
        dignity(i, k).replace('Own sign', ''),
        moola(i, k * 30 + [0, 3, 0, 16, 0, 0, 0][i]) ? 'Moolatrikona' : '',
      ]
        .filter(Boolean)
        .join(' · '),
    };
  });
}
