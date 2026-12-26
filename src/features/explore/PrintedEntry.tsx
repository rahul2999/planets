import { useState } from 'react';
import { limbNames } from '../../astrology/calendar';
import { signs } from '../../astrology/chart';
import { planets, day } from '../../astrology/sky';
import { printedDays, printedPositions } from '../../astrology/panchangaChecks';
import {
  compareEnding,
  comparePosition,
  distinctCorrections,
  printedClock,
  printedEnding,
  printedInstant,
  printedLongitude,
  parts,
  type Part,
} from '../../astrology/printedEntry';
import { ButtonRow } from '../../components/ButtonRow';
import { saveFile } from '../../downloads/reports';
import { Grid } from '../reports/ReportSections';

const integer = (value: string) => (/^\d+$/.test(value) ? Number(value) : NaN);
const signed = (value: number) => (value > 0 ? '+' : '') + value.toFixed(1);
function Digits({
  label,
  max,
  value,
  set,
}: {
  label: string;
  max: number;
  value: string;
  set: (n: string) => void;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}

function PageDate({ date, set }: { date: string; set: (value: string) => void }) {
  return (
    <label>
      Printed date
      <input
        type="date"
        min="1900-01-01"
        max="2100-12-31"
        value={date}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}

function Comparison({ title, entry, rows }: { title: string; entry: object; rows: string[][] }) {
  const [source, setSource] = useState('');
  const headers = ['Correction', 'Calculated', 'Difference'];
  function download() {
    const record = {
      format: 'planets-panchanga-check',
      version: 1,
      source: source.trim(),
      timeZone: 'IST (+05:30)',
      entry,
      headers,
      rows,
    };
    saveFile('planets-panchanga-check.json', JSON.stringify(record, null, 2), 'application/json');
  }
  return (
    <>
      <Grid title={title} headers={headers} rows={rows} />
      <p>Differences are calculated minus printed. Only corrections that can affect this entry are shown.</p>
      <div className="fields">
        <label>
          Edition and page (optional)
          <input value={source} maxLength={140} onChange={(e) => setSource(e.target.value)} />
        </label>
        <button type="button" className="text-btn" onClick={download}>
          Export check as JSON
        </button>
      </div>
    </>
  );
}

export function CheckEnding() {
  const [date, setDate] = useState(''),
    [rise, setRise] = useState('');
  const [key, pick] = useState<Part>('Tithi'),
    [name, choose] = useState<string>();
  const [mode, change] = useState('IST'),
    [clock, setClock] = useState(''),
    [when, setWhen] = useState('Same day');
  const [ghati, setGhati] = useState(''),
    [pala, setPala] = useState('');
  const time =
    mode === 'IST' ? { clock, nextDay: when === 'Next day' } : { ghati: integer(ghati), pala: integer(pala) };
  const entry = printedEnding(date, rise, time);
  function example() {
    const page = printedDays.find((row) => row.date === '2025-02-05');
    const event = page?.events.find(([part]) => part === key);
    if (!page || !event) return;
    const [, expected, at] = event;
    setDate(page.date);
    setRise(page.rise);
    choose(expected);
    if ('clock' in at) {
      change('IST');
      setClock(at.clock);
      setWhen(at.nextDay ? 'Next day' : 'Same day');
    } else {
      change('Ghati and pala');
      setGhati(String(at.ghati));
      setPala(String(at.pala));
    }
  }
  return (
    <>
      <p>
        Use the event in effect at the printed sunrise. Enter Indian Standard Time (UTC+05:30). Checks stay in
        this tab.
      </p>
      <ButtonRow
        caption
        label="Printed part"
        items={parts}
        value={key}
        set={(v) => {
          if (v !== key) {
            pick(v);
            choose(undefined);
          }
        }}
      />
      <ButtonRow caption label="Printed name" items={limbNames[key]} value={name} set={choose} />
      <div className="fields page-inputs">
        <PageDate date={date} set={setDate} />
        <label>
          Sunrise · IST
          <input type="time" value={rise} onChange={(e) => setRise(e.target.value)} />
        </label>
      </div>
      <ButtonRow
        caption
        label="End time format"
        items={['IST', 'Ghati and pala']}
        value={mode}
        set={change}
      />
      {mode === 'IST' ? (
        <>
          <div className="fields page-inputs">
            <label>
              Printed end · IST
              <input type="time" step={1} value={clock} onChange={(e) => setClock(e.target.value)} />
            </label>
            <ButtonRow label="End date" items={['Same day', 'Next day']} value={when} set={setWhen} />
          </div>
        </>
      ) : (
        <div className="fields page-inputs">
          <Digits label="Ghati" max={119} value={ghati} set={setGhati} />
          <Digits label="Pala" max={59} value={pala} set={setPala} />
        </div>
      )}
      <button type="button" className="text-btn" onClick={example}>
        Use Darbhanga {key} example
      </button>
      {!entry ? (
        <p role="status">
          {mode === 'IST'
            ? 'Enter an ending after sunrise. Choose Next day if it falls after midnight.'
            : 'Count from sunrise. Use 0–119 ghatis and 0–59 palas.'}
        </p>
      ) : !name ? (
        <p role="status">Choose the name printed on the page.</p>
      ) : (
        <Comparison
          title={name + ' · ' + printedClock(entry.reference, date) + ' IST'}
          entry={{ date, rise, part: key, name, time }}
          rows={distinctCorrections().map(({ method, bija, label }) => {
            const row = compareEnding(entry, key, name, method, bija);
            return [
              label,
              printedClock(row.end, date),
              row.offset === null ? 'Found ' + row.name : signed(row.offset) + ' min',
            ];
          })}
        />
      )}
    </>
  );
}

export function CheckPosition() {
  const [date, setDate] = useState(''),
    [mode, change] = useState('End of day'),
    [clock, setClock] = useState('');
  const [body, pick] = useState('Mercury'),
    [sign, choose] = useState<string>();
  const [deg, setDeg] = useState(''),
    [min, setMin] = useState(''),
    [sec, setSec] = useState('0');
  const midnight = mode === 'End of day';
  const base = printedInstant(date, midnight ? '00:00' : clock);
  const at = base === undefined ? undefined : base + (midnight ? day : 0);
  const position = printedLongitude(signs.indexOf(sign ?? ''), integer(deg), integer(min), integer(sec));
  function example() {
    const row = printedPositions.find(([i]) => planets[i] === 'Mercury');
    if (!row) return;
    const [i, s, d, m, seconds] = row;
    setDate('2025-01-30');
    change('End of day');
    pick(planets[i]);
    choose(signs[s]);
    setDeg(String(d));
    setMin(String(m));
    setSec(String(seconds));
  }
  return (
    <>
      <p>
        Use the time stated on the page. End of day means midnight at the end of the printed date. Checks stay
        in this tab.
      </p>
      <ButtonRow
        caption
        label="Position time"
        items={['End of day', 'IST clock']}
        value={mode}
        set={change}
      />
      <div className="fields page-inputs">
        <PageDate date={date} set={setDate} />
        {!midnight && (
          <label>
            Position · IST
            <input type="time" step={1} value={clock} onChange={(e) => setClock(e.target.value)} />
          </label>
        )}
      </div>
      <ButtonRow caption label="Printed body" items={planets} value={body} set={pick} />
      <ButtonRow
        caption
        label="Printed sign"
        items={signs}
        value={sign}
        set={choose}
        display={(v) => signs.indexOf(v) + ' · ' + v}
      />
      <div className="fields page-inputs angle">
        <Digits label="Degrees" max={29} value={deg} set={setDeg} />
        <Digits label="Minutes" max={59} value={min} set={setMin} />
        <Digits label="Seconds" max={59} value={sec} set={setSec} />
      </div>
      <button type="button" className="text-btn" onClick={example}>
        Use Darbhanga Mercury example
      </button>
      {at === undefined || position === undefined ? (
        <p role="status">
          Enter the date, sign and position. Use 0–29 degrees and 0–59 for minutes and seconds.
        </p>
      ) : (
        <Comparison
          title={body + ' · ' + position.toFixed(4) + '° at ' + printedClock(at, date) + ' IST'}
          entry={{
            date,
            time: midnight ? '24:00' : clock,
            body,
            sign,
            degrees: +deg,
            minutes: +min,
            seconds: +sec,
          }}
          rows={distinctCorrections(body).map(({ method, bija, label }) => {
            const row = comparePosition(at, planets.indexOf(body), position, method, bija);
            return [label, row.computed.toFixed(4) + '°', signed(row.offset) + '′'];
          })}
        />
      )}
    </>
  );
}
