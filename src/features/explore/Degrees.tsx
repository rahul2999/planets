import { useState } from 'react';
import { bhagas, drekkanaNature, lunarTables, placements, type Placement } from '../../astrology/bhaga';
import { planets, position, type Sky } from '../../astrology/sky';
import { Grid } from '../reports/ReportSections';
import { Choice } from './Controls';

export function Degrees({ data }: { data: Sky }) {
  const [table, select] = useState(lunarTables[0]);
  const [edge, set] = useState<Placement>('End');
  const report = bhagas(data, table, edge);
  const matched = planets.filter((_, i) => report.planets[i].inside);
  const range = (r: typeof report.moon) => r.start + '° to ' + r.end + '°';
  return (
    <>
      <section className="panel report">
        <h2>Special degrees</h2>
        <p>These are traditional classifications of birth positions. They do not predict harm or lifespan.</p>
        <div className="fields">
          <Choice label="Moon table" value={table} items={lunarTables} set={select} />
          <Choice label="Mrityu Bhaga degree" value={edge} items={placements} set={set} />
        </div>
        <p role="status">
          <strong>Mrityu Bhaga</strong> · {matched.join(', ') || 'No matches'}
        </p>
        <p>
          <strong>Moon’s Pushkara Bhaga</strong> · {report.moon.inside ? 'Inside' : 'Outside'}{' '}
          {range(report.moon)} · Jataka Parijata
        </p>
        <Grid
          title="Mrityu Bhaga"
          headers={['Planet', 'Birth position', 'Target', 'Distance', 'Range', 'Inside']}
          rows={report.planets.map((r, i) => [
            planets[i],
            position(data.longitudes[i]),
            r.degree + '°',
            r.distance.toFixed(3) + '°',
            range(r),
            r.inside ? 'Yes' : 'No',
          ])}
        />
        <p>
          Distance measures the gap to the numbered degree within the sign. Changing the range keeps this
          target fixed. Each range includes its start and excludes its end. The Moon table changes the lunar
          Mrityu Bhaga only. Pushkara uses the full numbered degree.
        </p>
      </section>
      <section className="panel report">
        <h2>Drekkana images</h2>
        <p>Each sign has three parts of 10°. A dash means none of the seven listed attributes applies.</p>
        <Grid
          title="Drekkana by placement"
          headers={['Point', 'Position', 'Third', 'Attributes']}
          rows={[data.asc, ...data.longitudes].map((v, i) => {
            const r = drekkanaNature(v);
            return [i ? planets[i - 1] : 'Lagna', position(v), String(r.number), r.tags.join(', ') || '—'];
          })}
        />
      </section>
    </>
  );
}
