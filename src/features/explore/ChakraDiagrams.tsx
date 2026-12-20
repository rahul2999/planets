import { useState } from 'react';
import { signs } from '../../astrology/chart';
import { align, bhadra, cells, circles, groups, tripataki, type Pattern } from '../../astrology/chakra';
import { ring, star28 } from '../../astrology/points';
import { house, signOf } from '../../astrology/analysis';
import { norm, planets, type Sky } from '../../astrology/sky';
import { Grid } from '../reports/ReportSections';
import { Choice } from './Controls';
const ord = Array.from({ length: 28 }, (_, i) => i);
const list = (a: string[]) => a.join(', ') || '—';
const short = (s: string) =>
  s
    .split(' ')
    .map((x) => x.slice(0, s.includes(' ') ? 2 : 3))
    .join('');
function rotate(pair: number[], n: number) {
  const a = (n * Math.PI) / 2;
  return [pair[0] * Math.cos(a) - pair[1] * Math.sin(a), pair[1] * Math.cos(a) + pair[0] * Math.sin(a)].map(
    Math.round,
  );
}
function polar(radius: number, n: number) {
  const a = (n * Math.PI) / 6;
  return [-radius * Math.sin(a), -radius * Math.cos(a)];
}
function position(mode: Pattern, i: number) {
  if (mode === 'Shoola') {
    const points = [
      [-24, 196],
      [-24, 151],
      [-24, 106],
      [-24, 61],
      [-73, 54],
      [-122, 43],
      [-162, 12],
      [-175, -50],
      [-181, -123],
      [-130, -67],
      [-111, -18],
      [-65, -4],
      [-36, -52],
      [-29, -114],
      [0, -185],
    ];
    const [x, y] = points[i > 14 ? 28 - i : i];
    return [i > 14 ? -x : x, y];
  }
  if (mode === 'Surya Kalanala') {
    const half = [
      [0, -191],
      [50, -191],
      [99, -151],
      [152, -107],
      [189, -51],
      [128, -51],
      [66, -51],
      [105, 0],
      [161, 15],
      [177, 79],
      [146, 135],
      [95, 104],
      [52, 56],
      [45, 145],
      [0, 195],
    ];
    const [x, y] = half[i > 14 ? 28 - i : i];
    return [i > 14 ? -x : x, y];
  }
  const quarter =
    mode === 'Kota'
      ? [
          [183, -183],
          [133, -133],
          [83, -83],
          [34, -34],
          [83, 0],
          [133, 0],
          [183, 0],
        ]
      : mode === 'Kalachakra'
        ? [
            [0, -189],
            [0, -140],
            [0, -91],
            [0, -42],
            [79, -79],
            [134, -134],
            [189, -189],
          ]
        : [
            [0, -190],
            [48, -190],
            [92, -139],
            [52, -92],
            [92, -52],
            [139, -92],
            [190, -48],
          ];
  return rotate(quarter[i % 7], Math.floor(i / 7));
}
export function StarDiagram({ mode, seed, s, natal }: { mode: Pattern; seed: number; s: Sky; natal: Sky }) {
  const [focus, choose] = useState(ring[star28(natal.longitudes[1])]);
  const slots = cells(mode, seed, s);
  const at = slots.findIndex((x) => x.name === focus),
    here = slots[at];
  return (
    <>
      <Choice label="Inspect star" items={ring} value={focus} set={choose} />
      <svg className="chakra" viewBox="-225 -225 450 450" aria-hidden="true">
        {mode === 'Kota' &&
          [34, 83, 133, 183].map((w) => (
            <rect className="brass" key={w} x={-w} y={-w} width={2 * w} height={2 * w} />
          ))}
        {mode === 'Kalachakra' &&
          [91, 189].map((w) => <rect className="brass" key={w} x={-w} y={-w} width={2 * w} height={2 * w} />)}
        {(mode === 'Kota' || mode === 'Kalachakra') && (
          <path className="grid" d="M-190 -190L190 190M190 -190L-190 190M0 -190V190M-190 0H190" />
        )}
        {mode === 'Chandra Kalanala' && (
          <>
            <circle r="132" className="brass" />
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                className="brass"
                transform={'rotate(' + a + ')'}
                d="M0 0V-193M-48 -190V-149H48V-190M-94 -139L0 0L94 -139"
              />
            ))}
          </>
        )}
        {mode === 'Shoola' && (
          <path
            className="brass"
            strokeWidth="2"
            d="M0 214V-185M-181 -123Q-183 55 0 55Q183 55 181 -123M-181 -123Q-119 5 0 5Q119 5 181 -123"
          />
        )}
        {mode === 'Surya Kalanala' && (
          <path
            className="brass"
            d="M0 -192V195M-189 -51H189M-152 -107L146 135M152 -107L-146 135M-177 79Q0 307 177 79M-51 -191H51"
          />
        )}
        {slots.map(({ name, bodies }, i) => {
          const [x, y] = position(mode, i);
          return (
            <g
              key={name}
              transform={'translate(' + x + ' ' + y + ')'}
              className={i === at ? 'picked' : bodies.length ? 'occupied' : ''}
            >
              <rect x="-22" y="-17" width="44" height="34" rx="7" />
              <text y="-7">{i + 1}</text>
              <text y="8">{short(name)}</text>
            </g>
          );
        })}
      </svg>
      <p>
        <strong>{focus}</strong> · {at + 1} · {here.part} · {list(here.bodies)}
      </p>
      <p>
        Numbers count from {ring[seed]}. Shading marks occupied stars. The dark outline marks the star under
        study.
      </p>
      <Grid
        title="Star placements"
        headers={['No.', 'Star', 'Section', 'Occupants']}
        rows={slots.map((x, k) => [String(k + 1), x.name, x.part, list(x.bodies)])}
      />
    </>
  );
}
export function Bhadra({ s }: { s: Sky }) {
  const [name, pick] = useState(ring[star28(s.longitudes[1])]);
  const items = bhadra.flat();
  const index = items.indexOf(ring.indexOf(name));
  const group = groups[Math.floor(norm(s.longitudes[1] - s.longitudes[0]) / 12) % 5];
  const p = [s.asc, ...s.longitudes].map(star28);
  const occupants = (i: number) => ['Lagna', ...planets].filter((_, k) => p[k] === i);
  return (
    <>
      <Choice label="Trace from star" value={name} set={pick} items={ring} />
      <svg className="chakra" viewBox="0 0 450 450" aria-hidden="true">
        {items.map((cell, j) => {
          const star = typeof cell === 'number';
          const x = 25 + (j % 9) * 50,
            y = 25 + Math.floor(j / 9) * 50;
          const count = star ? occupants(cell).length : 0;
          return (
            <g
              key={(star ? ring[cell] : cell) + x + y}
              className={index === j ? 'picked' : align(index, j) ? 'occupied' : ''}
              transform={'translate(' + x + ' ' + y + ')'}
            >
              <rect x="-24" y="-24" width="48" height="48" rx="3" />
              <text y={count ? -6 : 0}>{star ? short(ring[cell]) : cell}</text>
              {count > 0 && <text y="10">{count}</text>}
            </g>
          );
        })}
      </svg>
      <p>
        From {name}, highlighted rows, columns and diagonals show geometric Vedha lines. Counts include Lagna.
        The current Tithi group is {group}.
      </p>
      <Grid
        title="Tithi groups"
        headers={['Group', 'Both fortnights', 'Days']}
        rows={groups.map((g, j) => [
          g,
          [j + 1, j + 6, j + 11].join(', '),
          ['Sun · Tue', 'Mon · Wed', 'Thu', 'Fri', 'Sat'][j],
        ])}
      />
      <Grid
        title="Occupied stars"
        headers={['Star', 'Occupants', 'On line']}
        rows={ring.flatMap((r, i) =>
          occupants(i).length ? [[r, list(occupants(i)), align(index, items.indexOf(i)) ? 'Yes' : '—']] : [],
        )}
      />
    </>
  );
}
export function Sudarsana({ s }: { s: Sky }) {
  const rows = circles(s);
  const [focus, choose] = useState('1');
  return (
    <>
      <Choice label="Highlight house" items={rows.map((_, i) => String(i + 1))} value={focus} set={choose} />
      <svg className="chakra" viewBox="-225 -225 450 450" aria-hidden="true">
        {[57, 109, 161, 213].map((r) => (
          <circle className="brass" key={r} r={r} />
        ))}
        {rows.map((row, i) => {
          const [x, y] = polar(57, i + 0.5),
            [a, b] = polar(213, i + 0.5);
          return (
            <g key={signs[i]}>
              <line x1={x} y1={y} x2={a} y2={b} className="brass" />
              {row.map(({ sign, bodies }, j) => {
                const [x, y] = polar(83 + j * 52, i);
                return (
                  <g
                    key={['L', 'M', 'S'][j]}
                    className={+focus === i + 1 ? 'picked' : bodies.length ? 'occupied' : ''}
                    transform={'translate(' + x + ' ' + y + ')'}
                  >
                    <rect x="-17" y="-17" width="34" height="34" rx="9" />
                    <text y={bodies.length ? -7 : 0}>{signs[sign].slice(0, 3)}</text>
                    {bodies.length > 0 && <text y="8">{bodies.length}</text>}
                  </g>
                );
              })}
            </g>
          );
        })}
        <text>H{focus}</text>
      </svg>
      <p>
        Read outward from Lagna to Moon to Sun. House 1 is at the top. Each number counts planets in that
        sign.
      </p>
      <Grid
        title="Three references"
        headers={['House', 'Lagna', 'Moon', 'Sun']}
        rows={rows.map((row, i) => [
          String(i + 1),
          ...row.map((r) => signs[r.sign] + ' · ' + list(r.bodies)),
        ])}
      />
    </>
  );
}
export function Tripataki({ birth, s, year }: { birth: Sky; s: Sky; year: number }) {
  const asc = signOf(s.asc),
    rows = tripataki(birth, year);
  const points = ord.slice(0, 12).map((i) =>
    rotate(
      [
        [0, -170],
        [-85, -170],
        [-170, -85],
      ][i % 3],
      -Math.floor(i / 3),
    ),
  );
  const links = points.flatMap(([x, y], i) =>
    points.flatMap(([a, b], j) => {
      if (i >= j) return [];
      const diagonal = Math.abs(a - x) === Math.abs(b - y);
      return diagonal || (x === a && Math.abs(x) < 170) || (y === b && Math.abs(y) < 170)
        ? [{ x, y, a, b, i, j }]
        : [];
    }),
  );
  const h = house(rows[1].sign, asc) - 1;
  return (
    <>
      <svg className="chakra" viewBox="-225 -225 450 450" aria-hidden="true">
        {links.map((l) => (
          <line
            key={l.i + '-' + l.j}
            x1={l.x}
            x2={l.a}
            y1={l.y}
            y2={l.b}
            className={l.i === h || l.j === h ? 'marked' : 'grid'}
          />
        ))}
        {points.map(([x, y], i) => {
          const v = (i + asc) % 12;
          const bodies = rows.flatMap((p, j) => (p.sign === v ? [planets[j].slice(0, 2)] : []));
          return (
            <g
              key={signs[v]}
              transform={'translate(' + x + ' ' + y + ')'}
              className={i === h ? 'picked' : bodies.length ? 'occupied' : ''}
            >
              <rect x="-37" y="-22" width="74" height="44" rx="6" />
              <text y="-8">{signs[v].slice(0, 3)}</text>
              <text y="10">{bodies.length > 3 ? bodies.length : bodies.join(' ')}</text>
            </g>
          );
        })}
      </svg>
      <p>Annual Lagna is at the top. The darker lines meet the progressed Moon. The nodes count backwards.</p>
      <Grid
        title="Annual progressions"
        headers={['Planet', 'Birth sign', 'Cycle', 'Shift', 'Result']}
        rows={rows.map((r, j) => [
          planets[j],
          signs[signOf(birth.longitudes[j])],
          String(r.cycle),
          String(r.offset),
          signs[r.sign],
        ])}
      />
    </>
  );
}
