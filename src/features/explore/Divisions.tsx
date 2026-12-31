import { Tulya } from './VargaStudy';
import { Graha } from '../reading/Graha';
import { Changes } from './Changes';
import { useState } from 'react';
import { planets, position, nakshatraLabel, type Sky } from '../../astrology/sky';
import { divide } from '../../astrology/varga';
import type { Division } from '../../astrology/divisions';
import { offsets, mapping, variants, method, custom, project } from '../../astrology/customVarga';
import { combinations } from '../../astrology/analysis';
import { Grid } from '../reports/ReportSections';
import { Rules } from '../reading/Rules';
import { PointTable } from '../reading/PointTable';
import { Choice, Plot, Varga } from './Controls';
import { ArudhaRulers } from '../reading/ArudhaRulers';
import { type RulerMode, arudhas } from '../../astrology/indicators';
import { signs } from '../../astrology/chart';

export function Divisions({ data }: { data: Sky }) {
  const [rulers, setRulers] = useState<RulerMode>('Standard');
  const [id, set] = useState<Division>('D9'),
    [next, second] = useState<Division>('D1');
  const [mode, change] = useState('Standard'),
    [n, number] = useState('15');
  const [base, from] = useState<'Cyclic' | 'Aries' | 'Natal'>('Cyclic');
  const [pattern, order] = useState<keyof typeof offsets>('Base sign');
  const [kind, pick] = useState('Standard division');
  const [scope, view] = useState('Positions');
  const [source, selectSource] = useState('Divisional');
  const isCustom = kind === 'Custom D-N',
    nested = kind === 'Subdivide';
  const valid = !isCustom || (Number.isInteger(+n) && +n > 0 && +n <= 300);
  const first = mapping(id, mode);
  const map = (x: number) =>
    isCustom && valid ? custom(x, +n, base, pattern) : nested ? divide(first(x), next) : first(x);
  const chart = !nested && !isCustom && id === 'D1' ? data : project(data, map);
  const refs = [chart.asc, chart.longitudes[1], chart.longitudes[0]].map((asc) =>
    arudhas({ ...chart, asc, longitudes: source === 'Natal' ? data.longitudes : chart.longitudes }, rulers),
  );
  const label = isCustom ? 'Custom D' + n : nested ? id + ' × ' + next : id;
  return (
    <>
      <section className="panel report">
        <h2>Divisional charts</h2>
        <div className="fields">
          <Choice
            buttons
            label="Calculation"
            items={['Standard division', 'Subdivide', 'Custom D-N']}
            value={kind}
            set={pick}
          />
          {isCustom ? (
            <>
              <label>
                Division number
                <input type="number" min="1" max="300" value={n} onChange={(e) => number(e.target.value)} />
              </label>
              <Choice
                label="Count from"
                items={['Cyclic', 'Aries', 'Natal'] as const}
                value={base}
                set={from}
              />
              {base !== 'Cyclic' && (
                <Choice
                  label="Starting offsets"
                  value={pattern}
                  items={Object.keys(offsets) as (keyof typeof offsets)[]}
                  set={order}
                />
              )}
            </>
          ) : (
            <>
              <Varga
                label="First division"
                value={id}
                set={(v) => {
                  set(v);
                  change('Standard');
                }}
              />
              {variants[id] && (
                <Choice
                  buttons
                  label="Division method"
                  display={(v) => (id === 'D3' && v === 'Cyclic' ? 'Cyclic · Parivritti' : v)}
                  value={mode}
                  set={change}
                  items={['Standard', ...(variants[id] ?? [])]}
                />
              )}
              {nested && <Varga label="Then divide by" value={next} set={second} />}
            </>
          )}
        </div>
        {!valid ? (
          <p role="alert">Enter a whole number from 1 to 300.</p>
        ) : (
          <>
            <p>
              {label} ·{' '}
              {isCustom
                ? 'Equal parts. Cyclic counts continuously from Aries. Other choices restart for each sign.'
                : method(id, mode)}{' '}
              {nested && method(next, 'Standard')}
            </p>
            <p>High divisions are especially sensitive to birth time and small differences in longitude.</p>
            <Choice
              buttons
              label="Study this division"
              items={['Positions', 'Arudhas', 'Ashtakavarga', 'Yogas and Doshas', 'Tulya overlays']}
              value={scope}
              set={view}
            />
            {scope === 'Tulya overlays' && <Tulya data={data} label={label} chart={chart} />}
            {scope === 'Positions' && (
              <>
                <Plot data={chart} />
                <Changes
                  key={JSON.stringify([data.at, chart.longitudes, id, mode, pattern, kind, n, next, base])}
                  data={data}
                  id={id}
                  mode={mode}
                  nested={nested ? next : 'D1'}
                  n={isCustom ? +n : 0}
                  base={base}
                  pattern={pattern}
                />
                <Grid
                  title={label + ' · Longitudes'}
                  headers={['Point', 'D1', label + ' result', label + ' Nakshatra']}
                  rows={['Lagna', ...planets].map((name, i) => [
                    name,
                    position(i ? data.longitudes[i - 1] : data.asc),
                    position(i ? chart.longitudes[i - 1] : chart.asc),
                    nakshatraLabel(i ? chart.longitudes[i - 1] : chart.asc),
                  ])}
                />
              </>
            )}
            {scope === 'Arudhas' && (
              <>
                <Choice
                  buttons
                  label="Ruler positions"
                  items={['Divisional', 'Natal']}
                  value={source}
                  set={selectSource}
                />
                <ArudhaRulers mode={rulers} set={setRulers} />
                <Grid
                  title="Arudha Padas"
                  headers={['Pada', 'Lagna', 'Moon', 'Sun']}
                  rows={refs[0].map((r, i) => [r.code, ...refs.map((a) => signs[a[i].index])])}
                />
                <Graha data={source === 'Natal' ? data : chart} />
              </>
            )}
          </>
        )}
      </section>
      {valid && scope === 'Ashtakavarga' && (
        <PointTable key={JSON.stringify(chart.longitudes)} data={chart} />
      )}
      {valid && scope === 'Yogas and Doshas' && (
        <Rules data={chart} label={label} all={combinations(chart, data)} natal={data} />
      )}
    </>
  );
}
