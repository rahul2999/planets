import { useEffect, useState } from 'react';
import { regionalModes, type Regional } from '../../astrology/regional';
import { BinaryChoice } from '../../components/BinaryChoice';
import { ButtonRow } from '../../components/ButtonRow';
import { ScrollRegion } from '../../components/ScrollRegion';
import { planets, type Settings } from '../../astrology/sky';
import { shiftDate } from '../../astrology/calendar';
import { rangeDays, type Matches } from '../../astrology/windows';
import type { Place } from '../../locations/places';

const presets = { General: 'Amrit', Travel: 'Char', Study: 'Labh', Ceremony: 'Shubh' };
const activities = Object.keys(presets) as (keyof typeof presets)[];
export function WindowFinder({
  date,
  site,
  settings,
  natalMoon,
}: {
  date: string;
  site: Place;
  settings: Settings;
  natalMoon?: number;
}) {
  const [regional, restrict] = useState<Regional>('Off');
  const [days, span] = useState(7),
    [custom, setCustom] = useState<string>();
  const last = shiftDate(date, 89, 'day');
  const max = last > '2100-12-31' ? '2100-12-31' : last;
  const target = shiftDate(date, days - 1, 'day');
  const end = custom ?? (target > '2100-12-31' ? '2100-12-31' : target);
  const length = rangeDays(date, end);
  const [planet, setPlanet] = useState('Any'),
    [slot, setSlot] = useState('Amrit');
  const [avoid, setAvoid] = useState(true),
    [minimum, setMinimum] = useState('Any'),
    [strength, requireStrength] = useState('Any');
  const [data, show] = useState<Matches>(),
    [error, fail] = useState(false),
    [limit, more] = useState(30);
  useEffect(() => {
    show(undefined);
    fail(false);
    more(30);
    if (!length) return;
    const worker = new Worker(new URL('../../workers/muhurta.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<Matches>) => show(e.data);
    worker.onerror = () => fail(true);
    worker.postMessage({ start: date, end, site, settings, natalMoon, regional });
    return () => worker.terminate();
  }, [date, end, length, site, settings, natalMoon, regional]);
  const matches =
    data?.windows.filter(
      (w) =>
        (planet === 'Any' || w.planet === planet) &&
        (slot === 'Any' || w.slot === slot) &&
        !(avoid && w.avoid) &&
        (minimum === 'Any' || w.to - w.from >= Number(minimum) * 60000) &&
        (natalMoon === undefined ||
          strength === 'Any' ||
          (strength === 'Tara Bala'
            ? w.personal?.taraMatch
            : strength === 'Chandra Bala'
              ? w.personal?.chandraMatch
              : w.personal?.taraMatch && w.personal?.chandraMatch)),
    ) ?? [];
  const format = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: site.zone,
  });
  return (
    <section className="finder">
      <h3>Muhurta finder</h3>
      <p>
        Search from sunrise on {date} through the night of the last date. Lunar details use each window’s
        midpoint.
      </p>
      <ButtonRow
        label="Search length"
        items={['1', '7', '30', '90']}
        display={(x) => (x === '1' ? '1 day' : x + ' days')}
        value={String(length)}
        set={(v) => {
          span(Number(v));
          setCustom(undefined);
        }}
      />
      <div className="fields">
        <label>
          Last date
          <input type="date" min={date} max={max} value={end} onChange={(e) => setCustom(e.target.value)} />
        </label>
      </div>
      <ButtonRow
        caption
        label="Activity"
        items={activities}
        value={activities.find((a) => presets[a] === slot)}
        set={(v) => setSlot(presets[v])}
      />
      <p>Activities suggest a Choghadiya. Adjust the filters for your tradition.</p>
      <ButtonRow
        caption
        label="Choghadiya"
        items={['Any', 'Amrit', 'Char', 'Kaal', 'Labh', 'Rog', 'Shubh', 'Udveg']}
        value={slot}
        set={setSlot}
      />
      <ButtonRow
        caption
        label="Hora lord"
        items={['Any', ...planets.slice(0, 7)]}
        value={planet}
        set={setPlanet}
      />
      <ButtonRow
        caption
        label="Minimum minutes"
        items={['Any', '15', '30', '45']}
        value={minimum}
        set={setMinimum}
      />
      <ButtonRow caption label="Regional filter" items={regionalModes} value={regional} set={restrict} />
      {regional !== 'Off' && (
        <p>
          Only matching portions of each window remain. Gowri keeps favourable slots. Panchaka keeps Rahita
          periods. Both requires both rules.
        </p>
      )}
      <BinaryChoice value={avoid} set={setAvoid}>
        Exclude Rahu Kalam, Yamaganda and Gulika
      </BinaryChoice>
      {natalMoon !== undefined && (
        <>
          <ButtonRow
            caption
            label="Personal filters"
            items={['Any', 'Tara Bala', 'Chandra Bala', 'Both']}
            value={strength}
            set={requireStrength}
          />
          <p>
            Count from your birth Moon. The filters accept Tara groups 2, 4, 6, 8 and 9 and Moon sign counts
            1, 3, 6, 7, 10 and 11.
          </p>
        </>
      )}
      {!length ? (
        <p role="alert">
          Choose an end date from {date} to {max}.
        </p>
      ) : error ? (
        <p role="alert">Could not calculate windows. Try a different date.</p>
      ) : !data ? (
        <p role="status">Finding windows…</p>
      ) : (
        <>
          <p role="status">
            {matches.length} matching windows · {site.zone}
            {!matches.length && ' · Try fewer filters or a longer range.'}
          </p>
          {!!data.missing.length && <p>Incomplete sunrise or sunset data on {data.missing.join(', ')}.</p>}
          <ScrollRegion label="Matching windows" className="window-list">
            {matches.slice(0, limit).map((w) => (
              <div key={w.from}>
                <strong>{format.formatRange(w.from, w.to)}</strong> · {Math.floor((w.to - w.from) / 60000)}{' '}
                min
                <small>
                  {w.planet} Hora · {w.slot} {w.regional} ·{' '}
                  {w.avoid ? 'Overlaps ' + w.overlaps.join(', ') : 'Clear of excluded periods'}
                </small>
                <small>
                  {w.Tithi} · {w.Nakshatra}
                </small>
                {w.personal && (
                  <small>
                    Tara {w.personal.group} · {w.personal.tara} {w.personal.taraMatch ? '(match)' : ''} ·
                    Chandra {w.personal.chandra} {w.personal.chandraMatch ? '(match)' : ''}
                  </small>
                )}
              </div>
            ))}
            {matches.length > limit && (
              <button type="button" className="text-btn" onClick={() => more(limit + 30)}>
                Show more windows
              </button>
            )}
          </ScrollRegion>
        </>
      )}
    </section>
  );
}
