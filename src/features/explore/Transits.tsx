import { useState, useMemo } from 'react';
import { moving, murthi } from '../../astrology/gochar';
import { mapping, project } from '../../astrology/customVarga';
import { signOf, bindus } from '../../astrology/analysis';
import { signs } from '../../astrology/chart';
import { sky, planets, type Sky } from '../../astrology/sky';
import { dateISO } from '../../astrology/calendar';
import type { Division } from '../../astrology/divisions';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { Grid } from '../reports/ReportSections';
import { Choice, Varga } from './Controls';

function Overlay({ a, b }: { a: Sky; b: Sky }) {
  const names = (s: Sky, i: number) =>
    [s.asc, ...s.longitudes]
      .flatMap((x, j) => (signOf(x) === i ? [j === 0 ? 'As' : planets[j - 1].slice(0, 2)] : []))
      .join(' ') || '—';
  return (
    <div className="overlay-signs">
      <div className="overlay-key">
        Birth<strong>Transit</strong>
      </div>
      {[11, 0, 1, 2, 10, 3, 9, 4, 8, 7, 6, 5].map((i) => (
        <div key={i}>
          <small>{signs[i].slice(0, 3)}</small>
          {names(a, i)}
          <strong>{names(b, i)}</strong>
        </div>
      ))}
    </div>
  );
}
const metrics = ['BAV', 'SAV', 'Kakshya', 'Tara', 'Vedha', 'From Moon', 'From Lagna'];
export function Transits({ data: s }: { data: Sky }) {
  const [birth, set] = useState<Division>('D1'),
    [transit, change] = useState<Division>('D1');
  const [date, pick] = useState(dateISO(localDate(new Date(), s.site.zone)));
  const [planet, select] = useState('Moon'),
    [metric, setMetric] = useState('BAV');
  const i = planets.indexOf(planet);
  const a = useMemo(() => project(s, mapping(birth)), [s, birth]);
  const at = resolveWall(date, '12:00', s.site.zone)[0];
  const matrix = useMemo(() => bindus(a), [a]);
  const month = date.slice(0, 7);
  const dates = useMemo(() => {
    if (!month || month < '1900-01' || month > '2100-12') return [];
    const [year, m] = month.split('-').map(Number);
    return Array.from({ length: new Date(Date.UTC(year, m, 0)).getUTCDate() }, (_, k) => {
      const iso = dateISO(Date.UTC(year, m - 1, k + 1)),
        t = resolveWall(iso, '12:00', s.site.zone)[0];
      if (t === undefined) return undefined;
      const b = project(sky(t, s.site, s.settings), mapping(transit));
      return { iso, b, rows: moving(a, b, matrix) };
    });
  }, [month, s, a, matrix, transit]);
  const current = dates.find((r) => r?.iso === date);
  const metals = useMemo(() => (at === undefined ? [] : planets.map((_, j) => murthi(s, at, j))), [s, at]);
  return (
    <section className="panel report">
      <h2>Gochar calendar</h2>
      <div className="fields">
        <Varga label="Birth division" value={birth} set={set} />
        <Varga label="Transit division" value={transit} set={change} />
        <label>
          Transit day
          <input
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={date}
            onChange={(e) => pick(e.target.value)}
          />
        </label>
        <Choice label="Track planet" items={planets.slice(0, 7)} value={planet} set={select} />
        <Choice buttons label="Calendar measure" items={metrics} value={metric} set={setMetric} />
      </div>
      <p>
        Local noon · {s.site.zone}. Each bar shows the selected value. Vedha counts blockers. Tara shows the
        cycle number. Tap any day to inspect it.
      </p>
      <div className="transit-month">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((x) => (
          <small key={x}>{x}</small>
        ))}
        {dates.map((d, j) => {
          const r = d?.rows[i];
          const value = r
            ? [r.bav, r.sav, r.kak, r.tara.index + 1, r.blocked.length, r.moon, r.lagna][
                metrics.indexOf(metric)
              ]
            : undefined;
          const peak = [8, 56, 1, 9, 8, 12, 12][metrics.indexOf(metric)];
          return (
            <button
              type="button"
              key={month + String(j + 1)}
              style={!j ? { gridColumnStart: new Date(month + '-01').getUTCDay() + 1 } : undefined}
              disabled={!d}
              aria-pressed={d?.iso === date}
              aria-label={d?.iso + ' · ' + metric + ' ' + (value ?? '—')}
              onClick={() => d && pick(d.iso)}
            >
              <small>{j + 1}</small>
              {value ?? '—'}
              <span style={{ width: (100 * (value ?? 0)) / peak + '%' }} />
            </button>
          );
        })}
      </div>
      {current ? (
        <>
          <h3>
            {birth} birth · {transit} transit
          </h3>
          <Overlay a={a} b={current.b} />
          <Grid
            title="Transit scores"
            headers={[
              'Planet',
              'Sign',
              'Lagna',
              'Moon',
              'Tara',
              'BAV',
              'SAV',
              'Kakshya',
              'Point',
              'Vedha',
              'D1 Murthi',
            ]}
            rows={current.rows.map((r, j) => [
              planets[j],
              signs[signOf(current.b.longitudes[j])],
              String(r.lagna),
              String(r.moon),
              r.tara.name,
              String(r.bav ?? '—'),
              String(r.sav),
              r.lord,
              String(r.kak ?? '—'),
              r.obstruct ? r.blocked.join(', ') || 'Clear' : '—',
              metals[j],
            ])}
          />
          <p>
            Vedha uses the selected birth Moon. Murthi uses the Moon at the last D1 ingress. Kakshya gives one
            point if the eighth’s ruler contributes to the natal BAV.
          </p>
          <Grid
            title="Transit stars"
            headers={['Planet', 'Star', 'Latta', 'Aspects', 'Touches special stars']}
            rows={current.rows.map((r, j) => [
              planets[j],
              r.star,
              r.kick,
              r.hits.join(', ') || '—',
              r.special.join(', ') || '—',
            ])}
          />
        </>
      ) : (
        <p>Choose an available date in 1900–2100.</p>
      )}
    </section>
  );
}
