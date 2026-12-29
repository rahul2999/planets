import { BinaryChoice } from '../../components/BinaryChoice';
import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, X } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { pins, panels, layoutPanels, reorder, title, type SavedLayout } from './layout';

export function LayoutEditor({
  layout,
  apply,
  close,
}: {
  layout: SavedLayout;
  apply: (value: SavedLayout) => void;
  close: () => void;
}) {
  const [draft, setDraft] = useState(layout);
  const dragging = useRef<number | null>(null);
  const { charts } = draft;
  const selected = draft.pins ?? [];
  const included = layoutPanels(draft);
  function move(from: number, to: number) {
    setDraft((current) => ({ ...current, charts: reorder(current.charts, from, to) }));
  }
  return (
    <Modal title="Edit layout" close={close}>
      <p>Reorder charts with the arrows or drag a handle. Removing a chart keeps your birth details.</p>
      <div className="edit-list">
        {charts.map(({ division }, i) => (
          <div key={division} data-rank={i} className="edit-line">
            <span
              className="grip"
              aria-hidden="true"
              onPointerDown={(e) => {
                dragging.current = i;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (dragging.current === null) return;
                const target = document
                  .elementFromPoint(e.clientX, e.clientY)
                  ?.closest<HTMLElement>('[data-rank]');
                if (!target) return;
                const to = Number(target.dataset.rank);
                if (dragging.current !== to) {
                  move(dragging.current, to);
                  dragging.current = to;
                }
              }}
              onLostPointerCapture={() => {
                dragging.current = null;
              }}
            >
              <GripVertical />
            </span>
            <span>{title(division)}</span>
            <button
              type="button"
              className="icon"
              aria-label={`Move ${division} up`}
              disabled={!i}
              onClick={() => move(i, i - 1)}
            >
              <ArrowUp />
            </button>
            <button
              type="button"
              className="icon"
              aria-label={`Move ${division} down`}
              disabled={i === charts.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown />
            </button>
            <button
              type="button"
              className="icon"
              aria-label={'Remove ' + division}
              disabled={charts.length === 1}
              onClick={() => setDraft({ ...draft, charts: charts.filter((c) => c.division !== division) })}
            >
              <X />
            </button>
          </div>
        ))}
      </div>
      <details className="reading-panels">
        <summary>Pinned overview</summary>
        <p>
          Show a compact view above your charts in the chart’s time zone. Turn items on in the order you want.
          Apply changes, then use the layout menu to save a named copy.
        </p>
        {pins.map((pin) => (
          <BinaryChoice
            key={pin}
            value={selected.includes(pin)}
            set={(enabled) => {
              const next = enabled ? [...selected, pin] : selected.filter((v) => v !== pin);
              setDraft({ ...draft, pins: next.length ? next : undefined });
            }}
          >
            {pin}
          </BinaryChoice>
        ))}
      </details>
      <details className="reading-panels">
        <summary>Reading panels</summary>
        <p>
          Choose which panels appear below your charts. Turn a panel off and back on to move it to the end.
        </p>
        {[...included, ...panels.filter((p) => !included.includes(p))].map((p) => {
          const i = included.indexOf(p);
          return (
            <div key={p} className="panel-order">
              <BinaryChoice
                value={i >= 0}
                set={(enabled) =>
                  setDraft({ ...draft, panels: enabled ? [...included, p] : included.filter((k) => k !== p) })
                }
              >
                {p}
              </BinaryChoice>
              {i >= 0 && (
                <div>
                  <button
                    type="button"
                    className="icon"
                    disabled={!i}
                    aria-label={'Move ' + p + ' up'}
                    onClick={() => setDraft({ ...draft, panels: reorder(included, i, i - 1) })}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    type="button"
                    className="icon"
                    disabled={i === included.length - 1}
                    aria-label={'Move ' + p + ' down'}
                    onClick={() => setDraft({ ...draft, panels: reorder(included, i, i + 1) })}
                  >
                    <ArrowDown />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </details>
      <BinaryChoice value={draft.columns} set={(enabled) => setDraft({ ...draft, columns: enabled })}>
        Two columns on wider screens
      </BinaryChoice>
      <button type="button" className="primary" onClick={() => apply(draft)}>
        Apply changes
      </button>
    </Modal>
  );
}
