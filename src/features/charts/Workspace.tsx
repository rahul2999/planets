import { useNames } from './names';
import { useSession, type StorageAccess } from '../../app/session';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, LayoutList, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ReadingPanels } from './ReadingPanels';
import { BirthSummary } from './BirthSummary';
import { ChartCard } from './ChartCard';
import { LayoutEditor } from './LayoutEditor';
import type { Sky } from '../../astrology/sky';
import { Modal } from '../../components/Modal';
import {
  initial,
  layoutPanels,
  isLayout,
  options,
  placements,
  preset,
  presets,
  title,
  view,
  type Division,
  type Preferences,
  type SavedLayout,
} from './layout';

const key = 'planets.layouts.1';

function restore(storage: StorageAccess): Preferences {
  try {
    const value = JSON.parse(storage.getItem(key) ?? 'null');
    if (
      isLayout(value?.current) &&
      typeof value.defaultName === 'string' &&
      Array.isArray(value.layouts) &&
      value.layouts.every(isLayout)
    ) {
      return value;
    }
  } catch {
    /* Keep the chart stack usable without browser storage. */
  }
  return initial();
}

function jump(id: Division) {
  requestAnimationFrame(() => {
    const element = document.getElementById('view-' + id);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: 'start' });
  });
}

type Dialog = 'add' | 'jump' | 'layouts' | 'edit' | Division;

export function Workspace({ natal }: { natal?: Sky }) {
  const labels = useNames();
  const { storage } = useSession();
  const [selection, choose] = useState(0);
  const [prefs, setPrefs] = useState(() => restore(storage));
  const [error, setError] = useState(false);
  const [dialog, show] = useState<Dialog>();
  const [sampleSummary, showSummary] = useState(false);
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const { layouts, current, defaultName } = prefs;
  const { charts } = current;
  const all = [...Object.keys(presets).map(preset), ...layouts];
  const custom = layouts.some((item) => item.name === current.name);
  const base = all.find((item) => item.name === current.name);
  const modified = JSON.stringify(current) !== JSON.stringify(base);
  const remaining = options.filter((id) => !charts.some((chart) => chart.division === id));
  useEffect(() => {
    try {
      storage.setItem(key, JSON.stringify(prefs));
    } catch {
      setError(true);
    }
  }, [prefs, storage]);

  function close() {
    show(undefined);
    setQuery('');
    setName('');
  }
  function change(next: SavedLayout) {
    setPrefs({ ...prefs, current: next });
    close();
  }
  function moveTo(id: Division) {
    change({ ...current, charts: charts.map((c) => (c.division === id ? { ...c, collapsed: false } : c)) });
    jump(id);
  }
  function pick(id: Division) {
    if (dialog === 'jump') {
      return moveTo(id);
    } else {
      const next =
        dialog === 'add'
          ? [...charts, view(id)]
          : charts.map((c) => (c.division === dialog ? { ...c, division: id, collapsed: false } : c));
      change({ ...current, charts: next });
    }
    jump(id);
  }

  const choices = (dialog === 'jump' ? charts.map((c) => c.division) : remaining).filter((id) =>
    (title(id) + ' ' + labels.title(id)).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const duplicate = all.some((item) => item.name.toLowerCase() === name.trim().toLowerCase());
  const activeDefault = all.find((item) => item.name === defaultName) ?? preset('Essentials');
  function save(rename: boolean) {
    const next = { ...current, name: name.trim() };
    setPrefs({
      current: next,
      layouts: rename
        ? layouts.map((item) => (item.name === current.name ? next : item))
        : [...layouts, next],
      defaultName: rename && current.name === defaultName ? next.name : defaultName,
    });
    close();
  }
  return (
    <>
      {natal ? (
        <BirthSummary data={natal} />
      ) : (
        <div className="summary">
          <div>
            <small>Lagna</small>Taurus
          </div>
          <div>
            <small>Moon sign</small>Pisces
          </div>
          <div>
            <small>Nakshatra</small>Revati
          </div>
        </div>
      )}
      <div className="toolbar">
        <button type="button" title="Choose or save a layout" onClick={() => show('layouts')}>
          <LayoutList />
          {current.name}
          {modified ? ' *' : ''}
          <ChevronDown />
        </button>
        {!natal && (
          <button type="button" className="text-btn" onClick={() => showSummary(true)}>
            Summary
          </button>
        )}
        <div className="quick-jump">
          {natal &&
            charts.slice(0, 3).map((c) => (
              <button
                key={c.division}
                type="button"
                aria-label={'Go to ' + c.division}
                onClick={() => moveTo(c.division)}
              >
                {c.division}
              </button>
            ))}
          <button type="button" aria-label="Jump to chart" title="Jump to chart" onClick={() => show('jump')}>
            {!natal && 'Jump to chart'} <ChevronDown />
          </button>
        </div>
      </div>
      {error && <p role="alert">Layouts will last for this session only. Local storage is unavailable.</p>}
      <div className={'stack' + (current.columns ? ' compare' : '')}>
        {charts.map((c) => (
          <ChartCard
            selection={selection}
            choose={choose}
            natal={natal}
            key={c.division}
            item={c}
            replace={() => show(c.division)}
            update={(patch) =>
              change({ ...current, charts: charts.map((item) => (item === c ? { ...c, ...patch } : item)) })
            }
          />
        ))}
      </div>
      <div className="stack-actions">
        <button type="button" className="primary" disabled={!remaining.length} onClick={() => show('add')}>
          <Plus />
          Add chart
        </button>
        <button type="button" onClick={() => show('edit')}>
          <SlidersHorizontal />
          Edit layout
        </button>
      </div>
      {natal && <ReadingPanels data={natal} included={layoutPanels(current)} selected={selection} />}
      {sampleSummary && (
        <Modal title="Sample summary" close={() => showSummary(false)}>
          <p>
            These example placements are fictional. Calculate a birth chart to see timing, strengths and
            matched Yogas.
          </p>
          <dl>
            {placements('D1').map((p, i) => (
              <div key={p.name}>
                <dt>{labels.planet(p.name)}</dt>
                <dd>
                  D1 · {labels.sign(p.index)} · H{p.house}
                  <br />
                  D9 · {labels.sign(placements('D9')[i].index)}
                </dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
      {dialog === 'edit' ? (
        <LayoutEditor layout={current} close={close} apply={change} />
      ) : dialog === 'layouts' ? (
        <Modal title="Chart layouts" close={close}>
          <p>Changes persist on this device. Save a named copy to switch between arrangements.</p>
          <div className="choices">
            {all.map((item) => (
              <button type="button" key={item.name} onClick={() => change(item)}>
                <span>
                  {item.name}
                  {item.name === defaultName && ' · Default'}
                  <small>{item.charts.map((c) => c.division).join(' · ')}</small>
                </span>
                {current.name === item.name && <Check />}
              </button>
            ))}
          </div>
          <div className="actions">
            <button type="button" onClick={() => show('edit')}>
              <SlidersHorizontal />
              Edit layout
            </button>
            <button type="button" onClick={() => change(activeDefault)}>
              <RotateCcw />
              Reset to default
            </button>
          </div>
          <label>
            Layout name
            <input
              placeholder="My layout"
              value={name}
              maxLength={32}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {duplicate && <p role="alert">Choose a different layout name.</p>}
          <div className="actions">
            <button
              type="button"
              className="primary"
              disabled={!name.trim() || duplicate}
              onClick={() => save(false)}
            >
              Save copy
            </button>
            {custom && (
              <button type="button" disabled={!name.trim() || duplicate} onClick={() => save(true)}>
                Rename
              </button>
            )}
            {custom && modified && (
              <button
                type="button"
                onClick={() => {
                  setPrefs({
                    ...prefs,
                    layouts: layouts.map((l) => (l.name === current.name ? current : l)),
                  });
                  close();
                }}
              >
                Update saved layout
              </button>
            )}
            {current.name !== defaultName && !modified && (
              <button
                type="button"
                onClick={() => {
                  setPrefs({ ...prefs, defaultName: current.name });
                  close();
                }}
              >
                Set as default
              </button>
            )}
          </div>
        </Modal>
      ) : (
        dialog && (
          <Modal
            title={dialog === 'add' ? 'Add chart' : dialog === 'jump' ? 'Jump to chart' : 'Replace ' + dialog}
            close={close}
          >
            <input
              type="search"
              aria-label="Find chart"
              placeholder="Search by name or division"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="choices">
              {choices.map((id) => (
                <button type="button" key={id} onClick={() => pick(id)}>
                  {labels.title(id)}
                  {dialog !== 'jump' && <Plus />}
                </button>
              ))}
              {!choices.length && (
                <p>
                  {remaining.length || dialog === 'jump'
                    ? 'No matching charts.'
                    : 'All charts are visible. Remove one in Edit layout first.'}
                </p>
              )}
            </div>
          </Modal>
        )
      )}
    </>
  );
}
