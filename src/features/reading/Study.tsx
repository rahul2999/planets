import './analysis.css';
import { JumpRow } from './JumpRow';
import { Relationships } from './Relationships';
import { PointTable } from './PointTable';
import { Strengths } from './Strengths';
import { ScrollRegion } from '../../components/ScrollRegion';
import { useMemo } from 'react';
import { useViewOption } from '../../app/chartReload';
import { useNames } from '../charts/names';
import { YogaDivision } from './YogaDivision';
import { yogaSky } from '../../astrology/yogas/division';
import { Indicators } from './Indicators';
import { Rules } from './Rules';
import { combinations, conditions } from '../../astrology/analysis';
import type { Sky } from '../../astrology/sky';

export function Study({ data }: { data: Sky }) {
  const rows = conditions(data);

  const names = useNames();
  const [division] = useViewOption('yogaDivision', 'D1');
  const projected = useMemo(() => yogaSky(data, division), [data, division]);
  const rules = useMemo(() => combinations(projected, data), [projected, data]);
  const count = rules.filter(([, hit]) => hit).length;
  return (
    <>
      <JumpRow tab="Analysis" count={count} />
      <div className="study">
        <Strengths data={data} />
        <section className="panel report">
          <h2 tabIndex={-1} id="aspects">
            Planetary relationships
          </h2>
          <p>
            Houses count from Lagna. The last two columns show exaltation strength and natural strength, each
            out of 60.
          </p>
          <ScrollRegion label="Planetary aspects">
            <table>
              <thead>
                <tr>
                  <th>Planet</th>
                  <th>Condition</th>
                  <th>Aspects H</th>
                  <th>Aspected by</th>
                  <th>Same sign</th>
                  <th>Uchcha</th>
                  <th>Natural</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name}>
                    <th scope="row">
                      {row.name} · H{row.house}
                    </th>
                    <td>
                      {row.dignity}
                      {row.combust && ' · Combust'}
                      {row.vargottama && ' · Vargottama'}
                    </td>
                    <td>{row.aspects.join(', ')}</td>
                    <td>
                      {rows
                        .filter((r) => r.aspects.includes(row.house))
                        .map((r) => r.name)
                        .join(', ') || '—'}
                    </td>
                    <td>{row.conjunction.join(', ') || '—'}</td>
                    <td>{row.uccha.toFixed(1)}</td>
                    <td>{row.natural.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
          <Relationships data={data} />
        </section>
        <Indicators data={data} />
        <Rules
          data={projected}
          natal={data}
          label={division}
          title={names.title(division)}
          all={rules}
          switcher={<YogaDivision />}
        />
        <PointTable data={data} />
      </div>
    </>
  );
}
