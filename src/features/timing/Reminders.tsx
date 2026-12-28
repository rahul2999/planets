import { useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { calendar } from '../../astrology/calendar';
import type { Sky } from '../../astrology/sky';
import { saveFile } from '../../downloads/reports';
import { leads, remindersFile, type Reminder } from '../../downloads/reminders';
import { localClock } from '../../locations/step';

export function Reminders({
  data,
  zone,
  at,
  title,
}: {
  data: Sky;
  zone: string;
  at: number;
  title?: string;
}) {
  const [items, setItems] = useState<Reminder[]>([]);
  const [lead, setLead] = useState<keyof typeof leads>('None');
  const [custom, edit] = useState('');
  const [showHours, expand] = useState(false);
  const valid = Number.isFinite(at);
  const hours = showHours && valid ? calendar(at, data.site, data.settings).horas : [];
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'shortOffset',
  });
  function format(ms: number) {
    return localClock(ms, zone).date + ' · ' + clock.format(ms);
  }
  function included(start: number, label: string) {
    return items.some(
      (item) => Math.floor(item.at / 1000) === Math.floor(start / 1000) && item.title === label,
    );
  }
  function add(start: number, label: string, end?: number) {
    const item = { uid: crypto.randomUUID(), title: label, at: start, end };
    setItems([...items, item].sort((a, b) => a.at - b.at));
  }
  const label = title ?? (custom.trim() || 'Planets reminder');
  const added = valid && included(at, label);
  return (
    <details className="private-notes">
      <summary>Calendar reminders ({items.length})</summary>
      <p>Open an event or return, or set a custom date and time above. Times use {zone}.</p>
      {valid ? (
        <>
          {title ? (
            <p>
              <strong>{title}</strong>
            </p>
          ) : (
            <label>
              Reminder title
              <input
                maxLength={100}
                value={custom}
                onChange={(e) => edit(e.target.value)}
                placeholder="Planets reminder"
              />
            </label>
          )}
          <p>{format(at)}</p>
          <button type="button" disabled={added} onClick={() => add(at, label)}>
            {added ? 'Added to calendar list' : title ? 'Add selected event' : 'Add custom date'}
          </button>
          <details onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>Add a Hora</summary>
            <p>
              From sunrise on {localClock(at, data.site.zone).date} at {data.site.name}. Select an interval to
              add it.
            </p>
            {showHours && !hours.length && <p>No Hora schedule available on this date.</p>}
            <section className="event-list" aria-label="Hora intervals">
              {hours.map(([lord, from, to]) => {
                const name = lord + ' Hora';
                const saved = included(from, name);
                return (
                  <button key={from} type="button" disabled={saved} onClick={() => add(from, name, to)}>
                    <span>
                      {saved ? 'Added · ' : ''}
                      {name}
                    </span>
                    <small>
                      {format(from)} – {format(to)}
                    </small>
                  </button>
                );
              })}
            </section>
          </details>
        </>
      ) : (
        <p>Choose a valid time above to add an event.</p>
      )}
      <p role="status">{items.length} selected · Download before leaving Transits or refreshing.</p>
      {items.length > 0 && (
        <>
          {items.map((item) => (
            <div key={item.uid}>
              <p>
                <strong>{item.title}</strong>
                <br />
                {format(item.at)}
                {item.end !== undefined && ' – ' + format(item.end)}
              </p>
              <button
                type="button"
                className="text-btn"
                aria-label={'Remove ' + item.title + ' ' + format(item.at)}
                onClick={() => setItems(items.filter((i) => i.uid !== item.uid))}
              >
                Remove
              </button>
            </div>
          ))}
          <ButtonRow
            caption
            label="Alert before each event"
            items={Object.keys(leads) as (keyof typeof leads)[]}
            value={lead}
            set={setLead}
          />
          <button
            type="button"
            onClick={() =>
              saveFile('planets-reminders.ics', remindersFile(items, lead), 'text/calendar;charset=utf-8')
            }
          >
            Download calendar
          </button>
          <p>
            Import the file in your calendar app and check its alert settings. That app delivers reminders
            after you close Planets. Some apps ignore imported alerts.
          </p>
        </>
      )}
    </details>
  );
}
