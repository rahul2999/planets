import { useMemo, useRef, useState } from 'react';
import { dayPlan } from '../../astrology/dayPlan';
import { planets, type Settings } from '../../astrology/sky';
import type { Place } from '../../locations/places';
import { ButtonRow } from '../../components/ButtonRow';
import { ScrollRegion } from '../../components/ScrollRegion';

export function DayTimeline({
  at,
  site,
  settings,
  live,
}: {
  at: number;
  site: Place;
  settings: Settings;
  live: boolean;
}) {
  const [lord, filter] = useState('All');
  const current = useRef<HTMLDivElement>(null);
  const plan = useMemo(() => dayPlan(at, site, settings), [at, site, settings]);
  if (!plan) return <p>Timeline unavailable. A sunrise, sunset and following sunrise are required.</p>;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: site.zone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'shortOffset',
  });
  const index = plan.rows.findIndex((r) => r.from <= at && at < r.to);
  const row = plan.rows[index],
    next = plan.rows[index + 1];
  if (!row) return null;
  const describe = (r: typeof row) => [
    r.lagna + ' Lagna',
    r.lord + ' Hora',
    r.slot,
    'Muhurta ' + r.muhurta,
    ...r.tags,
    ...r.extra,
    ...r.excluded.map((x) => 'Avoid · ' + x),
  ];
  return (
    <>
      <p>
        <strong>{live ? 'Now' : 'Selected time'}</strong> · {describe(row).join(' · ')}
      </p>
      <p>
        Next change · {fmt.format(row.to)} ·{' '}
        {next
          ? describe(next)
              .filter((x) => !describe(row).includes(x))
              .concat(
                describe(row)
                  .filter((x) => !describe(next).includes(x))
                  .map((x) => x + ' ends'),
              )
              .join(' · ')
          : 'Sunrise'}
      </p>
      <ButtonRow
        caption
        label="Timeline Hora"
        items={['All', ...planets.slice(0, 7)]}
        value={lord}
        set={filter}
      />
      <button
        type="button"
        className="text-btn"
        onClick={() => {
          filter('All');
          requestAnimationFrame(() => current.current?.scrollIntoView({ block: 'center' }));
        }}
      >
        Jump to active interval
      </button>
      <ScrollRegion className="window-list day-plan" label="Sunrise timeline">
        {plan.rows.map((r) =>
          lord === 'All' || r.lord === lord ? (
            <div
              key={r.from}
              aria-current={r === row ? 'time' : undefined}
              ref={r === row ? current : undefined}
            >
              <strong>{fmt.formatRange(r.from, r.to)}</strong>
              <small>{describe(r).join(' · ')}</small>
            </div>
          ) : null,
        )}
      </ScrollRegion>
      <p>
        Each row ends at the next change. Day and night each have 15 Muhurtas. Avoid labels mark traditional
        exclusions. Times are estimates. Very short rising signs near polar latitudes can be missed.
      </p>
    </>
  );
}
