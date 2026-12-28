import { useState } from 'react';
import { signs } from '../../astrology/chart';
import { planets, type Sky } from '../../astrology/sky';
import type { Division } from '../../astrology/divisions';
import { dignityMatrix, transpose } from '../../astrology/vargaStudy';
import type { Basis, vargaScores } from '../../astrology/study';
import { ButtonRow } from '../../components/ButtonRow';
import { ScrollRegion } from '../../components/ScrollRegion';
import { Grid } from '../reports/ReportSections';
import { Plot } from './Controls';

export function Matrix({
  data,
  basis,
  natal,
  scores,
  inspect,
}: {
  data: Sky;
  basis: Basis;
  natal: boolean;
  scores: ReturnType<typeof vargaScores>[];
  inspect: (i: number, id: Division) => void;
}) {
  const rows = dignityMatrix(data, basis, natal);
  const [selected, pick] = useState({ i: 0, id: 'D1' });
  const cell = rows.find((r) => r.id === selected.id)?.cells[selected.i] ?? rows[0].cells[0];
  const result = scores[cell.i]?.[3].details.find((d) => d.id === cell.id);
  return (
    <details>
      <summary>Dignity matrix</summary>
      <p>
        Tap a cell to inspect its sign, Amsa ruler and Shodasa weight. Sign relationships follow the controls
        above. Nodes show signs only.
      </p>
      <ScrollRegion label="Dignities by division" className="matrix dignity-matrix">
        <table>
          <thead>
            <tr>
              <th>Varga</th>
              {planets.map((p) => (
                <th key={p}>{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.id}</th>
                {r.cells.map((c) => (
                  <td key={c.i}>
                    <button
                      type="button"
                      aria-pressed={cell === c}
                      onClick={() => pick({ id: c.id, i: c.i })}
                    >
                      <span className="sr-only">
                        {planets[c.i]} {c.id}{' '}
                      </span>
                      {signs[c.sign]}
                      {c.i < 7 && <small>{c.label}</small>}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <div aria-live="polite">
        <p>
          <strong>
            {planets[cell.i]} · {cell.id} · {signs[cell.sign]}
          </strong>{' '}
          · {cell.label} · Sign lord {cell.lord}
        </p>
        <p>
          {cell.ruler ? 'Amsa ruler · ' + cell.ruler : 'No Amsa table for this division.'}{' '}
          {result
            ? 'Shodasa · ' +
              result.points +
              ' points × ' +
              result.weight +
              ' / 20 = ' +
              result.value.toFixed(3)
            : 'No Shodasa score for this cell.'}
        </p>
      </div>
      {cell.i < 7 && (
        <button type="button" className="text-btn" onClick={() => inspect(cell.i, cell.id)}>
          Open {planets[cell.i]} strength details
        </button>
      )}
    </details>
  );
}

export function Tulya({ data, chart, label }: { data: Sky; chart: Sky; label: string }) {
  const [direction, set] = useState('Rashi Tulya Amsha');
  const natal = direction === 'Rashi Tulya Amsha';
  const { chart: overlay, origin, rows } = transpose(data, chart, natal ? 'D1' : 'Amsha');
  const reference = natal ? 'D1' : label,
    source = natal ? label : 'D1';
  return (
    <>
      <ButtonRow
        label="Overlay direction"
        value={direction}
        set={set}
        items={['Rashi Tulya Amsha', 'Amsha Tulya Rashi']}
      />
      <p>
        <strong>
          Reference · {reference} Lagna in {signs[origin]}
        </strong>
        . Place {source} planets by sign and count whole houses from this Lagna. The diagram marks the
        reference Asc. {label !== 'D9' && 'This extends the D9 comparison to the selected division.'}
      </p>
      <Plot data={overlay} />
      <Grid
        title={source + ' in ' + reference + ' houses'}
        headers={['From ' + source, 'Sign', 'House', reference + ' occupants']}
        rows={rows.map((r) => [r.name, signs[r.sign], String(r.house), r.occupants.join(', ') || '—'])}
      />
    </>
  );
}
