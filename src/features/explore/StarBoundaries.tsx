import { useState } from 'react';
import { arcText, compareStars, starSchemes } from '../../astrology/starArcs';
import { shares, lunarPart, grahaParts } from '../../astrology/lunarParts';
import { planets, mansion, type Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import { Grid } from '../reports/ReportSections';

const range = (a: number, b: number) => arcText(a) + ' – ' + arcText(b);
export function StarBoundaries({ data, index }: { data: Sky; index: number }) {
  const [anchor, choose] = useState('Sun');
  const [division, select] = useState<(typeof shares)[number]>('D9');
  const moon = data.longitudes[1],
    x = data.longitudes[index];
  return (
    <>
      <details>
        <summary>Compare unequal Nakshatras</summary>
        <p>
          {planets[index]} · D1 · {arcText(x)} from 0° Aries · {data.settings.zodiac}. Intervals include the
          start and exclude the end.
        </p>
        <Grid
          title="Star boundaries"
          headers={['Scheme', 'Star', 'Longitude interval']}
          rows={compareStars(x).map((r) => [r.scheme, r.name, range(r.from, r.end)])}
        />
        <p>
          Equal 27 drives chart Padas, Vimshottari, Tara Bala and the directory. The Abhijit 28 scheme
          shortens Uttara Ashadha and Shravana for special Taras, 28-star Chakras, Ashtottari and
          Shashtihayani.
        </p>
        <p>
          Garga uses 27 variable arcs. Brahma Siddhanta assigns the remaining arc to Abhijit. Both historical
          tables are comparisons only.
        </p>
        <details>
          <summary>All ending longitudes</summary>
          <Grid
            title="Ending points"
            headers={['Star', ...Object.keys(starSchemes)]}
            rows={starSchemes['Abhijit 28'].map(({ name }) => [
              name,
              ...Object.values(starSchemes).map((rows) => {
                const r = rows.find((x) => x.name === name);
                return r ? arcText(r.end) : '—';
              }),
            ])}
          />
        </details>
      </details>
      <details>
        <summary>Lunar subdivisions and graha Tithis</summary>
        <p>
          D1 Moon · {arcText(moon)} from 0° Aries · {mansion(moon).name}. Each scale divides this 13°20′
          Nakshatra into equal arcs.
        </p>
        <Grid
          title="Chandra subdivisions"
          headers={['Scale', 'Part', 'Longitude interval']}
          rows={([60, 12, 36] as const).map((n, i) => {
            const p = lunarPart(moon, n);
            return [['Kriya', 'Avastha', 'Vela'][i], p.part + ' / ' + n, range(p.from, p.to)];
          })}
        />
        <ButtonRow caption label="Amsha division" items={shares} value={division} set={select} />
        <ButtonRow caption label="Tithi origin" items={planets} value={anchor} set={choose} />
        <p>
          Amsha counts from the start of each D1 sign. Measure forward from {anchor} in 12° steps. Only the
          Moon from the Sun gives the calendar Tithi. Other pairs are angular comparisons.
        </p>
        <Grid
          title="Graha Amsha and Tithi"
          headers={['Planet', division + ' part', 'Ruler', 'Sign', 'Arc from ' + anchor, 'Tithi']}
          rows={grahaParts(data.longitudes, planets.indexOf(anchor), division).map((r) => [
            r.planet,
            String(r.number),
            r.ruler,
            r.sign,
            arcText(r.distance),
            r.tithi,
          ])}
        />
      </details>
    </>
  );
}
