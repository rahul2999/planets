import { useState, useLayoutEffect, useRef } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import { focusOption } from '../../components/ButtonRow';
import { Modal } from '../../components/Modal';
import { directory, tabs, type Navigate, type Destination } from './destinations';
function Finder({ go, close }: { go: Navigate; close: () => void }) {
  const [query, edit] = useState('');
  const normalize = (s: string) => s.trim().toLowerCase().replaceAll('aa', 'a').replaceAll('dasa', 'dasha');
  const term = normalize(query);
  const words = term.split(/\s+/);
  const results = directory
    .map((group) => ({
      ...group,
      items: group.items
        .filter(
          (t) =>
            (!(t.sign || t.planetary) || term.length >= 2) &&
            words.every((w) => normalize(t.name + ' ' + t.description).includes(w)),
        )
        .sort((a, b) => Number(normalize(b.name) === term) - Number(normalize(a.name) === term)),
    }))
    .filter((g) => g.items.length)
    .sort(
      (a, b) => Number(normalize(b.items[0].name) === term) - Number(normalize(a.items[0].name) === term),
    );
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
        <div className="finder-list">
          {!results.length && <p role="status">Try a shorter tool name.</p>}
          {results.map((group) => (
            <section
              key={group.name}
              className={!query && group.name === 'Overview' ? 'tool-shortcuts' : undefined}
            >
              <h3>{group.name}</h3>
              {group.items.map((row) => (
                <button type="button" key={row.name} onClick={() => visit(row)}>
                  <span>
                    {row.name}
                    <small>{row.description}</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Modal>
  );
}
export function Navigator({ dest, go }: { dest: Destination; go: Navigate }) {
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
          {tabs.slice(0, 2).map((t) => (
            <button type="button" key={t} aria-pressed={dest.tab === t} onClick={() => go({ tab: t })}>
              {t}
            </button>
          ))}
          <div className="reading-tabs" ref={rail}>
            {tabs.slice(2).map((t) => (
              <button type="button" key={t} aria-pressed={dest.tab === t} onClick={() => go({ tab: t })}>
                {t}
              </button>
            ))}
          </div>
        </fieldset>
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
      {open && <Finder go={go} close={() => toggle(false)} />}
    </>
  );
}
