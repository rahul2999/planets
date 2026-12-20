import { Matching } from './Matching';
import { ComparisonCharts } from './ComparisonCharts';
import { BirthForm } from '../birth/Home';
import { blank } from '../birth/birth';
import { useState } from 'react';
import { describeBirth, type Birth } from '../birth/birth';
import type { RecordEntry } from '../library/library';
import { comparisonTime } from './comparison';
import { combinations } from '../../astrology/analysis';
import { taraBala } from '../../astrology/indicators';
import { signs } from '../../astrology/chart';
import { lords, mansion, planets, sky, type Sky } from '../../astrology/sky';
import { dasha } from '../../astrology/timing';
import { chartFor } from '../../astrology/varga';

function profile(data: Sky) {
  const d1 = chartFor(data, 'D1');
  const d9 = chartFor(data, 'D9');
  const star = mansion(data.longitudes[1]);
  const seventh = (d1.ascendant + 6) % 12;
  return [
    ['Lagna', signs[d1.ascendant]],
    ['Moon', d1.bodies[1].sign],
    ['Nakshatra', star.name + ' · ' + star.pada],
    ['Seventh house', signs[seventh]],
    ['Seventh lord', planets[lords[seventh]] + ' in H' + d1.bodies[lords[seventh]].house],
    ['Manglik', combinations(data).find(([name]) => name === 'Manglik')?.[1] ? 'Yes' : 'No'],
    ['D9 Lagna', signs[d9.ascendant]],
    ...planets.map((name, i) => [name + ' · D1 / D9', d1.bodies[i].sign + ' / ' + d9.bodies[i].sign]),
  ];
}

function Pair({ first, second }: { first: Sky; second: Sky }) {
  const a = profile(first);
  const b = profile(second);
  const periods = (s: Sky) => dasha(s.at, s.longitudes[1], s.settings.year);
  const endOfWindow = Math.min(first.at, second.at) + 120 * (first.settings.year ?? 365.25) * 86400000;
  const date = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const overlap = periods(first).flatMap((x) =>
    periods(second).flatMap((y) => {
      const start = Math.max(first.at, second.at, x.start, y.start);
      const end = Math.min(x.end, y.end, endOfWindow);
      return start < end
        ? [
            <div key={start}>
              <dt>
                {planets[x.lord]} / {planets[y.lord]}
              </dt>
              <dd>
                {date(start)} – {date(end)}
              </dd>
            </div>,
          ]
        : [];
    }),
  );
  return (
    <>
      <Matching first={first} second={second} />
      <h3>Placements and timing</h3>
      <p>
        Both charts use {first.settings.zodiac}. Manglik checks Mars in houses 1, 2, 4, 7, 8 or 12 from Lagna.
        These placements alone cannot judge a relationship.
      </p>
      <p>
        Tara Bala from the first chart to the second ·{' '}
        <strong>{taraBala(first.longitudes[1], second.longitudes[1]).name}</strong>. In reverse ·{' '}
        <strong>{taraBala(second.longitudes[1], first.longitudes[1]).name}</strong>.
      </p>
      <table className="pair">
        <thead>
          <tr>
            <th>Placement</th>
            <th>First chart</th>
            <th>Second chart</th>
          </tr>
        </thead>
        <tbody>
          {a.map(([label, value], i) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
              <td>{b[i][1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <details>
        <summary>Overlapping Mahadashas</summary>
        <p>
          Periods follow the chart order above. Dates in UTC cover the shared part of both 120-year cycles.
        </p>
        {overlap.length ? <dl>{overlap}</dl> : <p>No shared dates.</p>}
      </details>
    </>
  );
}

export function calculate(birth: Birth, data: Sky) {
  const at = comparisonTime(birth);
  if (at !== undefined && birth.site) return sky(at, birth.site, data.settings);
}

export function Compare({
  birth,
  id,
  setId,
  data,
  entries,
  hidden,
  manual,
  setManual,
}: {
  birth: Birth;
  id: string;
  setId: (id: string) => void;
  data: Sky;
  entries: RecordEntry[];
  hidden: boolean;
  manual: Birth | null;
  setManual: (b: Birth | null) => void;
}) {
  const [draft, setDraft] = useState<Birth>(manual ?? blank);

  const other = id ? entries.find((e) => e.id === id)?.birth : manual;
  const second = other && calculate(other, data);
  return (
    <section className="panel report">
      <h2>Compare charts</h2>
      {entries.length > 0 && (
        <label>
          Other chart
          <select value={id} onChange={(e) => setId(e.target.value)}>
            <option value="">
              {manual
                ? hidden
                  ? 'Entered birth'
                  : manual.name || describeBirth(manual)
                : 'Enter another birth'}
            </option>
            {entries.map((e, i) => (
              <option key={e.id} value={e.id}>
                {hidden ? 'Chart ' + (i + 1) : e.birth.name + ' ' + describeBirth(e.birth)}
              </option>
            ))}
          </select>
        </label>
      )}
      {!id && !(manual && hidden) && (
        <details className="composer second-birth" open={!manual}>
          <summary>{manual ? 'Edit second birth' : 'Enter another birth'}</summary>
          <BirthForm
            compare
            birth={{ ...draft, settings: data.settings }}
            update={(value) => {
              setDraft(value);
              setManual(null);
            }}
            preview={setManual}
          />
        </details>
      )}
      {other?.precision === 'Approximate' && (
        <p>The other chart has an approximate birth time. Houses and divisions may change.</p>
      )}
      {second && other ? (
        <>
          <ComparisonCharts first={data} second={second} births={[birth, other]} hidden={hidden} />
          <Pair first={data} second={second} />
        </>
      ) : (
        other && <p>Choose a record with a single birth time and a confirmed location.</p>
      )}
    </section>
  );
}
