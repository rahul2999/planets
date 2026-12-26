import { useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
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
          items={['Examples', 'End time', 'Position']}
          value={mode}
          set={change}
        />
        {mode === 'Examples' && <RegionalExamples method={method} bija={bija} />}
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
