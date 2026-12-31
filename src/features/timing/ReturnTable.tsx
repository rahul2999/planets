import { useEffect, useState } from 'react';
import { ScrollRegion } from '../../components/ScrollRegion';
import { ReturnPass, describeReturn, targetText, signNames } from './ReturnPass';
import { lifeEnd, periodAt, type DatedReturn } from '../../astrology/returns';
import { type Period, current } from '../../astrology/timing';
import { moving } from '../../astrology/gochar';
import { planets, position, type Sky } from '../../astrology/sky';

export type Selection = { at: number; hit?: DatedReturn };
const filters = ['All', 'Saturn', 'Jupiter', 'Rahu & Ketu', 'Major periods'] as const;
function dateInZone(at: number, zone: string) {
  return new Date(at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: zone,
  });
}
export function ReadingAtReturn({
  birth,
  live,
  selection,
  zone,
  list,
}: {
  birth: Sky;
  live: Sky;
  selection: Selection;
  zone: string;
  list: Period[];
}) {
  const hit = selection.hit;
  const period = periodAt(list, selection.at);
  const focus = hit?.body ?? period?.major.lord ?? 1;
  const context = moving(birth, live)[focus];
  const node = hit?.body === 7;
  return (
    <aside className="return-reading">
      <h3>{hit ? describeReturn(hit) : 'Major period'}</h3>
      {hit?.entered !== undefined && (
        <p>
          {signNames(birth, hit)} since {dateInZone(hit.entered, zone)}.
        </p>
      )}
      {hit && (
        <p>
          {hit.passes > 1 ? 'Pass ' + hit.pass + ' of ' + hit.passes + ' · ' : ''}
          {hit.retrograde ? 'Retrograde' : 'Direct'} · {targetText(birth, hit)}{' '}
          {node &&
            (hit.kind === 'Nodal reversal'
              ? 'Ketu reaches natal Rahu.'
              : 'Ketu returns to its own birth position.')}
        </p>
      )}
      {node && (
        <p>
          Rahu · {position(live.longitudes[7])}
          <br />
          Ketu · {position(live.longitudes[8])}
        </p>
      )}
      <p>
        {planets[focus]} · H{context.lagna} from birth Lagna · H{context.moon} from the birth Moon.
        {hit &&
          !node &&
          ' ' +
            (context.obstruct
              ? context.blocked.length
                ? 'Vedha from ' +
                  context.blocked.join(', ') +
                  ' in H' +
                  context.obstruct +
                  ' qualifies a traditionally favourable placement.'
                : 'Traditionally favourable with no Vedha in H' + context.obstruct + '.'
              : 'Outside the traditionally favourable Moon houses.')}
      </p>
      {period && (
        <p>
          Mahadasha · <strong>{planets[period.major.lord]}</strong> / Antardasha ·{' '}
          <strong>{planets[period.minor.lord]}</strong>
          {hit &&
            [period.major.lord, period.minor.lord].some((i) => (node ? i >= 7 : i === focus)) &&
            ' · The returning body also rules a running period.'}
        </p>
      )}
      {hit && (
        <p>
          {node
            ? 'Compare priorities on the two opposite house axes.'
            : focus === 6
              ? 'Review commitments, responsibilities and limits over this cycle.'
              : 'Review learning, teachers and opportunities for growth.'}{' '}
          These are prompts for reflection.
        </p>
      )}
    </aside>
  );
}

export function ReturnTable({
  zone,
  birth,
  list,
  start,
  inspect,
  select,
}: {
  zone: string;
  birth: Sky;
  list: Period[];
  start: number;
  inspect?: number;
  select: (selection: Selection) => void;
}) {
  const [hits, set] = useState<DatedReturn[]>();
  const [failed, fail] = useState(false);
  const [filter, show] = useState<(typeof filters)[number]>('All');
  useEffect(() => {
    set(undefined);
    fail(false);
    try {
      const worker = new Worker(new URL('../../workers/returns.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        set(data);
        worker.terminate();
      };
      worker.onerror = () => fail(true);
      worker.postMessage(birth);
      return () => worker.terminate();
    } catch {
      fail(true);
    }
  }, [birth]);
  const end = lifeEnd(birth);
  const date = (at: number) => dateInZone(at, zone);
  const periods = filter === 'Major periods';
  const rows: Selection[] = periods
    ? list.filter((p) => p.start < end).map((p) => ({ at: Math.max(p.start, birth.at) }))
    : (hits ?? [])
        .filter((h) => filter === 'All' || filter === h.kind || (filter === 'Rahu & Ketu' && h.body === 7))
        .map((hit) => ({ at: hit.at, hit }));
  const next = rows.find((r) => r.at >= start);
  const active = current(start, list);
  return (
    <section className="panel report return-table">
      <h2 tabIndex={-1} id="returns">
        Returns & major periods
      </h2>
      <p>
        {date(birth.at)} – {date(end - 1)} · {zone} · {birth.settings.zodiac} ·{' '}
        {birth.settings.trueNode ? 'True' : 'Mean'} nodes
      </p>
      <fieldset className="cycle-filters" aria-label="Return timeline">
        {filters.map((f) => (
          <button type="button" key={f} aria-pressed={filter === f} onClick={() => show(f)}>
            {f}
          </button>
        ))}
      </fieldset>
      {failed && !periods ? (
        <p role="alert">Return search unavailable. Major periods are still available.</p>
      ) : !periods && !hits ? (
        <p role="status">Finding exact crossings…</p>
      ) : !rows.length ? (
        <p>No crossings before the end of this chart’s supported range.</p>
      ) : (
        <>
          {periods ? (
            <p>
              The first row shows the balance at birth. “Until” is the end of the period or the chart range.
            </p>
          ) : next?.hit ? (
            <button className="text-btn" type="button" onClick={() => select(next)}>
              Next · {describeReturn(next.hit)} · {date(next.at)}
            </button>
          ) : (
            <p>No later crossings in this range.</p>
          )}
          <ScrollRegion key={filter} className="return-scroll" label="Personal timeline">
            <ol>
              {rows.map((row) => {
                const { at, hit } = row;
                const running = periodAt(list, at);
                const isCurrent =
                  inspect === at ||
                  (inspect === undefined && (periods ? active === running?.major : next === row));
                return (
                  <li key={at}>
                    <button
                      type="button"
                      id={'crossing-' + at}
                      className="return-pass"
                      aria-current={isCurrent}
                      onClick={() => select(row)}
                    >
                      <ReturnPass
                        hit={hit}
                        at={at}
                        birth={birth}
                        zone={zone}
                        running={running}
                        date={date}
                        until={Math.min(end, running?.major.end ?? end)}
                      />
                      <span className="sr-only">{hit ? 'View exact crossing' : 'View period start'}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </ScrollRegion>
        </>
      )}
      <details>
        <summary>How to read these dates</summary>
        <p>
          Tap a row to inspect the exact crossing or the start of a period. Sign entry shows when the planet
          most recently moved into the sign before that crossing. Ages count completed local birthdays. Each
          return is a longitude crossing after a full circuit. A reversal swaps the nodes after half a
          circuit. Repeated passes share a cycle number. Times are model estimates.
        </p>
        <p>
          Periods are Vimshottari major / subperiod lords based on the natal Moon, with{' '}
          {birth.settings.year ?? 365.25} days per year. Coverage ends at 120 Dasha years or the end of 2100.
        </p>
        <p>
          Phaladipika 26 counts signs from the natal Moon. Jupiter favours 2, 5, 7, 9 and 11, Saturn 3, 6 and
          11, subject to Vedha. The degree crossings are separate astronomical markers. A crossing does not
          predict an event.
        </p>
      </details>
    </section>
  );
}
