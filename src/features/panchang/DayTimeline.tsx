import { useMemo, useRef, useState } from 'react';
import { kalaChakra } from '../../astrology/calendar';
import { bhuta, dinaVela, lunarVela } from '../../astrology/elementCycles';
import { birthBird, birds, pakshi } from '../../astrology/pakshi';
import { BinaryChoice } from '../../components/BinaryChoice';
import { dayPlan } from '../../astrology/dayPlan';
import { luminaries, norm, planets, type Settings } from '../../astrology/sky';
import type { Place } from '../../locations/places';
import { ButtonRow } from '../../components/ButtonRow';
import { ScrollRegion } from '../../components/ScrollRegion';

export function DayTimeline({
  at,
  site,
  settings,
  live,
  birth,
}: {
  birth?: number;
  at: number;
  site: Place;
  settings: Settings;
  live: boolean;
}) {
  const [lord, filter] = useState('All');
  const current = useRef<HTMLDivElement>(null);
  const natal = birth === undefined ? undefined : luminaries(birth, settings);
  const origin = natal && birthBird(natal[0], natal[1]);
  const [manual, pick] = useState('');
  const bird = manual || origin?.bird || birds[0];
  const [cycle, choose] = useState('Off');
  const [overlay, include] = useState(false);
  const calculate = useMemo(
    () => (hours: Parameters<typeof pakshi>[0]) =>
      cycle === 'Pancha Pakshi'
        ? pakshi(hours, bird, settings)
        : cycle === 'Bhuta'
          ? bhuta(hours)
          : cycle === 'Dina Vela'
            ? dinaVela(hours)
            : cycle === 'Kala Chakra'
              ? kalaChakra(hours).map(([lord, a, b]): [string, number, number] => [lord + ' Kala', a, b])
              : [],
    [cycle, bird, settings],
  );
  const plan = useMemo(
    () => dayPlan(at, site, settings, overlay ? calculate : undefined),
    [at, site, settings, overlay, calculate],
  );
  if (!plan) return <p>Timeline unavailable. A sunrise, sunset and following sunrise are required.</p>;
  const schedule = calculate(plan.hours);
  const [sun, moon] = luminaries(plan.start, settings);
  const waxing = norm(moon - sun) < 180;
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
      <ButtonRow
        caption
        label="Daily cycles"
        items={['Off', 'Pancha Pakshi', 'Bhuta', 'Dina Vela', 'Kala Chakra']}
        value={cycle}
        set={choose}
      />
      {cycle !== 'Off' && (
        <>
          {cycle === 'Pancha Pakshi' ? (
            <>
              <p>
                {origin
                  ? 'Birth bird · ' +
                    origin.bird +
                    ' from ' +
                    origin.star.name +
                    ' (star ' +
                    (origin.star.index + 1) +
                    '), ' +
                    (origin.waxing ? 'waxing' : 'waning') +
                    ' Moon.'
                  : 'Choose a bird, or open a birth chart to calculate yours.'}{' '}
                Stars 1–5, 6–11, 12–16, 17–21 and 22–27 follow the bird order below during waxing and reverse
                it during waning.
              </p>
              <ButtonRow label="Bird" items={birds} value={bird} set={pick} />
              <p>
                {waxing ? 'Waxing' : 'Waning'} at sunrise · Five equal periods each by day and night. Death is
                a traditional activity label, not a prediction.
              </p>
            </>
          ) : cycle === 'Kala Chakra' ? (
            <p>
              Day and night each have eight equal parts. Start with the weekday ruler at sunrise and the fifth
              ruler from it at sunset. Count both on this wheel · Sun, Mars, Jupiter, Mercury, Venus, Saturn,
              Moon, Rahu.
            </p>
          ) : cycle === 'Bhuta' ? (
            <p>
              Bhuta starts at sunrise with the weekday element. Earth, Water, Fire, Air and Ether last 6, 12,
              18, 24 and 30 minutes. The sequence runs forward then backward.
            </p>
          ) : (
            <p>
              Dina Vela divides daylight and night into eight parts each. Tamas, Sattva and Rajas rotate from
              Sunday sunrise. Chandra Vela is separate · {lunarVela(luminaries(at, settings)[1])} of 36 equal
              arcs in the current Nakshatra.
            </p>
          )}
          <BinaryChoice value={overlay} set={include}>
            Add cycle to timeline
          </BinaryChoice>
          {!overlay && (
            <ScrollRegion className="window-list" label="Cycle periods">
              {schedule.map(([label, a, b]) => (
                <div key={a} aria-current={a <= at && at < b ? 'time' : undefined}>
                  <strong>{label}</strong>
                  {a <= at && at < b ? ' · active' : ''}
                  <small>{fmt.formatRange(a, b)}</small>
                </div>
              ))}
            </ScrollRegion>
          )}
        </>
      )}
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
