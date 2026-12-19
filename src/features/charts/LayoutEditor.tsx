import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, X } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { panels, layoutPanels, reorder, title, type SavedLayout } from './layout';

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
      <details>
        <summary>Reading panels</summary>
        <p>
          Show extra details after the charts for a calculated birth. Uncheck and add a panel again to put it
          last.
        </p>
        {[...included, ...panels.filter((p) => !included.includes(p))].map((p) => {
          const i = included.indexOf(p);
          return (
            <div key={p} className="row">
              <label className="check">
                <input
                  type="checkbox"
                  checked={i >= 0}
                  onChange={() =>
                    setDraft({ ...draft, panels: i < 0 ? [...included, p] : included.filter((k) => k !== p) })
                  }
                />
                {p}
              </label>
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
      <label className="check">
        <input
          type="checkbox"
          checked={draft.columns}
          onChange={(e) => setDraft({ ...draft, columns: e.target.checked })}
        />
        Two columns on wider screens
      </label>
      <button type="button" className="primary" onClick={() => apply(draft)}>
        Apply changes
      </button>
    </Modal>
  );
}
