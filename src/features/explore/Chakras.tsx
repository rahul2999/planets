import { useState, useMemo } from 'react';
import { annual, patterns, seedOf } from '../../astrology/chakra';
import { dateISO } from '../../astrology/calendar';
import { ring } from '../../astrology/points';
import { sky, type Sky } from '../../astrology/sky';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { inRange } from '../../astrology/events';
import { Bhadra, StarDiagram, Sudarsana, Tripataki } from './ChakraDiagrams';
import { Choice } from './Controls';
import { instant } from './EventChart';
const modes = ['Sudarsana', 'Sarvatobhadra', ...patterns, 'Tripataki'] as const;
export function Chakras({ data }: { data: Sky }) {
  const [mode, pick] = useState<(typeof modes)[number]>('Sudarsana');
  const [basis, select] = useState('Birth'),
    [year, setYear] = useState('1'),
    [seed, choose] = useState('Automatic');
  const [date, setDate] = useState(dateISO(localDate(new Date(), data.site.zone)));
  const source = mode === 'Tripataki' ? 'Solar return' : basis;
  const s = useMemo(() => {
    if (source === 'Solar return') return annual(data, +year);
    if (source === 'Birth') return data;
    const t = resolveWall(date, '12:00', data.site.zone)[0];
    return inRange(t) ? sky(t, data.site, data.settings) : undefined;
  }, [source, date, data, year]);
  const name =
    s && mode !== 'Tripataki' && mode !== 'Sudarsana' && mode !== 'Sarvatobhadra'
      ? ring[seedOf(mode, data, s, source === 'Solar return')]
      : undefined;
  return (
    <section className="panel report">
      <h2>Chakras</h2>
      <div className="fields">
        <Choice
          buttons
          label="Chakra"
          value={mode}
          items={modes}
          set={(v) => {
            pick(v);
            choose('Automatic');
          }}
        />
        {mode !== 'Tripataki' && (
          <Choice
            buttons
            label="Chart moment"
            value={basis}
            items={['Birth', 'Local noon', 'Solar return']}
            set={select}
          />
        )}
        {source === 'Local noon' && (
          <label>
            Transit day
            <input
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        )}
        {source === 'Solar return' && (
          <label>
            Year of life
            <input type="number" min="1" max="201" value={year} onChange={(e) => setYear(e.target.value)} />
          </label>
        )}
        {name && (
          <Choice
            label="Starting star"
            value={seed}
            set={choose}
            items={['Automatic', ...ring]}
            display={(v) => (v === 'Automatic' ? 'Auto · ' + name : v)}
          />
        )}
      </div>
      {s ? (
        <>
          <p>
            {instant(s.at, data.site.zone)} · {data.site.zone}
          </p>
          {mode === 'Tripataki' ? (
            <Tripataki birth={data} s={s} year={+year} />
          ) : mode === 'Sudarsana' ? (
            <Sudarsana s={s} />
          ) : mode === 'Sarvatobhadra' ? (
            <Bhadra s={s} />
          ) : (
            <StarDiagram
              mode={mode}
              s={s}
              natal={data}
              seed={ring.indexOf(seed === 'Automatic' ? (name ?? ring[0]) : seed)}
            />
          )}
        </>
      ) : (
        <p role="alert">Use a whole year starting at 1 or a valid local date within 1900–2100.</p>
      )}
    </section>
  );
}
