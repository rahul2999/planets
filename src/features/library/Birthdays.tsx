import { useEffect, useState } from 'react';
import { birthSky, type Birthday, type birthdays } from '../../astrology/birthdays';
import { ButtonRow } from '../../components/ButtonRow';
import { Modal } from '../../components/Modal';
import { ScrollRegion } from '../../components/ScrollRegion';
import { EventChart, instant } from '../explore/EventChart';
import { remindersFile } from '../../downloads/reminders';
import { saveFile } from '../../downloads/reports';
import type { RecordEntry } from './library';

export function Birthdays({ entries }: { entries: RecordEntry[] }) {
  const [method, filter] = useState('Both');
  const [selected, open] = useState<Birthday>();
  const [result, show] = useState<ReturnType<typeof birthdays>>();
  const [error, fail] = useState(false);
  useEffect(() => {
    let worker: Worker | undefined;
    try {
      worker = new Worker(new URL('../../workers/birthdays.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => {
        show(e.data);
        worker?.terminate();
      };
      worker.onerror = () => fail(true);
      worker.postMessage({
        entries: entries.map(({ birth: { date, time, end, site, precision, fold, settings } }) => ({
          date,
          time,
          end,
          site,
          precision,
          fold,
          settings,
        })),
        after: Date.now(),
      });
    } catch {
      fail(true);
    }
    return () => worker?.terminate();
  }, [entries]);
  const chart = selected && birthSky(entries[selected.index].birth);
  if (error) return <p role="alert">Could not calculate birthdays. Reopen to try again.</p>;
  if (!result) return <p role="status">Finding upcoming birthdays…</p>;
  const rows = result.rows.filter((row) => method === 'Both' || row.kind === method);
  function download() {
    const items = rows.map((r) => ({
      uid: crypto.randomUUID(),
      title: 'Chart ' + (r.index + 1) + ' · ' + r.kind,
      at: r.at,
    }));
    saveFile('planets-birthdays.ics', remindersFile(items, 'None'), 'text/calendar;charset=utf-8');
  }
  return (
    <>
      <p>
        Next returns for all saved charts, in each birthplace’s time zone. Tithi Pravesha repeats the Moon–Sun
        angle. Nakshatra Pravesha repeats the Moon’s longitude. Both require the Sun in its birth sign. Some
        years have two matches or none.
      </p>
      <ButtonRow
        label="Birthday method"
        items={['Both', 'Tithi Pravesha', 'Nakshatra Pravesha']}
        value={method}
        set={filter}
      />
      {result.skipped.length > 0 && (
        <p>
          Skipped charts {result.skipped.map((i) => i + 1).join(', ')}. A single birth time and a valid
          location are required.
        </p>
      )}
      {result.missing > 0 && <p>{result.missing} returns unavailable in the supported range through 2100.</p>}
      <ScrollRegion className="event-list" label="Vedic birthday dates">
        {rows.map((r) => {
          const birth = entries[r.index].birth;
          const zone = birth.site?.zone ?? 'UTC';
          return (
            <button type="button" key={[r.at, r.index, r.kind].join('/')} onClick={() => open(r)}>
              <strong>
                Chart {r.index + 1} · {birth.name || birth.place}
              </strong>
              <span>{r.kind}</span>
              <small>
                {instant(r.at, zone)} · {zone}
                {birth.precision === 'Approximate' ? ' · approximate birth time' : ''}
              </small>
            </button>
          );
        })}
      </ScrollRegion>
      {rows.length > 0 ? (
        <>
          <button type="button" className="text-btn" onClick={download}>
            Export birthdays ({rows.length})
          </button>
          <p>Calendar entries use chart numbers only. The file includes return times and methods.</p>
        </>
      ) : (
        <p>No matching returns.</p>
      )}
      {selected && chart && (
        <Modal title={selected.kind} close={() => open(undefined)}>
          <EventChart data={chart} at={selected.at} />
        </Modal>
      )}
    </>
  );
}
