import { duration, extent, scale, type Span } from './periodScale';
import './periods.css';
export function PeriodBar({
  span,
  frame,
  at,
  progress = false,
}: {
  span: Span;
  frame: Span;
  at?: number;
  progress?: boolean;
}) {
  const range = scale(span, frame, at);
  if (!range) return null;
  return (
    <span aria-hidden="true" className="period-bar">
      <span
        style={{
          left: range.start + '%',
          width: (progress ? (range.marker ?? range.end) : range.end) - range.start + '%',
        }}
      />
      {range.marker !== undefined && <i style={{ left: range.marker + '%' }} />}
    </span>
  );
}

type Row = Span & { name: string; note?: string };
export function PeriodTable({
  title,
  rows,
  fmt,
  at,
  nested = false,
  selected,
  select,
}: {
  title: string;
  rows: Row[];
  fmt: (t: number) => string;
  at?: number;
  nested?: boolean;
  selected?: number;
  select?: (index: number) => void;
}) {
  const frame = extent(rows);
  if (!rows.length) return <p>{title} · No periods in range.</p>;
  return (
    <section className="period-list" aria-label={title}>
      <h3>{title}</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">{nested ? 'Level' : 'Period'}</th>
            <th scope="col">{nested ? 'Time elapsed in each period' : 'Start → End · full timeline'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const progress = scale(r, r, at)?.elapsed;
            const name = (
              <>
                {r.name}
                {r.note && <small>{r.note}</small>}
              </>
            );
            return (
              <tr
                key={r.from + '/' + r.name + '/' + r.note}
                aria-current={
                  nested ? (selected === i ? 'true' : undefined) : progress !== undefined ? 'time' : undefined
                }
              >
                <th scope="row">
                  {select ? (
                    <button type="button" aria-pressed={selected === i} onClick={() => select(i)}>
                      {name}
                    </button>
                  ) : (
                    name
                  )}
                </th>
                <td>
                  <div className="period-range">
                    <span>{fmt(r.from)}</span>
                    <span>→ {fmt(r.to)}</span>
                  </div>
                  <PeriodBar span={r} frame={nested ? r : frame} at={at} progress={nested} />
                  <small>
                    {duration(r)}
                    {progress !== undefined && ' · ' + (nested ? '' : 'Selected · ') + progress + '% elapsed'}
                  </small>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
