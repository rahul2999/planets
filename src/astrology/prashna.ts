import { signs } from './chart';
import { mansion, stars } from './sky';
import { signOf } from './placements';
import type { sphutas } from './points';

export const dehaInputs = ['Gulika', 'Mandi'] as const;
type Deha = (typeof dehaInputs)[number];
type Sphutas = Partial<ReturnType<typeof sphutas>>;
const endStar = (angle: number) => mansion(angle).index % 9 === 8;
const degrees = (v: number) => v.toFixed(4) + '°';

export function cautions(x: Sphutas, deha: Deha, birth?: number) {
  const t = x.Trisphuta,
    p = x['Prana sphuta'],
    d = x['Deha sphuta'],
    m = x['Mrityu sphuta'];
  const rows: string[][] = [];
  function add(name: string, condition: string, match: boolean | undefined, evidence: string) {
    rows.push([
      name,
      match === undefined ? 'Unavailable' : match ? 'Match' : 'No match',
      condition,
      evidence,
    ]);
  }
  function star(name: string, angle?: number) {
    add(
      name,
      'Ashlesha, Jyeshtha or Revati',
      angle === undefined ? undefined : endStar(angle),
      angle === undefined ? 'Needs Gulika' : mansion(angle).name,
    );
  }
  star('Trisphuta star', t);
  const water = 'Last ninth of Cancer, Scorpio or Pisces';
  if (t === undefined) add('Water sign', water, undefined, 'Needs Gulika');
  else {
    const sign = signOf(t);
    const part = (Math.floor((t * 3) / 10) % 9) + 1;
    add('Water sign', water, sign % 4 === 3 && part === 9, signs[sign] + ' · part ' + part + ' of 9');
  }
  star('Mrityu star', m);
  const natal = 'Mrityu in the birth star';
  if (m === undefined || birth === undefined) {
    const needs = [m === undefined ? 'Gulika' : '', birth === undefined ? 'birth star' : ''].filter(Boolean);
    add('Birth star', natal, undefined, 'Needs ' + needs.join(' and '));
  } else add('Birth star', natal, mansion(m).index === birth, mansion(m).name + ' / ' + stars[birth]);
  const rule = 'Deha or Mrityu strictly highest from Aries';
  if (m === undefined || p === undefined || d === undefined) {
    const needs = new Set(
      [m === undefined || p === undefined ? 'Gulika' : '', d === undefined ? deha : ''].filter(Boolean),
    );
    add('Longitude', rule, undefined, 'Needs ' + [...needs].join(' and '));
  } else {
    const leader = d > p && d > m ? 'Deha' : m > p && m > d ? 'Mrityu' : p > m && p > d ? 'Prana' : 'Tie';
    add(
      'Longitude',
      rule,
      leader === 'Deha' || leader === 'Mrityu',
      leader + ' · Prana ' + degrees(p) + ' · Deha ' + degrees(d) + ' · Mrityu ' + degrees(m),
    );
  }
  return rows;
}
