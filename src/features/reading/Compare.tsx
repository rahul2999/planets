import { useChartDisplay } from '../charts/names';
import { PeriodTable } from '../timing/PeriodTable';
import { Matching } from './Matching';
import { ComparisonCharts } from './ComparisonCharts';
import { HomeCompare } from '../birth/HomeCompare';
import { lazy, Suspense } from 'react';
import { useViewOption } from '../../app/chartReload';
import { PairStudy } from './PairStudy';
import type { Birth } from '../birth/birth';
import type { RecordEntry } from '../library/library';
import { comparisonTime, selectedBirth, type HomePair, type ChartChoice } from './comparison';
import { combinations } from '../../astrology/analysis';
import { taraBala } from '../../astrology/indicators';
import { signs } from '../../astrology/chart';
import { displayPositions, lords, mansion, planets, sky, type Sky } from '../../astrology/sky';
import { dasha } from '../../astrology/timing';
import { chartFor } from '../../astrology/varga';

const Reports = lazy(() => import('../reports/Reports').then((m) => ({ default: m.Reports })));
function profile(data: Sky, outer: boolean) {
  const points = displayPositions(data, outer);
  const d1 = chartFor(points, 'D1');
  const d9 = chartFor(points, 'D9');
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
    ...d1.bodies.map(({ name }, i) => [name + ' · D1 / D9', d1.bodies[i].sign + ' / ' + d9.bodies[i].sign]),
  ];
}

function Pair({ first, second }: { first: Sky; second: Sky }) {
  const { outer } = useChartDisplay();
  const a = profile(first, outer);
  const b = profile(second, outer);
  const periods = (s: Sky) => dasha(s.at, s.longitudes[1], s.settings.year);
  const endOfWindow = Math.min(
    ...[first, second].map((s) => s.at + 120 * (s.settings.year ?? 365.25) * 86400000),
  );
  const date = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const overlap = periods(first).flatMap((x) =>
    periods(second).flatMap((y) => {
      const start = Math.max(first.at, second.at, x.start, y.start);
      const end = Math.min(x.end, y.end, endOfWindow);
      return start < end ? [{ from: start, to: end, name: planets[x.lord] + ' / ' + planets[y.lord] }] : [];
    }),
  );
  return (
    <>
      <Matching first={first} second={second} />
      <PairStudy first={first} second={second} />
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
        {overlap.length ? (
          <PeriodTable title="Shared periods · UTC" fmt={date} rows={overlap} at={Date.now()} />
        ) : (
          <p>No shared dates.</p>
        )}
      </details>
    </>
  );
}

export function calculate(birth: Birth, data: Sky) {
  const at = comparisonTime(birth);
  if (at !== undefined && birth.site) return sky(at, birth.site, data.settings);
}

export function ComparisonPage({
  entries,
  pair,
  setPair,
  hidden,
  hide,
  open,
  current,
}: {
  entries: RecordEntry[];
  pair: HomePair;
  setPair: (p: HomePair) => void;
  hidden: boolean;
  hide: (v: boolean) => void;
  open: (b: Birth, id?: string) => void;
  current: ChartChoice | null;
}) {
  const [report, showReport] = useViewOption('comparisonReport', false);
  const [a, b] = pair.map((c) => selectedBirth(c, entries));
  const at = a && comparisonTime(a);
  const first = a?.site && at !== undefined ? sky(at, a.site, a.settings) : undefined;
  const second = b && first && calculate(b, first);
  const currentBirth = selectedBirth(current, entries);
  const duplicate = pair.some(
    (choice) =>
      current &&
      choice &&
      ('id' in current
        ? 'id' in choice && choice.id === current.id
        : 'birth' in choice && choice.birth === current.birth),
  );
  return (
    <main className="workspace compare-page" tabIndex={-1}>
      <div className="no-print">
        <HomeCompare entries={entries} pair={pair} setPair={setPair} hidden={hidden} />
        <div className="row compare-actions">
          {current && currentBirth && !duplicate && (
            <button
              type="button"
              className="text-btn"
              onClick={() => setPair(!a ? [current, pair[1]] : [pair[0], current])}
            >
              Use open chart{!hidden && currentBirth.name && ' · ' + currentBirth.name}
            </button>
          )}
          {first && second && (
            <>
              <button
                type="button"
                className="text-btn"
                aria-pressed={report}
                onClick={() => showReport(!report)}
              >
                {report ? 'Back to comparison' : 'Reports'}
              </button>
              <button type="button" className="text-btn" onClick={() => setPair([pair[1], pair[0]])}>
                Swap charts
              </button>
            </>
          )}
          <button type="button" className="text-btn" onClick={() => hide(!hidden)}>
            {hidden ? 'Show details' : 'Hide details'}
          </button>
        </div>
        {(a?.precision === 'Approximate' || b?.precision === 'Approximate') && (
          <p>Approximate birth time. Houses and divisional placements may change.</p>
        )}
        {pair.some((choice, index) => choice && !(index === 0 ? a : b)) && (
          <p role="alert">A selected record is unavailable. Choose a replacement above.</p>
        )}
      </div>
      {a &&
        b &&
        first &&
        second &&
        (report ? (
          <Suspense fallback={<p>Preparing comparison report…</p>}>
            <Reports fixedPair data={first} birth={a} manual={b} partnerId="" entries={[]} hidden={hidden} />
          </Suspense>
        ) : (
          <section className="panel report pair-results">
            <ComparisonCharts first={first} second={second} births={[a, b]} hidden={hidden} />
            <div className="compare-slots open-individual">
              {pair.map(
                (choice, i) =>
                  choice && (
                    <button
                      type="button"
                      key={i === 0 ? 'first' : 'second'}
                      className="text-btn"
                      onClick={() => open(i === 0 ? a : b, 'id' in choice ? choice.id : undefined)}
                    >
                      Open {i === 0 ? 'first' : 'second'} chart
                    </button>
                  ),
              )}
            </div>
            <Pair first={first} second={second} />
          </section>
        ))}
    </main>
  );
}
