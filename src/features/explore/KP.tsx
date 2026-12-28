import { QuestionPoints } from './Prashna';
import { namedPart } from '../../astrology/nadiNames';
import { BinaryChoice } from '../../components/BinaryChoice';
import { useState } from 'react';
import { chain, classical, nadi, prasna } from '../../astrology/kp';
import { planets, position, type Sky } from '../../astrology/sky';
import { chartHouses, defaultAnchor } from '../../astrology/houses';
import { divide } from '../../astrology/varga';
import { Grid } from '../reports/ReportSections';
import { Choice, Plot } from './Controls';
const levels = ['Star', 'Sub', 'Sub 2', 'Sub 3', 'Sub 4', 'Sub 5'];
export function KP({ data }: { data: Sky }) {
  const [names, setNames] = useState('C. G. Rajan');
  const [number, edit] = useState('1'),
    [scale, set] = useState('249'),
    [uniform, choose] = useState(false);
  const [origin, pick] = useState('Moon'),
    [depth, level] = useState('Sub');
  const anchor = data.settings.anchor ?? defaultAnchor(data.settings.houses);
  const cusps = chartHouses(data);
  const points = [
    ...data.longitudes,
    data.asc,
    ...cusps.map((h) => (anchor === 'Start' ? h.start : h.center)),
  ].map((x, i) => ({ name: [...planets, 'Lagna'][i] ?? 'H' + (i - 9), x, ...chain(x) }));
  const selected = points.find((p) => p.name === origin) ?? points[1];
  const index = levels.indexOf(depth);
  const same = points.filter((p) => p.levels[index].start === selected.levels[index].start);
  const r = prasna(+number, +scale as 108 | 249 | 1800, uniform);
  return (
    <>
      <section className="panel report">
        <h2>KP sub-lords</h2>
        <p>
          {data.settings.zodiac} · {data.settings.houses ?? 'Whole sign'} · {anchor}. For KP, choose KP and
          Placidus in chart settings. Each level divides the parent interval in Vimshottari proportions.
        </p>
        {!cusps.length && <p>No cusps available at this latitude.</p>}
        <div className="fields">
          <Choice label="Compare point" items={points.map((p) => p.name)} value={selected.name} set={pick} />
          <Choice label="Match level" items={levels} value={depth} set={level} />
        </div>
        <p>Same interval · {same.map((p) => p.name).join(', ')}</p>
        <Grid
          title="Stars and five sub-levels"
          headers={['Point', 'Position', 'Nakshatra', ...levels]}
          rows={points.map((p) => [p.name, position(p.x), p.star, ...p.names])}
        />
      </section>
      <section className="panel report">
        <h2>Prasna Lagna</h2>
        <div className="fields">
          <Choice buttons label="Number system" items={['108', '249', '1800']} value={scale} set={set} />
          <label>
            Question number
            <input type="number" min="1" max={scale} value={number} onChange={(e) => edit(e.target.value)} />
          </label>
        </div>
        {scale === '1800' && (
          <BinaryChoice value={uniform} set={choose}>
            Uniform Nadi parts
          </BinaryChoice>
        )}
        {r ? (
          <>
            <p>
              {r.start.toFixed(6)}° to {r.end.toFixed(6)}° · Midpoint {position(r.asc)} · {chain(r.asc).star}{' '}
              · Sub {chain(r.asc).names[1]}
            </p>
            <p>Only the rising point changes. Planets stay at the chart time.</p>
            <Plot data={{ ...data, asc: r.asc }} />
            <QuestionPoints data={data} asc={r.asc} />
            <Grid
              title="Prasna divisions"
              headers={['Division', 'Lagna']}
              rows={classical.map((id) => [id, position(divide(r.asc, id))])}
            />
          </>
        ) : (
          <p role="alert">Choose a whole number from 1 to {scale}.</p>
        )}
      </section>
      <section className="panel report">
        <h2>Nadi divisions</h2>
        <p>
          Ordinals count forward in movable signs, backward in fixed signs and from 76 in dual signs. The
          unequal method combines the boundaries of the sixteen divisions.
        </p>
        <Choice
          buttons
          label="Nadyamsa names"
          items={['C. G. Rajan', 'Santhanam', 'Both']}
          value={names}
          set={setNames}
        />
        {names === 'Both' && (
          <p>Rajan first, then Santhanam where the names differ. Spellings vary by edition.</p>
        )}
        <Grid
          title="Nadi numbers"
          headers={['Point', 'Uniform', 'Unequal']}
          rows={points
            .slice(0, 10)
            .map((p) => [p.name, ...[true, false].map((u) => namedPart(nadi(p.x, u).order, names))])}
        />
      </section>
    </>
  );
}
