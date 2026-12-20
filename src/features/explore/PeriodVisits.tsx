import { useEffect, useMemo, useState } from 'react';
import { signs } from '../../astrology/chart';
import { levels } from '../../astrology/dashas';
import {
  firstTransit,
  endTransit,
  slowBodies,
  type periodTransits,
  type TransitQuery,
} from '../../astrology/periodTransits';
import { planets, type Settings } from '../../astrology/sky';
import { Choice } from './Controls';
import { instant } from '../../locations/time';
import { Grid } from '../reports/ReportSections';

type Range = { from: number; to: number; origin: number; name: string };
type Visits = ReturnType<typeof periodTransits>;
const houses = ['All', ...signs.map((_, i) => 'H' + (i + 1))];

function VisitsTable({ query, zone, at }: { query: TransitQuery; zone: string; at: number }) {
  const [filter, select] = useState('All');
  const [answer, set] = useState<{ query: TransitQuery; rows?: Visits }>();
  useEffect(() => {
    const worker = new Worker(new URL('../../workers/periodTransits.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (e: MessageEvent<Visits>) => set({ query, rows: e.data });
    worker.onerror = () => set({ query });
    worker.postMessage(query);
    return () => worker.terminate();
  }, [query]);
  const { body, from, to } = query;
  const matches = answer?.query === query ? answer.rows : undefined;
  const rows = matches?.filter((r) => filter === 'All' || filter === 'H' + r.house);
  return (
    <>
      <Choice buttons label="Filter visits by house" value={filter} set={select} items={houses} />
      {answer?.query !== query ? (
        <p role="status">Finding transits…</p>
      ) : !rows ? (
        <p role="alert">Could not calculate transits.</p>
      ) : !rows.length ? (
        <p role="status">No visits to this house during the period.</p>
      ) : (
        <Grid
          title={planets[body] + ' visits'}
          headers={['House', 'Sign', 'From', 'Until']}
          rows={rows.map((r, i) => [
            i + 1 + ' · H' + r.house,
            signs[r.sign] + (at >= r.from && at < r.to ? ' · At event' : ''),
            instant(r.from, zone),
            instant(r.to, zone),
          ])}
        />
      )}
      <p>
        Times in {zone}. Visits stop at the period boundaries. An opening period can start before birth. Brief
        reversals between samples can be missed.
      </p>
      {(from < firstTransit || to > endTransit) && <p>Only the part within 1900–2100 UTC is available.</p>}
    </>
  );
}

export function PeriodVisits({
  ranges,
  settings,
  zone,
  at,
}: {
  ranges: Range[];
  settings: Settings;
  zone: string;
  at: number;
}) {
  const [open, toggle] = useState(false);
  const [level, pick] = useState(levels[0]);
  const [planet, change] = useState(planets[4]);
  const body = slowBodies.find((i) => planets[i] === planet) ?? 4;
  const { from, to, origin, name } = ranges[levels.indexOf(level)] ?? ranges[0];
  const query = useMemo(() => ({ from, to, origin, settings, body }), [from, to, origin, settings, body]);
  return (
    <details onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>Track transits through a period</summary>
      {open && (
        <>
          <div className="fields">
            <Choice
              buttons
              label="Transit period"
              value={level}
              set={pick}
              items={levels.slice(0, ranges.length)}
            />
            <Choice
              buttons
              label="Moving planet"
              value={planet}
              set={change}
              items={slowBodies.map((i) => planets[i])}
            />
          </div>
          <p>
            <strong>{name}</strong> · Count H1 from {signs[origin]}. {instant(from, zone)} –{' '}
            {instant(to, zone)}
          </p>
          {from >= endTransit || to <= firstTransit ? (
            <p>Outside 1900–2100 UTC.</p>
          ) : (
            <VisitsTable query={query} at={at} zone={zone} />
          )}
        </>
      )}
    </details>
  );
}
