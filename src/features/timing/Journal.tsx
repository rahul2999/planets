import { useState } from 'react';
import { localClock } from '../../locations/step';
import { validPlace, utcLabel } from '../../locations/time';
import { type Sky, sky, planets, position, mansion } from '../../astrology/sky';
import { inRange } from '../../astrology/events';
import { combinations } from '../../astrology/analysis';
import { house, signOf } from '../../astrology/placements';
import { candidatePeriods } from '../../astrology/birthTimes';
import { blank, eventInstant, eventTimes, type LifeEvent, type Birth } from '../birth/birth';
import { Location } from '../birth/Location';
import { Rules } from '../reading/Rules';
import { Grid } from '../reports/ReportSections';
import { Plot } from '../explore/Controls';
import { photoTime } from './photoTime';

type Props = {
  data: Sky;
  at: number;
  zone: string;
  events: LifeEvent[];
  update: (rows: LifeEvent[]) => void;
  inspect: (at: number, label: string) => void;
};

function focusReading(element: HTMLElement | null) {
  if (element) {
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: 'start' });
  }
}
function EventReading({ data, entry, inspect }: Pick<Props, 'data' | 'inspect'> & { entry: LifeEvent }) {
  const zone = entry.zone ?? entry.site?.zone ?? data.site.zone;
  const t = eventInstant(entry, data.site.zone);
  if (!inRange(t)) return <p>Unable to resolve this local time. Edit the entry to check it.</p>;
  const live = sky(t, { ...(entry.site ?? data.site), zone }, data.settings);
  const rules = combinations(live);
  const matches = rules.filter((r) => r[1]);
  return (
    <section aria-label="Event reading" tabIndex={-1} ref={focusReading}>
      <h3>
        {entry.date} · {entry.time ?? 'Approximate · noon'} · {zone}
      </h3>
      <p>
        {live.site.name} · {entry.site ? 'Event location' : 'Birth location'} ·{' '}
        {utcLabel(entry.date, entry.time ?? '12:00', t)}
      </p>
      <p>
        <strong>Natal Mahadasha / Antardasha</strong> · {candidatePeriods(data, t)}
      </p>
      <button type="button" className="text-btn" onClick={() => inspect(t, 'Journal event')}>
        Open instant in birthplace transits
      </button>
      <Plot data={live} />
      <Grid
        title="Event transits"
        headers={['Planet', 'Event position', 'Star', 'Natal house']}
        rows={live.longitudes.map((v, i) => [
          planets[i],
          position(v),
          mansion(v).name,
          String(house(signOf(v), signOf(data.asc))),
        ])}
      />
      <details>
        <summary>Event Yoga matches ({matches.length})</summary>
        <Rules data={live} all={rules} label="Event D1" title="Event D1" />
      </details>
    </section>
  );
}

export function Journal({ data, at, zone, events, update, inspect }: Props) {
  const current = localClock(at, zone);
  const [date, day] = useState<string>();
  const [time, clock] = useState('');
  const [location, place] = useState<Birth>(blank);
  const [override, setZone] = useState<string>();
  const [note, write] = useState('');
  const [editing, edit] = useState<LifeEvent>();
  const [selected, open] = useState<LifeEvent>();
  const [fold, pick] = useState<LifeEvent['fold']>();
  const [photo, setPhoto] = useState<ReturnType<typeof photoTime>>();
  const [error, fail] = useState('');
  const [confirmed, confirmZone] = useState('');
  const [busy, read] = useState(false);
  const site = location.site;
  const region = override ?? site?.zone ?? zone;
  const stamp = date ?? current.date;
  const entry: LifeEvent = {
    date: stamp,
    note: note.trim(),
    zone: region,
    ...(site && { site }),
    ...(time && { time }),
  };
  const ready = (!location.place && !site) || (site && validPlace(site));
  const valid = validPlace({ ...data.site, zone: region });
  const times = valid && stamp ? eventTimes(entry, zone) : [];
  const repeated = !!time && times.length > 1;
  const choice = times[fold === 'second' && repeated ? 1 : 0];
  const signature = [region, stamp, time, fold].join('|');
  const validInstant = inRange(choice) && (!repeated || !!fold);
  const offset = validInstant ? utcLabel(stamp, time || '12:00', choice) : '';
  function reset(e?: LifeEvent) {
    edit(e);
    day(e?.date);
    clock(e?.time ?? '');
    setZone(e ? (e.zone ?? e.site?.zone ?? data.site.zone) : undefined);
    place({ ...blank, place: e?.site?.name ?? '', site: e?.site });
    pick(e?.fold);
    write(e?.note ?? '');
    setPhoto(undefined);
    confirmZone('');
    fail('');
  }
  async function photoDate(file: File) {
    read(true);
    fail('');
    confirmZone('');
    try {
      const captured = photoTime(await file.slice(0, 524288).arrayBuffer());
      if (!captured) throw Error();
      setPhoto(captured);
      day(captured.date);
      clock(captured.time);
      pick(undefined);
    } catch {
      fail('No usable JPEG capture time found. Enter the date and time manually.');
    } finally {
      read(false);
    }
  }
  return (
    <details className="private-notes">
      <summary>Private timeline notes ({events.length})</summary>
      <p>Save the chart or export JSON to keep changes. Date-only entries use approximate local noon.</p>
      <div className="fields">
        <label>
          Journal date
          <input
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={stamp}
            onChange={(e) => {
              day(e.target.value);
              pick(undefined);
            }}
          />
        </label>
        <label>
          Event time (optional)
          <input
            type="time"
            step="1"
            value={time}
            onChange={(e) => {
              clock(e.target.value);
              pick(undefined);
            }}
          />
        </label>
      </div>
      <button
        type="button"
        className="text-btn"
        onClick={() => {
          day(current.date);
          clock(current.time);
          setZone(zone);
          pick(current.second ? 'second' : 'first');
        }}
      >
        Use transit date and time
      </button>
      <details>
        <summary>Place, time zone or photo</summary>
        <Location
          key={editing ? events.indexOf(editing) : 'new'}
          label="Event place"
          birth={location}
          change={(patch) => {
            place((old) => ({ ...old, ...patch }));
            setZone(undefined);
            pick(undefined);
          }}
        />
        <p>Leave the place blank to use {data.site.name}.</p>
        <label>
          Event time zone
          <input
            value={region}
            maxLength={90}
            placeholder="Europe/London"
            onChange={(e) => {
              setZone(e.target.value);
              pick(undefined);
            }}
          />
        </label>
        <label>
          Read JPEG time locally
          <input
            type="file"
            accept="image/jpeg"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void photoDate(f);
            }}
          />
        </label>
        <p>Only capture time and offset are read. No image or GPS data is saved.</p>
        {error && <p role="alert">{error}</p>}
      </details>
      <p>
        {region} {offset} · {site?.name || 'Birth location'}
        {!time && ' · Approximate noon'}
      </p>
      {!ready ? (
        <p role="alert">Select an event place or clear the search.</p>
      ) : !valid ? (
        <p role="alert">Check the event time zone.</p>
      ) : !times.length ? (
        <p role="alert">This local time is unavailable. Check for a skipped hour.</p>
      ) : (
        repeated && (
          <div className="row">
            <span>Repeated hour</span>
            {times.map((t, i) => (
              <button
                type="button"
                className="text-btn"
                key={t}
                aria-pressed={fold === (i ? 'second' : 'first')}
                onClick={() => pick(i ? 'second' : 'first')}
              >
                {i ? 'Second' : 'First'} · {utcLabel(stamp, time, t)}
              </button>
            ))}
          </div>
        )
      )}
      {photo && (
        <>
          <p>
            Photo · {photo.date} {photo.time} · {photo.offset ? 'UTC' + photo.offset : 'Offset unknown'}
            {photo.offset && offset && offset !== 'UTC' + photo.offset && ' · Offset differs from selection'}
          </p>
          <button
            type="button"
            className="text-btn"
            aria-pressed={confirmed === signature}
            disabled={!validInstant}
            onClick={() => confirmZone(signature)}
          >
            {confirmed === signature ? 'Confirmed' : 'Confirm photo time zone'} · {region}
          </button>
        </>
      )}
      <label>
        Note for {stamp}
        <textarea value={note} maxLength={800} onChange={(e) => write(e.target.value)} />
      </label>
      <button
        type="button"
        className="text-btn"
        disabled={
          busy ||
          (!editing && events.length >= 200) ||
          !entry.note ||
          !ready ||
          !validInstant ||
          stamp < '1900-01-01' ||
          stamp > '2100-12-31' ||
          (!!photo && confirmed !== signature)
        }
        onClick={() => {
          if (repeated) entry.fold = fold;
          update(
            [...events.filter((e) => e !== editing), entry].sort(
              (a, b) => a.date.localeCompare(b.date) || (a.time ?? '12:00').localeCompare(b.time ?? '12:00'),
            ),
          );
          reset();
          open(undefined);
        }}
      >
        {editing ? 'Update note' : 'Add dated note'}
      </button>
      {editing && (
        <button type="button" className="text-btn" onClick={() => reset()}>
          Cancel edit
        </button>
      )}
      {events.map((e, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: Identical events are allowed.
        <div className="row" key={i}>
          <button
            type="button"
            className="text-btn"
            aria-expanded={e === selected}
            onClick={() => open(e === selected ? undefined : e)}
          >
            {e.date} · {e.time ?? 'Approximate noon'}
          </button>
          <span className="journal-note">{e.note}</span>
          <button type="button" onClick={() => reset(e)}>
            Edit note
          </button>
          <button
            type="button"
            onClick={() => {
              if (e === editing) reset();
              if (e === selected) open(undefined);
              update(events.filter((_, j) => j !== i));
            }}
          >
            Remove note
          </button>
        </div>
      ))}
      {selected && events.includes(selected) && (
        <EventReading key={events.indexOf(selected)} data={data} entry={selected} inspect={inspect} />
      )}
    </details>
  );
}
