import { useMemo, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { lunarGrid, type LunarDate } from '../../astrology/lunarGrid';
import type { Settings } from '../../astrology/sky';
import { ScrollRegion } from '../../components/ScrollRegion';

function Moon({ angle }: { angle: number }) {
  const x = 8 * Math.abs(Math.cos((angle * Math.PI) / 180));
  const side = angle < 180 ? 1 : 0;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="8" fill="#20344b" stroke="#ad8f57" />
      <path
        d={`M9 1 A8 8 0 0 ${side} 9 17 A${x} 8 0 0 ${angle > 90 && angle < 270 ? side : 1 - side} 9 1`}
        fill="#ffe5a6"
      />
    </svg>
  );
}
export function LunarCalendar({
  date,
  zone,
  settings,
  pick,
}: {
  date: string;
  zone: string;
  settings: Settings;
  pick: (s: string) => void;
}) {
  const month = date.slice(0, 7),
    year = date.slice(0, 4);
  const days = useMemo(() => lunarGrid(month, zone, settings), [month, zone, settings]);
  const [saved, save] = useState<LunarDate[]>([]);
  const [printing, print] = useState(false);
  const selected = days.find((d) => d.date === date);
  if (!selected) return null;
  const chosen = saved.some((d) => d.date === date);
  const listed = saved.filter((d) => d.date.startsWith(year)).sort((a, b) => a.date.localeCompare(b.date));
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'shortOffset',
  });
  const label = (d: LunarDate) => d.marks.map((e) => e.name + ' · ' + fmt.format(e.at)).join(' / ');
  function printDates() {
    flushSync(() => print(true));
    try {
      window.print();
    } finally {
      print(false);
    }
  }
  return (
    <>
      <p>
        {month} · Moon at local noon in {zone}. Bars mark transitions. Select a day to update Panchang.
      </p>
      <fieldset className="transit-month lunar-days" aria-label="Lunar dates">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <small key={d}>{d}</small>
        ))}
        {days.map((d, i) => (
          <button
            type="button"
            key={d.date}
            style={i === 0 ? { gridColumnStart: new Date(d.date).getUTCDay() + 1 } : undefined}
            disabled={d.light === undefined}
            aria-pressed={date === d.date}
            onClick={() => pick(d.date)}
          >
            <strong>{i + 1}</strong>
            {d.light !== undefined ? (
              <>
                <Moon angle={d.angle} />
                <small>{d.light}%</small>
              </>
            ) : (
              '—'
            )}
            <span style={{ opacity: d.marks.length ? 1 : 0 }} />
          </button>
        ))}
      </fieldset>
      <p>
        <strong>
          {date} · {selected.tithi}
        </strong>{' '}
        · {selected.light}% lit at noon. {label(selected)}
      </p>
      <button
        type="button"
        aria-pressed={chosen}
        onClick={() => save(chosen ? saved.filter((d) => d.date !== date) : [...saved, selected])}
      >
        {chosen ? 'Remove from year' : 'Add to year'}
      </button>
      <ScrollRegion label="Lunar transitions" className="event-list">
        {days
          .filter((d) => d.marks.length)
          .map((d) => (
            <button key={d.date} type="button" onClick={() => pick(d.date)}>
              <strong>{d.date}</strong>
              <small>{label(d)}</small>
            </button>
          ))}
      </ScrollRegion>
      <p>
        Transitions mark the start of each phase or observance, not regional fasting dates. Use the date
        controls above to add other months. Selections last while this Panchang is open.
      </p>
      {!!listed.length && (
        <>
          <button type="button" onClick={printDates}>
            Print {year} · {listed.length} selected
          </button>
          <ScrollRegion label="Selected dates" className="event-list">
            {listed.map((d) => (
              <button key={d.date} type="button" onClick={() => pick(d.date)}>
                {d.date} · {d.tithi}
              </button>
            ))}
          </ScrollRegion>
        </>
      )}
      {printing &&
        createPortal(
          <section className="lunar-print">
            <h1>My Panchang · {year}</h1>
            <p>
              {zone} · {settings.zodiac} · Tithi and illumination at noon
            </p>
            {listed.map((d) => (
              <p key={d.date}>
                <strong>{d.date}</strong> · {d.tithi} · {d.light}%<br />
                {label(d)}
              </p>
            ))}
          </section>,
          document.body,
        )}
    </>
  );
}
