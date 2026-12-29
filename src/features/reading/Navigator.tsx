import { useState, useLayoutEffect, useRef } from 'react';
import { Search, ChevronRight, Star } from 'lucide-react';
import { useSession } from '../../app/session';
import { pinLimit, readPins, savePins, toolId, type PinnedTool } from './toolPins';
import { ButtonRow, focusOption } from '../../components/ButtonRow';
import { Modal } from '../../components/Modal';
import { findTools } from './toolSearch';
import { tabs, type Navigate, type Destination } from './destinations';

function PinRow({
  pins,
  select,
  remove = false,
}: {
  pins: PinnedTool[];
  select: (item: PinnedTool) => void;
  remove?: boolean;
}) {
  if (!pins.length) return null;
  const byId = Object.fromEntries(pins.map((item) => [toolId(item), item]));
  return (
    <ButtonRow
      className="no-print"
      label={remove ? 'Remove pinned tools' : 'Pinned tools'}
      items={Object.keys(byId)}
      set={(id) => select(byId[id])}
      display={(id) => byId[id].name + (remove ? ' ×' : '')}
      accessible={(id) => (remove ? 'Remove ' + byId[id].name + ' shortcut' : 'Open pinned ' + byId[id].name)}
    />
  );
}

function Finder({
  go,
  close,
  pins,
  togglePin,
  temporary,
}: {
  go: Navigate;
  close: () => void;
  pins: PinnedTool[];
  togglePin: (item: PinnedTool) => void;
  temporary: boolean;
}) {
  const [query, edit] = useState('');
  const results = findTools(query);
  function visit(dest: Destination) {
    close();
    go(dest);
  }
  return (
    <Modal title="Find a tool" close={close}>
      <div className="finder">
        <input
          aria-label="Find a chart tool"
          type="search"
          placeholder="Search tools, like Yoga or transits"
          value={query}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results.length) visit(results[0].items[0]);
          }}
        />
        <p role="status" className="pin-hint">
          {temporary
            ? 'Storage unavailable. Pins last only in this view.'
            : pins.length === pinLimit
              ? 'All six places are full. Unpin a tool to add another.'
              : 'Tap a star to pin up to six shortcuts below the chart tabs.'}
        </p>
        {!query && <PinRow pins={pins} select={togglePin} remove />}
        <div className="finder-list">
          {!results.length && <p role="status">Try a shorter tool name.</p>}
          {results.map((group) => (
            <section
              key={group.name}
              className={!query && group.name === 'Overview' ? 'tool-shortcuts' : undefined}
            >
              <h3>{group.name}</h3>
              {group.items.map((row) => (
                <div key={toolId(row)} className="finder-entry">
                  <button type="button" onClick={() => visit(row)}>
                    <span>
                      {row.name}
                      <small>{row.description}</small>
                    </span>
                    <ChevronRight />
                  </button>
                  {(row.tool || row.anchor) && (
                    <button
                      type="button"
                      className="tool-star"
                      aria-label={(pins.includes(row) ? 'Unpin ' : 'Pin ') + row.name}
                      disabled={!pins.includes(row) && pins.length >= pinLimit}
                      onClick={() => togglePin(row)}
                    >
                      <Star size={18} fill={pins.includes(row) ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Modal>
  );
}
export function Navigator({ dest, go }: { dest: Destination; go: Navigate }) {
  const { storage } = useSession();
  const [pins, setPins] = useState(() => readPins(storage));
  const [temporary, warn] = useState(false);
  function togglePin(item: PinnedTool) {
    const next = pins.includes(item) ? pins.filter((p) => p !== item) : [...pins, item].slice(0, pinLimit);
    setPins(next);
    warn(!savePins(storage, next));
  }
  const [open, toggle] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const initial = useRef(dest);
  useLayoutEffect(() => {
    const node = rail.current;
    const selected = node?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!node) return;
    if (!selected) node.scrollLeft = 0;
    else if (
      selected.offsetLeft + selected.offsetWidth > node.clientWidth + node.scrollLeft ||
      selected.offsetLeft < node.scrollLeft
    )
      node.scrollLeft = selected.offsetLeft;
    if (dest === initial.current) return;
    const target = dest.anchor ? document.getElementById(dest.anchor) : null;
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    } else if (node.getBoundingClientRect().top <= 2 || window.scrollY > 120) {
      document.getElementById('reading-top')?.scrollIntoView({ block: 'start' });
    }
  }, [dest]);
  return (
    <>
      <div className="reading-nav no-print">
        <fieldset aria-label="Chart tools" onKeyDown={focusOption}>
          <div className="reading-tabs" ref={rail}>
            {tabs.map((t) => (
              <button type="button" key={t} aria-pressed={dest.tab === t} onClick={() => go({ tab: t })}>
                {t}
              </button>
            ))}
            <button
              className="find-tool"
              type="button"
              aria-label="Tools"
              title="Find a tool"
              onClick={() => toggle(true)}
            >
              <Search />
              <span>Tools</span>
            </button>
          </div>
        </fieldset>
      </div>
      <PinRow pins={pins} select={go} />
      {open && (
        <Finder go={go} close={() => toggle(false)} pins={pins} togglePin={togglePin} temporary={temporary} />
      )}
    </>
  );
}
