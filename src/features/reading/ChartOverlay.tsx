import { useState } from 'react';
import { useViewOption } from '../../app/chartReload';
import { type Division, vargas } from '../../astrology/divisions';
import { overlay } from '../../astrology/overlay';
import { displayPositions, position, type Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import { useNames, useChartDisplay } from '../charts/names';

// South Indian sign positions. Leave the middle four squares for the selected house.
const slots = [2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 1];
export function ChartOverlay({
  first,
  second,
  names,
  initial,
}: {
  first: Sky;
  second: Sky;
  names: string[];
  initial: Division;
}) {
  const [a, setA] = useViewOption('overlayFirst', initial);
  const [b, setB] = useViewOption('overlaySecond', initial);
  const [reverse, swap] = useViewOption('overlayReverse', false);
  const [selected, pick] = useState<number>();
  const { outer } = useChartDisplay();
  const { cells, origin, left, right } = overlay(
    displayPositions(first, outer),
    displayPositions(second, outer),
    a,
    b,
    reverse,
  );
  const focus = cells[selected ?? origin];
  const labels = useNames();
  const short = (rows: typeof left) =>
    rows.map((x) => (x.name === 'Asc' ? 'Asc' : x.name.slice(0, 2))).join(' ');
  const legend = (chart: string, id: Division, name: string, points: typeof left) => (
    <p>
      <strong>
        {chart} · {name} · {labels.title(id)}
      </strong>
      <br />
      Moon · {points[2].star.name} · Pada {points[2].star.pada}
    </p>
  );
  return (
    <div className="overlay-study">
      {legend('A', a, names[0], left)}
      <ButtonRow
        label="Chart A division"
        value={a}
        items={vargas}
        set={(v) => {
          setA(v);
          pick(undefined);
        }}
      />
      {legend('B', b, names[1], right)}
      <ButtonRow
        label="Chart B division"
        value={b}
        items={vargas}
        set={(v) => {
          setB(v);
          pick(undefined);
        }}
      />
      <ButtonRow
        label="Overlay houses from"
        caption
        items={['A Lagna', 'B Lagna']}
        value={reverse ? 'B Lagna' : 'A Lagna'}
        set={(v) => {
          swap(v === 'B Lagna');
          pick(undefined);
        }}
      />
      <fieldset className="sign-overlay" aria-label="Planets by sign">
        <div aria-live="polite">
          <strong>
            {focus.name} · H{focus.house}
          </strong>
          <span>
            {reverse ? 'B' : 'A'} Lagna · {cells[origin].name}
          </span>
          <small>Tap a sign for details</small>
        </div>
        {cells.map((c, i) => {
          const slot = slots[i] - 1;
          return (
            <button
              type="button"
              key={c.name}
              style={{ gridColumn: (slot % 4) + 1, gridRow: Math.floor(slot / 4) + 1 }}
              aria-pressed={focus === c}
              aria-description={
                c.name +
                ' house ' +
                c.house +
                ', A ' +
                (c.a.map((x) => x.name).join(' ') || 'empty') +
                ', B ' +
                (c.b.map((x) => x.name).join(' ') || 'empty')
              }
              onClick={() => pick(i)}
            >
              <strong>
                {c.name.slice(0, 3)} · {c.house}
              </strong>
              {c.a.length > 0 && <span>A {short(c.a)}</span>}
              {c.b.length > 0 && <span className="overlay-b">B {short(c.b)}</span>}
            </button>
          );
        })}
      </fieldset>
      {focus.a.length + focus.b.length ? (
        <section className="overlay-placements" aria-label={focus.name + ' placements'}>
          {Object.entries({ A: focus.a, B: focus.b }).flatMap(([person, rows]) =>
            rows.map((r) => (
              <p key={person + r.name}>
                <strong>
                  {person} · {r.name}
                </strong>{' '}
                · {position(r.angle)}
                <br />
                {r.star.name} · Pada {r.star.pada}
              </p>
            )),
          )}
        </section>
      ) : (
        <p>No placements in this sign.</p>
      )}
      <p>
        Each chart keeps its own Asc. Houses count from the selected reference. The connections below use the
        side-by-side division ({initial}).
      </p>
    </div>
  );
}
