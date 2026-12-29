import { useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { cityChecks, editions, samples, titles, type Edition } from '../../astrology/regionalPanchangas';
import { aadityaChecks } from '../../astrology/aaditya';
import { CheckEnding, CheckPosition } from './PrintedEntry';
import { traditionalEnd } from '../../astrology/traditionalCalendar';
import { darbhangaPositions, almanacEndings } from '../../astrology/panchangaChecks';
import type { MandaMethod, Bija } from '../../astrology/makaranda';
import { parts, printedClock } from '../../astrology/printedEntry';
import { localClock } from '../../locations/step';
import { Grid } from '../reports/ReportSections';

type Options = { method: MandaMethod; bija: Bija };
export function TraditionalCalendar({ at, zone, method, bija }: Options & { at: number; zone: string }) {
  const [mode, change] = useState('Examples');
  return (
    <>
      <Grid
        title="Traditional Panchang"
        headers={['Part', 'At chart time', 'Ends · ' + zone]}
        rows={parts.map((key) => {
          const { name, end } = traditionalEnd(at, key, method, bija);
          const local = localClock(end, zone);
          return [key, name, local.date + ' · ' + local.time.slice(0, 5)];
        })}
      />
      <details>
        <summary>Compare printed Panchangas</summary>
        <ButtonRow
          label="Panchanga comparison"
          items={['Examples', 'Editions', 'End time', 'Position']}
          value={mode}
          set={change}
        />
        {mode === 'Examples' && <RegionalExamples method={method} bija={bija} />}
        {mode === 'Editions' && <EditionChecks method={method} bija={bija} />}
        <div hidden={mode !== 'End time'}>
          <CheckEnding />
        </div>
        <div hidden={mode !== 'Position'}>
          <CheckPosition />
        </div>
      </details>
    </>
  );
}

const signed = (n: number) => (n > 0 ? '+' : '') + n.toFixed(1);
function RegionalExamples({ method, bija }: Options) {
  const [part, setPart] = useState('All');
  const endings = almanacEndings(method, bija).filter((r) => part === 'All' || r.key === part);
  return (
    <>
      <p>
        Fixed examples · {method} · {bija}. Differences are calculated minus printed. Choose End time or
        Position to check your own page.
      </p>
      <Grid
        title="Darbhanga · 30 Jan 2025"
        headers={['Body', 'Printed', 'Calculated', 'Difference']}
        rows={darbhangaPositions(method, bija).map((r) => [
          r.name,
          r.reference.toFixed(4) + '°',
          r.computed.toFixed(4) + '°',
          signed(r.offset) + '′',
        ])}
      />
      <p>
        University Panchang, Magha Shukla. Positions use midnight at the end of 30 January in India. A prime
        (′) means an arcminute.
      </p>
      <ButtonRow label="Filter printed endings" items={['All', ...parts]} value={part} set={setPart} />
      <Grid
        title="Printed Panchanga endings"
        headers={['Date', 'Printed event', 'Printed IST', 'Calculated IST', 'Difference']}
        rows={endings.map((r) => [
          r.date + ' · ' + r.key,
          r.expected,
          printedClock(r.reference, r.date),
          printedClock(r.end, r.date),
          r.offset === null ? 'Found ' + r.name : signed(r.offset) + ' min',
        ])}
      />
      <p>
        2025 · Darbhanga University Panchang. 2026 · Maithili Panchang, Patna. All times use Indian Standard
        Time. +1 means the following day. For Nakshatra, Yoga and Karana, add the printed ghatis and palas to
        sunrise. Comparisons apply only to these dates.
      </p>
    </>
  );
}

function Aaditya({ method, bija }: Options) {
  const rows = aadityaChecks(method, bija);
  const count = rows.filter((r) => r.name === r.expected).length;
  return (
    <section aria-label="Aaditya checks">
      <h3>Cover dates · Samvat 2083</h3>
      <p>
        {count} of {rows.length} Tithis match at sunrise · {method} · {bija}
      </p>
      <p>
        The 2026–27 cover gives the day labels beside Jupiter and Venus notices. Their times describe
        planetary events. The sunrise and Tithi endings below come from Vinay Jha’s separate Kashi daily
        table, read in IST.
      </p>
      <div className="windows">
        {rows.map((r) => (
          <section key={r.date}>
            <h4>
              {r.date} · {r.notice}
            </h4>
            <dl>
              <div>
                <dt>Cover</dt>
                <dd>{r.expected}</dd>
              </div>
              <div>
                <dt>At {r.rise} sunrise</dt>
                <dd>{r.name}</dd>
              </div>
              <div>
                <dt>Kashi ending</dt>
                <dd>{printedClock(r.reference, r.date)}</dd>
              </div>
              {r.offset === null ? (
                <div>
                  <dt>Different Tithi</dt>
                  <dd>Times not compared</dd>
                </div>
              ) : (
                <>
                  <div>
                    <dt>Calculated end</dt>
                    <dd>{printedClock(r.end, r.date)}</dd>
                  </div>
                  <div>
                    <dt>Difference</dt>
                    <dd>{signed(r.offset)} min</dd>
                  </div>
                </>
              )}
            </dl>
          </section>
        ))}
      </div>
      <p>
        On 28 October the Kashi sunrise positions put the Moon just 59″ past the 204° boundary from the Sun. A
        small change can shift the day label. +1 means the following civil day.
      </p>
    </section>
  );
}

function EditionChecks({ method, bija }: Options) {
  const [title, pick] = useState<Edition>('Aaditya');
  const [source, show] = useState('Cover dates');
  const [date, choose] = useState(samples[0].date);
  const { city, publisher } = editions[title];
  const cover = title === 'Aaditya' && source === 'Cover dates';
  return (
    <>
      <ButtonRow label="Print title" caption items={titles} value={title} set={pick} />
      <h3>
        {title} · {city}
      </h3>
      <p>{publisher}</p>
      {title === 'Aaditya' && (
        <ButtonRow label="Aaditya source" items={['Cover dates', 'City table']} value={source} set={show} />
      )}
      {cover ? (
        <Aaditya method={method} bija={bija} />
      ) : (
        <>
          <p>
            {city === 'Mainpuri'
              ? 'Sunrise reference only. No Parmaartha entries have been verified.'
              : 'Separate city table · Vinay Jha’s local Surya Siddhanta Panchanga. No printed timings verified for this title.'}
          </p>
          <ButtonRow label="Reference date" items={samples.map((s) => s.date)} value={date} set={choose} />
          <CityComparison city={city} date={date} method={method} bija={bija} />
        </>
      )}
    </>
  );
}

function CityComparison({
  city,
  date,
  method,
  bija,
}: Options & { city: (typeof editions)[Edition]['city']; date: string }) {
  const day = samples.find((s) => s.date === date);
  if (!day) return null;
  const check = cityChecks(city, day, method, bija);
  const fmt = (t: number) => printedClock(t, date);
  return (
    <section aria-label="City comparison">
      <p>
        Sunrise {check.rise} IST · {method} · {bija}
      </p>
      {check.kind === 'solar' ? (
        <>
          <p>
            Time and Date · Mainpuri solar calendar. Apparent sunrise at 27.23° N, 79.02° E{' '}
            {check.calculated !== undefined && check.offset !== null
              ? '· ' + fmt(check.calculated) + ' (' + signed(check.offset) + ' min)'
              : 'unavailable'}
            .
          </p>
          <Grid
            title="Model only at the reference sunrise"
            headers={['Part', 'Calculated', 'Ends · IST']}
            rows={check.predictions.map((r) => [r.key, r.name, fmt(r.end)])}
          />
        </>
      ) : (
        <>
          <Grid
            title="City table endings"
            headers={['Part', 'At sunrise', 'Source IST', 'Calculated IST', 'Difference']}
            rows={check.endings.map((r) => [
              r.key,
              r.expected,
              fmt(r.reference),
              r.offset === null ? r.name : fmt(r.end),
              r.offset === null ? 'Different name' : signed(r.offset) + ' min',
            ])}
          />
          <Grid
            title="Sunrise positions"
            headers={['Body', 'Source', 'Calculated', 'Difference']}
            rows={check.positions.map((r) => [
              r.name,
              r.reference.toFixed(4) + '°',
              r.computed.toFixed(4) + '°',
              signed(r.offset) + '′',
            ])}
          />
        </>
      )}
      <p>Difference is calculated minus source. +1 means the next day. A prime (′) means an arcminute.</p>
    </section>
  );
}
