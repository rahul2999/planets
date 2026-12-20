import { useState, useEffect } from 'react';
import { dateISO } from '../../astrology/calendar';
import { views, type MonthInput, type Table } from '../../astrology/month';
import { localDate } from '../../locations/places';
import { Grid } from '../reports/ReportSections';
import { Choice } from '../explore/Controls';
import { saveFile } from '../../downloads/reports';

export function Month({ site, settings, at }: Pick<MonthInput, 'site' | 'settings'> & { at: number }) {
  const [month, setMonth] = useState(dateISO(localDate(new Date(at), site.zone)).slice(0, 7));
  const [view, set] = useState<MonthInput['view']>('Panchang');
  const [table, show] = useState<Table>(),
    [error, warn] = useState(false),
    [query, find] = useState('');
  useEffect(() => {
    show(undefined);
    warn(false);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month < '1900-01' || month > '2100-12') {
      warn(true);
      return;
    }
    const worker = new Worker(new URL('../../workers/month.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<Table>) => show(e.data);
    worker.onerror = () => warn(true);
    worker.postMessage({ site, settings, month, view });
    return () => worker.terminate();
  }, [site, settings, month, view]);
  const rows =
    table?.rows.filter((r) => r.join(' ').toLowerCase().includes(query.toLowerCase().trim())) ?? [];
  return (
    <>
      <div className="fields">
        <label>
          Calendar month
          <input
            type="month"
            min="1900-01"
            max="2100-12"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </label>
        <Choice
          buttons
          label="Monthly view"
          items={views}
          value={view}
          set={(v) => {
            set(v);
            find('');
          }}
        />
        <label>
          Filter rows
          <input type="search" value={query} onChange={(e) => find(e.target.value)} />
        </label>
      </div>
      <p>
        {site.zone} · {settings.zodiac} ·{' '}
        {view === 'Exact transits'
          ? 'Directed aspects include partial aspects. Oppositions and conjunctions appear once per pair. Three-hour samples can miss brief reversals.'
          : view === 'Panchang'
            ? 'Arrows show end times within each civil day. Find Moon sign changes in Exact transits.'
            : view === 'Hora ends'
              ? 'Hours start at sunrise. +1 means the following day.'
              : 'Positions at local noon.'}
      </p>
      {error ? (
        <p role="alert">Unable to calculate this month. Choose a month from 1900 to 2100.</p>
      ) : table ? (
        <>
          <button
            type="button"
            className="text-btn"
            onClick={() =>
              saveFile(
                'planets-' + month + '.csv',
                [table.headers, ...rows]
                  .map((r) => r.map((v) => '"' + v.replaceAll('"', '""') + '"').join(','))
                  .join('\n'),
                'text/csv',
              )
            }
          >
            Export month CSV
          </button>
          <Grid {...table} rows={rows} />
          {rows.length === 0 && <p>No entries.</p>}
        </>
      ) : (
        <p role="status">Calculating month…</p>
      )}
    </>
  );
}
