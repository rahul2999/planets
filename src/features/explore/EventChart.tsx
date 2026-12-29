import { BinaryChoice } from '../../components/BinaryChoice';
import { mudda, progressed } from '../../astrology/annual';
import { schemes } from '../../astrology/dashas';
import { planetarySystems } from '../../astrology/planetaryPeriods';
import { signChoices } from '../../astrology/signSystems';
import { CompressedPeriods } from './CompressedPeriods';
import { Sahams } from './Sahams';
import { useState } from 'react';
import { planets, position, nakshatraLabel, sky, day, type Sky } from '../../astrology/sky';
import { events, calendar, limbs } from '../../astrology/calendar';
import { inRange } from '../../astrology/events';
import { project } from '../../astrology/customVarga';
import { divide } from '../../astrology/varga';
import { vargas, type Division } from '../../astrology/divisions';
import { title } from '../charts/layout';
import { Choice, Plot } from './Controls';
import { Grid } from '../reports/ReportSections';
import { instant } from '../../locations/time';
export { instant };
export function EventChart({
  data,
  at,
  duration,
  solarYear,
}: {
  data: Sky;
  at: number;
  duration?: number;
  solarYear?: boolean;
}) {
  const [id, set] = useState<Division>('D1'),
    [rise, toggle] = useState(false),
    [seed, pick] = useState('Event Moon');
  const [showMudda, openMudda] = useState(false);
  const annual = solarYear && duration ? mudda(data, at) : undefined;
  if (!inRange(at)) return <p>Chart time is outside 1900–2100.</p>;
  const time = rise ? events(at, data.site, data.settings).Sunrise : at;
  return (
    <div className="report">
      <BinaryChoice value={rise} set={toggle}>
        Use sunrise on this local date
      </BinaryChoice>
      {time === undefined ? (
        <p>No sunrise on this date.</p>
      ) : (
        <Snapshot
          key={at}
          anchor={at}
          year={annual?.completed ?? Math.floor((at - data.at) / (365.25636 * day) + 0.001)}
          data={data}
          time={time}
          duration={duration}
          seed={seed}
          pick={pick}
          id={id}
          set={set}
        />
      )}
      {annual && duration && (
        <details onToggle={(e) => openMudda(e.currentTarget.open)}>
          <summary>Mudda Dasha · {planets[annual.lord]}</summary>
          <p>
            {annual.completed} completed years · Birth Moon advanced one star per year. This matches
            compressed Vimshottari with the progressed Moon. The event Moon can give a different start.
          </p>
          <p>
            {planets[annual.lord]} · {annual.balance.toFixed(2)} of {annual.full} days left on the 360-day
            scale. This gives {((annual.balance * duration) / (360 * day)).toFixed(2)} days from the solar
            return. The elapsed share returns at the end of the year.
          </p>
          {showMudda && (
            <CompressedPeriods
              key={at}
              system="Vimshottari"
              event={sky(at, data.site, data.settings)}
              start={at}
              duration={duration}
              seed={annual.seed}
              entry={(ms) => <EventChart data={data} at={ms} />}
              label="Mudda"
            />
          )}
        </details>
      )}
    </div>
  );
}
function Snapshot({
  anchor,
  year,
  data,
  time,
  duration,
  seed,
  pick,
  id,
  set,
}: {
  anchor: number;
  year: number;
  data: Sky;
  time: number;
  duration?: number;
  seed: string;
  pick: (s: string) => void;
  id: Division;
  set: (id: Division) => void;
}) {
  const [step, change] = useState(String(year));
  const [family, choose] = useState('Planetary');
  const [planetary, setPlanetary] = useState(planetarySystems[0]);
  const [sign, setSign] = useState<string>(signChoices[0]);
  const system = family === 'Sign' ? sign : planetary;
  const seeded = !!schemes[system] || system === 'Kalachakra' || system === 'Rasi-Bhukta Vimshottari';
  const [active, toggle] = useState(false);
  const [annual, open] = useState(false);
  const s = sky(time, data.site, data.settings),
    chart = project(s, (x) => divide(x, id));
  const cal = calendar(time, data.site, data.settings);
  const fmt = (n: number) => instant(n, data.site.zone);
  const l = limbs(s.longitudes[0], s.longitudes[1]);
  const start = seed.startsWith('Progressed')
    ? progressed(data, +step, seed.endsWith('Lagna'))
    : seed === 'Natal Moon'
      ? data.longitudes[1]
      : seed === 'Natal Lagna'
        ? data.asc
        : seed === 'Event Lagna'
          ? s.asc
          : s.longitudes[1];
  const scale = duration && duration > 0 ? duration : undefined;
  const periods = (key: string) => (
    <CompressedPeriods
      key={scale + '-' + time}
      event={s}
      seed={seeded ? start : s.longitudes[1]}
      duration={scale ?? 0}
      start={anchor}
      system={key}
      entry={(ms) => <EventChart key={ms} data={data} at={ms} />}
    />
  );
  const valid =
    !seed.startsWith('Progressed') || (step !== '' && Number.isInteger(+step) && Math.abs(+step) <= 1000);
  return (
    <>
      <p>
        {fmt(time)} · {data.site.zone}
      </p>
      <p>
        {cal.vara} · {cal.month} · {l.Tithi} · {l.Nakshatra} · {l.Yoga} · {l.Karana}
      </p>
      <Choice buttons label="Event division" value={id} items={vargas} display={title} set={set} />
      <Plot data={chart} />
      <Grid
        title="Event positions"
        headers={['Point', 'Birth D1', 'Event ' + id, id + ' Nakshatra']}
        rows={['Lagna', ...planets].map((name, i) => [
          name,
          position(i ? data.longitudes[i - 1] : data.asc),
          position(i ? chart.longitudes[i - 1] : chart.asc),
          nakshatraLabel(i ? chart.longitudes[i - 1] : chart.asc),
        ])}
      />
      <Sahams data={s} />
      {scale && (
        <details onToggle={(e) => toggle(e.currentTarget.open)}>
          <summary>
            Compressed {system} · {Number((scale / day).toFixed(5)) || 'under 0.00001'} days
          </summary>
          {active && (
            <>
              <Choice
                buttons
                label="Period family"
                items={['Planetary', 'Sign']}
                value={family}
                set={choose}
              />
              <Choice
                buttons
                label="Compressed system"
                items={family === 'Sign' ? signChoices : planetarySystems}
                value={system}
                set={family === 'Sign' ? setSign : setPlanetary}
              />
              {seeded && (
                <>
                  <Choice
                    buttons
                    label="Starting point"
                    items={[
                      'Event Moon',
                      'Event Lagna',
                      'Natal Moon',
                      'Natal Lagna',
                      'Progressed Moon',
                      'Progressed Lagna',
                    ]}
                    value={seed}
                    set={pick}
                  />
                  {seed.startsWith('Progressed') && (
                    <>
                      <label>
                        Progression years
                        <input
                          type="number"
                          min="-1000"
                          max="1000"
                          step="1"
                          value={step}
                          onChange={(e) => change(e.target.value)}
                        />
                      </label>
                      <p>Advance the natal Moon by one star or Lagna by one sign per year.</p>
                    </>
                  )}
                  {valid && <p>Seed · {position(start)}</p>}
                </>
              )}
              {!seeded || valid ? (
                periods(system)
              ) : (
                <p role="alert">Enter whole years between −1000 and 1000.</p>
              )}
            </>
          )}
        </details>
      )}
      {scale && (
        <details onToggle={(e) => open(e.currentTarget.open)}>
          <summary>Patyayini Dasha</summary>
          {annual && periods('Patyayini')}
        </details>
      )}
    </>
  );
}
