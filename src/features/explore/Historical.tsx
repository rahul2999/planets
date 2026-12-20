import { useState } from 'react';
import { historical, type CivilDate } from '../../astrology/historical';
import {
  position,
  nakshatraLabel,
  mansion,
  planets,
  defaults,
  type Sky,
  type Settings,
} from '../../astrology/sky';
import { chartFor, divide } from '../../astrology/varga';
import type { Division } from '../../astrology/divisions';
import { limbs } from '../../astrology/calendar';
import { Kundli } from '../charts/Kundli';
import { readFrom } from '../charts/reference';
import { References, useReference, FirstHouse } from '../charts/References';
import { Grid } from '../reports/ReportSections';
import { Varga, Choice } from './Controls';

function HistoricalView({ data }: { data: Sky }) {
  const [id, set] = useState<Division>('D1');
  const [i, choose] = useState(0);
  const original = chartFor(data, id);
  const ref = useReference(id, original.ascendant);
  const chart = readFrom(original, ref.value);
  const current = chart.bodies[i];
  const l = limbs(data.longitudes[0], data.longitudes[1]);
  return (
    <>
      <p>
        {data.settings.zodiac} · {l.Tithi} · Moon in {mansion(data.longitudes[1]).name}
      </p>
      <Varga label="Historical division" value={id} set={set} />
      <div className="historical-chart">
        <FirstHouse {...ref} />
        <Kundli
          {...chart}
          onReference={ref.set}
          selected={current}
          highlight={[]}
          south={false}
          east={false}
          symbols={false}
          onSelect={(b) => choose(chart.bodies.indexOf(b))}
        />
        <p>
          {planets[i]} · {position(divide(data.longitudes[i], id))} · House {current.house}
        </p>
      </div>
      <Grid
        title="Historical positions"
        headers={['Point', id + ' position', 'House', 'Nakshatra']}
        rows={[
          [
            'Lagna',
            position(divide(data.asc, id)),
            String(((original.ascendant + 12 - ref.value) % 12) + 1),
            nakshatraLabel(divide(data.asc, id)),
          ],
          ...chart.bodies.map((b, j) => [
            planets[j],
            position(divide(data.longitudes[j], id)),
            String(b.house),
            nakshatraLabel(divide(data.longitudes[j], id)),
          ]),
        ]}
      />
    </>
  );
}

export default function Historical({
  data,
  settings = data?.settings ?? defaults,
  site = data?.site,
}: {
  data?: Sky;
  settings?: Settings;
  site?: Sky['site'];
}) {
  const utc = new Date(data?.at ?? Date.UTC(2000, 0, 1, 12));
  const [year, changeYear] = useState(String(utc.getUTCFullYear())),
    [era, changeEra] = useState<CivilDate['era']>('CE');
  const [calendar, changeCalendar] = useState<CivilDate['calendar']>('Gregorian');
  const [month, changeMonth] = useState(String(utc.getUTCMonth() + 1)),
    [day, changeDay] = useState(String(utc.getUTCDate()));
  const [clock, changeClock] = useState('UT'),
    [offset, changeOffset] = useState('0');
  const [time, setTime] = useState(utc.toISOString().slice(11, 19));
  const [lat, latitude] = useState(site ? String(site.lat) : ''),
    [lon, longitude] = useState(site ? String(site.lon) : '');
  const shift = clock === 'UT' ? 0 : clock === 'Local mean time' ? +lon * 4 : offset === '' ? NaN : +offset;
  const result =
    lat !== '' && lon !== ''
      ? historical(
          { day: +day, month: +month, year: +year, calendar, era },
          time,
          shift,
          +lat,
          +lon,
          settings,
        )
      : undefined;
  const alt = result?.alternate;
  return (
    <section className="report historical">
      <p>
        5400 BCE to 5400 CE. Use one calendar throughout. Dates outside 1900–2100 use extrapolated planetary
        positions and Earth rotation. Treat them as estimates.
      </p>
      <div className="fields">
        <Choice label="Calendar" value={calendar} set={changeCalendar} items={['Gregorian', 'Julian']} />
        <Choice label="Era" value={era} set={changeEra} items={['CE', 'BCE']} />
        <label>
          Year
          <input type="number" min={1} max={5400} value={year} onChange={(e) => changeYear(e.target.value)} />
        </label>
        <label>
          Month
          <input type="number" min={1} max={12} value={month} onChange={(e) => changeMonth(e.target.value)} />
        </label>
        <label>
          Day of month
          <input type="number" min={1} max={31} value={day} onChange={(e) => changeDay(e.target.value)} />
        </label>
        <label>
          Chart time
          <input type="time" step={1} value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <Choice
          label="Clock"
          value={clock}
          set={changeClock}
          items={['UT', 'Local mean time', 'Fixed offset']}
        />
        {clock === 'Fixed offset' && (
          <label>
            Minutes east of UT
            <input
              type="number"
              min={-840}
              max={840}
              value={offset}
              onChange={(e) => changeOffset(e.target.value)}
            />
          </label>
        )}
        <label>
          Latitude
          <input type="number" step="any" value={lat} onChange={(e) => latitude(e.target.value)} />
        </label>
        <label>
          Longitude
          <input type="number" step="any" value={lon} onChange={(e) => longitude(e.target.value)} />
        </label>
      </div>
      <p>
        Use negative values for south and west. UT means Universal Time. No time zone or daylight adjustment
        is inferred.
      </p>
      {!result || !alt ? (
        <p role="status">
          {!lat || !lon
            ? 'Enter both coordinates or choose a birthplace before opening this tool.'
            : 'Check the date, time, offset and coordinates. Year zero and the poles are excluded.'}
        </p>
      ) : (
        <>
          <p role="status">
            JD {result.jd.toFixed(6)} · {alt.calendar} {alt.day}/{alt.month}/{alt.year} {alt.era}{' '}
            (day/month/year)
          </p>
          <References>
            <HistoricalView data={result.data} />
          </References>
        </>
      )}
    </section>
  );
}
