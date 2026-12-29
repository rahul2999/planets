import { GrahaTaras } from '../explore/Nakshatras';
import { LunarCalendar } from './LunarCalendar';
import { Guide } from './Guide';
import { Regional } from './Regional';
import { DayTimeline } from './DayTimeline';
import { Month } from './Month';
import { useMemo, useState } from 'react';
import { observance } from '../../astrology/observance';
import { WindowFinder } from './WindowFinder';
import { DateStepper } from '../../components/DateStepper';
import { remaining } from '../../astrology/indicators';
import { activeHours, choghadiya, calendar, dateISO, nextChange, panchang } from '../../astrology/calendar';
import { localDate, type Place } from '../../locations/places';
import { luminaries, defaults, type Settings } from '../../astrology/sky';
import { resolveWall } from '../../locations/time';

export function Almanac({
  at,
  site,
  settings = defaults,
  birth = false,
  origins,
}: {
  at: number;
  site: Place;
  settings?: Settings;
  birth?: boolean;
  origins?: number[];
}) {
  const [lunar, loadLunar] = useState(false);
  const [guide, explain] = useState(false);
  const [regional, showRegional] = useState(false);
  const [timeline, expand] = useState(false);
  const [monthly, toggle] = useState(false);
  const [selected, setSelected] = useState('');
  const today = dateISO(localDate(new Date(at), site.zone));
  const date = selected || today;
  const ms = selected ? resolveWall(selected, '12:00', site.zone)[0] : at;
  const result = useMemo(() => {
    if (!Number.isFinite(ms)) return null;
    const p = panchang(ms, settings);
    const keys = Object.keys(p) as (keyof typeof p)[];
    const [sun, moon] = luminaries(ms, settings);
    const left = remaining(sun, moon);
    const daily = calendar(ms, site, settings);
    return {
      ...daily,
      ...observance(ms, site, settings, daily.horas),
      ...activeHours(ms, site, settings, daily),
      rows: keys.map((k) => ({
        key: k,
        value: p[k],
        left: left[k],
        end: nextChange(ms, k, settings),
      })),
    };
  }, [ms, site, settings]);
  const time = (n: number) =>
    new Date(n).toLocaleTimeString('en-GB', { timeZone: site.zone, hour: '2-digit', minute: '2-digit' });
  const clock = (n: number) =>
    time(n) +
    (localDate(new Date(n), site.zone) > Date.parse(date)
      ? ' (+1)'
      : localDate(new Date(n), site.zone) < Date.parse(date)
        ? ' (−1)'
        : '');
  return (
    <div className="report">
      <div className="row">
        <h2>{birth && !selected ? 'Birth Panchang' : 'Daily Panchang'}</h2>
        {birth && (
          <button
            type="button"
            className="text-btn"
            onClick={() => setSelected(dateISO(localDate(new Date(), site.zone)))}
          >
            Today
          </button>
        )}
        <button type="button" className="text-btn" onClick={() => setSelected('')}>
          {birth ? 'At birth' : 'Now'}
        </button>
      </div>
      <DateStepper date={date} pick={setSelected} label="Panchang date" />
      {result ? (
        <>
          <p>
            {site.name} · {time(ms)} · {settings.zodiac}
          </p>
          {result.marks.length > 0 && (
            <p className="notice">
              {result.marks.join(' · ')} · touches this local day. Regional fasting dates can differ.
            </p>
          )}
          <details onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>Daily timeline</summary>
            {timeline && (
              <DayTimeline
                birth={birth ? at : undefined}
                at={ms}
                site={site}
                settings={settings}
                live={!birth && !selected}
              />
            )}
          </details>
          <details onToggle={(e) => explain(e.currentTarget.open)}>
            <summary>Tithi and planet dates</summary>
            {guide && <Guide at={ms} date={date} site={site} settings={settings} pick={setSelected} />}
          </details>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) loadLunar(true);
            }}
          >
            <summary>Lunar calendar</summary>
            {lunar && (
              <LunarCalendar
                key={site.zone + JSON.stringify(settings)}
                date={date}
                zone={site.zone}
                settings={settings}
                pick={setSelected}
              />
            )}
          </details>
          <dl className="almanac-facts">
            <div>
              <dt>Vara</dt>
              <dd>{result.vara}</dd>
            </div>
            {result.rows.map(({ key, value, end, left }) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>
                  {value} · {left.toFixed(1)}% left
                  <small>
                    Until{' '}
                    {new Date(end).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      timeZone: site.zone,
                    })}{' '}
                    · {time(end)}
                  </small>
                </dd>
              </div>
            ))}
            {(
              [
                ['Hora', result.hora],
                ['Kala Chakra', result.kala],
              ] as const
            ).map(([label, period]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {period
                    ? period[0] +
                      ' · until ' +
                      clock(period[2]) +
                      ' · ' +
                      Math.ceil((100 * (period[2] - ms)) / (period[2] - period[1])) +
                      '% left'
                    : '—'}
                </dd>
              </div>
            ))}
            <div>
              <dt>Choghadiya</dt>
              <dd>{result.slot ? result.slot[0] + ' · until ' + clock(result.slot[2]) : '—'}</dd>
            </div>
            <div>
              <dt>{settings.month ?? 'Amanta'} month</dt>
              <dd>{result.month}</dd>
            </div>
            <div>
              <dt>Sun / Moon</dt>
              <dd>
                {result.sun} / {result.moon}
              </dd>
            </div>
            <div>
              <dt>Moon lit</dt>
              <dd>≈ {result.illumination}%</dd>
            </div>
            {Object.entries(result.times).map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value ? time(value) : 'None today'}</dd>
              </div>
            ))}
            {Object.entries(result.facts).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            {[...result.periods, ...result.windows].map(([name, from, to]) => (
              <div key={name + from}>
                <dt>{name}</dt>
                <dd>
                  {clock(from)} – {clock(to)}
                </dd>
              </div>
            ))}
          </dl>
          <details>
            <summary>Calendar conventions</summary>
            <p>
              Ritu and Ayana follow the sidereal Sun. The southern year cycle starts at the Chaitra new moon.
              Dur Muhurta divides daylight or night into fifteen parts. Varjyam and Amrit Kalam each span four
              sixtieths of a Nakshatra. Intervals belong to the date they start, with solar periods grouped by
              sunrise. A missing rise or set omits dependent periods. +1 and −1 mean the next and previous
              civil dates.
            </p>
          </details>
          <details onToggle={(e) => showRegional(e.currentTarget.open)}>
            <summary>Gowri and Panchaka Rahita</summary>
            {regional && <Regional hours={result.horas} site={site} settings={settings} />}
          </details>
          {origins && (
            <details>
              <summary>Tara Bala from each planet</summary>
              <p>
                {date} · {time(ms)} · {site.zone}
              </p>
              <GrahaTaras origins={origins} moon={luminaries(ms, settings)[1]} />
            </details>
          )}
          <WindowFinder
            date={date}
            site={site}
            settings={settings}
            natalMoon={birth ? luminaries(at, settings)[1] : undefined}
          />
          {!!result.horas.length && (
            <div className="windows">
              {(
                [
                  ['Hora', result.horas],
                  ['Choghadiya', choghadiya(result.horas)],
                ] as const
              ).map(([title, periods]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <dl>
                    {periods.map(([name, from, to]) => (
                      <div key={from} className={from <= ms && ms < to ? 'current' : ''}>
                        <dt>{name}</dt>
                        <dd>
                          {clock(from)} – {clock(to)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}
          <p>
            Hours run from sunrise to the following sunrise. (+1) means the next day. Percentages show the
            angular fraction left in each element.
          </p>
          <p>
            Estimated times in {site.zone}. The weekday begins at sunrise, or follows the civil date when
            sunrise is unavailable.{' '}
            {settings.month === 'Purnimanta'
              ? 'Purnimanta months start at full moon.'
              : 'Amanta months start at new moon.'}{' '}
            Selected calendar dates show the elements at local noon.
          </p>
          <details onToggle={(e) => toggle(e.currentTarget.open)}>
            <summary>Monthly Panchang, ephemeris and transits</summary>
            {monthly && ms !== undefined && <Month site={site} settings={settings} at={ms} />}
          </details>
        </>
      ) : (
        <p>This civil date is unavailable in the selected time zone.</p>
      )}
    </div>
  );
}
