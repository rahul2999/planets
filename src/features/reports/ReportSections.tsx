import { PeriodTable } from '../timing/PeriodTable';
import { yogaSky } from '../../astrology/yogas/division';
import { combinations } from '../../astrology/analysis';
import { ReadingNote, RuleMeaning } from '../reading/RuleMeaning';
import { chartBodies } from '../../astrology/chart';
import { useNames, useChartDisplay } from '../charts/names';
import { calendar, limbs } from '../../astrology/calendar';
import type { Division } from '../../astrology/divisions';
import { matching } from '../../astrology/matching';
import { chartHouses } from '../../astrology/houses';
import { displayPositions, mansion, planets, position, type Sky } from '../../astrology/sky';
import { shadbala } from '../../astrology/strength';
import { dasha } from '../../astrology/timing';
import { chartFor, chartNakshatras } from '../../astrology/varga';
import { ScrollRegion } from '../../components/ScrollRegion';
import { Kundli } from '../charts/Kundli';
import { Wheel } from '../charts/Wheel';
import type { Style } from '../charts/layout';

export function Grid({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return (
    <>
      <h3>{title}</h3>
      <ScrollRegion label={title}>
        <table>
          <thead>
            <tr>
              {headers.map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((v, i) => (
                  <td key={headers[i + 1]}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </>
  );
}
export function Diagram({ data, id, style }: { data: Sky; id: Division; style: Style }) {
  const labels = useNames();
  const points = displayPositions(data, useChartDisplay().outer);
  const chart = chartFor(points, id);
  const stars = chartNakshatras(points, id);
  const props = { ...chart, selected: chart.bodies[0], onSelect: () => {} };
  return (
    <figure>
      <figcaption>
        {labels.title(id)} · {labels.sign(chart.ascendant)} Lagna
        <small className="report-stars">
          Nakshatras · Lagna {stars.lagna.name}&nbsp;{stars.lagna.pada} · Moon {stars.bodies[1].name}&nbsp;
          {stars.bodies[1].pada}
        </small>
      </figcaption>
      {style === 'Wheel' ? (
        <Wheel {...props} />
      ) : (
        style !== 'Table' && (
          <Kundli
            {...props}
            south={style.startsWith('South')}
            irregular={style.endsWith('Irregular')}
            east={style === 'East Indian'}
            symbols={false}
          />
        )
      )}
      <div className={style === 'Table' ? '' : 'sr-only'}>
        {chart.bodies.map((b, i) => (
          <div key={b.name}>
            {labels.planet(b.name)} · {labels.sign(b.index)} {b.position} · H{b.house} ·{' '}
            {stars.bodies[i].name} {stars.bodies[i].pada}
          </div>
        ))}
      </div>
    </figure>
  );
}
export function PositionsReport({ data }: { data: Sky }) {
  const points = displayPositions(data, useChartDisplay().outer);
  const h = chartHouses(data, points.longitudes);
  return (
    <Grid
      title="Planetary positions"
      headers={['Planet', 'Longitude', 'House', 'Nakshatra', 'Pada', 'Lord']}
      rows={points.longitudes.map((v, i) => [
        chartBodies[i].name + (points.speed[i] < 0 ? ' ℞' : ''),
        position(v),
        String(h.find((x) => x.occupants.includes(i))?.number ?? '—'),
        mansion(v).name,
        String(mansion(v).pada),
        mansion(v).lord,
      ])}
    />
  );
}
export function StrengthReport({ data }: { data: Sky }) {
  const rows = shadbala(data);
  return rows ? (
    <Grid
      title="Shadbala · Virupas"
      headers={['Planet', 'Position', 'Direction', 'Time', 'Motion', 'Natural', 'Aspect', 'Total', 'Min']}
      rows={rows.map((r) => [
        r.name,
        ...[r.sthana, r.dig, r.kala, r.cheshta, r.natural, r.drik, r.total, r.minimum].map((v) =>
          v.toFixed(1),
        ),
      ])}
    />
  ) : (
    <p>Missing solar crossings prevent a complete strength calculation.</p>
  );
}
export function PeriodReport({ data }: { data: Sky }) {
  const at = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const rows = dasha(data.at, data.longitudes[1], data.settings.year);
  return (
    <PeriodTable
      title="Vimshottari Mahadashas · UTC"
      fmt={at}
      rows={rows.map((r, i) => ({ name: i + 1 + ' · ' + planets[r.lord], from: r.start, to: r.end }))}
    />
  );
}
export function CalendarReport({ data }: { data: Sky }) {
  const c = calendar(data.at, data.site, data.settings);
  const times = Object.entries(c.times).map(([k, t]) => [
    k,
    t === undefined
      ? 'Unavailable'
      : new Date(t).toLocaleTimeString('en-GB', {
          timeZone: data.site.zone,
          hour: '2-digit',
          minute: '2-digit',
        }),
  ]);
  return (
    <Grid
      title="Birth Panchang"
      headers={['Element', 'Value · local time']}
      rows={[
        ...Object.entries({ ...limbs(data.longitudes[0], data.longitudes[1]), Vara: c.vara, Month: c.month }),
        ...times,
      ]}
    />
  );
}
export function MatchingReport({ first, second }: { first: Sky; second: Sky }) {
  const r = matching(first.longitudes[1], second.longitudes[1]);
  return (
    <>
      <p>
        {r.a.name} {r.a.pada} → {r.b.name} {r.b.pada} · first chart supplies the traditional bride row. The
        score is a study aid.
      </p>
      <Grid
        title={'Ashtakoota · ' + r.total + ' / 36'}
        headers={['Factor', 'Details', 'Points']}
        rows={r.rows.map(([k, v, pair], i) => [k, pair, v + ' / ' + (i + 1)])}
      />
      {r.exceptions.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <Grid
        title="Tamil Porutham"
        headers={['Check', 'Result', 'Rule']}
        rows={r.tamil.map(([k, v, rule]) => [k, v ? 'Met' : 'Not met', rule])}
      />
    </>
  );
}

export function YogaReport({ data, division }: { data: Sky; division: Division }) {
  const matches = combinations(yogaSky(data, division), data).filter(([, hit]) => hit);
  return (
    <>
      <h3>
        Matched Yogas and Doshas · {matches.length} · {division}
      </h3>
      <ReadingNote />
      {!matches.length && <p>None of the included rules match this chart.</p>}
      {matches.map((result) => (
        <article className="printed-rule" key={result[0]}>
          <h4>{result[0]}</h4>
          <RuleMeaning result={result} />
        </article>
      ))}
    </>
  );
}
