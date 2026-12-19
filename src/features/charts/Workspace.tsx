import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowUp, Check, ChevronDown, ChevronUp, Download, GripVertical, LayoutList, List,
  Plus, RotateCcw, SlidersHorizontal, X,
} from 'lucide-react';
import { exportGraphic } from '../../downloads/graphic';
import { chartFor } from '../../astrology/varga';
import { BirthSummary } from './BirthSummary';
import { lords, mansion, planets, type Sky } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { Modal } from '../../components/Modal';
import { Kundli } from './Kundli';
import { Positions, Wheel } from './Wheel';
import {
  divisions, initial, isLayout, options, placements, preset, presets, reorder, styles, view,
  type Division, type Preferences, type SavedLayout, type Style, type View,
} from './layout';

const key = 'planets.layouts.1';
const title = (id: Division) => id + ' · ' + divisions[id][0];

function restore(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (isLayout(value?.current) && typeof value.defaultName === 'string' &&
        Array.isArray(value.layouts) && value.layouts.every(isLayout)) {
      return value;
    }
  } catch { /* Keep the chart stack usable without browser storage. */ }
  return initial();
}

function jump(id: Division) {
  requestAnimationFrame(() => {
    const element = document.getElementById('view-' + id);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: 'start' });
  });
}

function ChartCard({ item, update, replace, natal, selection, choose }: {
  natal?: Sky; selection: number; choose: (index: number) => void;
  item: View; update: (patch: Partial<View>) => void; replace: () => void;
}) {
  const { division, collapsed, style, symbols } = item;
  const [label, sampleAsc] = divisions[division];
  const { ascendant, bodies } = useMemo(() => natal ? chartFor(natal, division) :
    { ascendant: sampleAsc, bodies: placements(division) }, [natal, division, sampleAsc]);
  const selected = bodies[selection];
  const star = natal && mansion(natal.longitudes[selection]);
  const chart = { bodies, ascendant, selected, onSelect: (body: typeof selected) => choose(bodies.indexOf(body)) };
  return <article className="chart panel" id={'view-' + division} tabIndex={-1} aria-label={title(division)}>
    <div className="row">
      <h2><button type="button" className="chart-name" title="Replace chart" onClick={replace}>
        <span>{division}</span> {label}<span className="sr-only"> · Replace chart</span><ChevronDown/>
      </button></h2>
      {!collapsed && style !== 'Table' && <button type="button" className="icon" title="Download SVG" aria-label={'Download ' + division + ' SVG'} onClick={() => {
        const svg = document.querySelector<SVGSVGElement>('#view-' + division + ' .chart-body svg');
        if (svg) exportGraphic(svg, division);
      }}><Download/></button>}
      {!collapsed && style.endsWith('Indian') && <button type="button" className="icon symbol-switch"
        aria-label={symbols ? 'Use letters' : 'Use symbols'} aria-pressed={symbols}
        onClick={() => update({symbols: !symbols})}>{symbols ? 'Ab' : '☉︎'}</button>}
      <button type="button" className="icon" aria-label={(collapsed ? 'Expand ' : 'Collapse ') + division}
        aria-expanded={!collapsed} onClick={() => update({ collapsed: !collapsed })}>
        {collapsed ? <ChevronDown/> : <ChevronUp/>}
      </button>
    </div>
    {!collapsed && <div className={natal && style !== 'Table' ? 'chart-grid' : undefined}>
      <div className="card-options">
        <select className="mobile-style" aria-label={division + ' chart style'} value={style}
          onChange={e => update({ style: e.target.value as Style })}>
          {styles.map(option => <option key={option}>{option}</option>)}
        </select>
        <fieldset className="styles" aria-label={division + ' display options'}>
          {styles.map(option => <button type="button" key={option} aria-label={option} aria-pressed={style === option}
            onClick={() => update({ style: option })}>{option.split(' ')[0]}</button>)}
        </fieldset>
      </div>
      <div className="chart-body">
        {style === 'Wheel' ? <Wheel {...chart}/> : style !== 'Table' &&
          <Kundli {...chart} east={style === 'East Indian'} south={style === 'South Indian'} symbols={symbols}/>}
        <div className="reading" aria-live="polite">
          <h3>{selected.name}{selected.retrograde && ' ℞'} in {selected.sign} · House {selected.house}</h3>
          <p>{!natal && division === 'D1' ? selected.prompt : `${selected.position} · ${signs[ascendant]} Lagna`}</p>
          {star && <p>Sign lord · {planets[lords[selected.index]]} · Birth star · {star.name} {star.pada} ({star.lord})</p>}
        </div>
      </div>
      {style === 'Table' ? <Positions {...chart}/> : natal ?
        <div className="quick-positions"><Positions {...chart}/></div> :
        <details className="planet-list">
          <summary><List/>Planetary positions <ChevronDown/></summary>
          <Positions {...chart}/>
        </details>}
    </div>}
  </article>;
}

function Editor({ layout, apply, close }: {
  layout: SavedLayout; apply: (value: SavedLayout) => void; close: () => void;
}) {
  const [draft, setDraft] = useState(layout);
  const dragging = useRef<number | null>(null);
  const { charts } = draft;
  function move(from: number, to: number) {
    setDraft(current => ({ ...current, charts: reorder(current.charts, from, to) }));
  }
  return <Modal title="Edit layout" close={close}>
    <p>Reorder charts with the arrows or drag a handle. Removing a chart keeps your birth details.</p>
    <div className="edit-list">
      {charts.map(({division}, i) => <div key={division} data-rank={i} className="edit-line">
        <span className="grip" aria-hidden="true"
          onPointerDown={e => { dragging.current = i; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={e => {
            if (dragging.current === null) return;
            const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-rank]');
            if (!target) return;
            const to = Number(target.dataset.rank);
            if (dragging.current !== to) {
              move(dragging.current, to);
              dragging.current = to;
            }
          }}
          onLostPointerCapture={() => { dragging.current = null; }}>
          <GripVertical/>
        </span>
        <span>{title(division)}</span>
        <button type="button" className="icon" aria-label={`Move ${division} up`} disabled={!i} onClick={() => move(i, i - 1)}><ArrowUp/></button>
        <button type="button" className="icon" aria-label={`Move ${division} down`} disabled={i === charts.length - 1} onClick={() => move(i, i + 1)}><ArrowDown/></button>
        <button type="button" className="icon" aria-label={'Remove ' + division} disabled={charts.length === 1}
          onClick={() => setDraft({ ...draft, charts: charts.filter(c => c.division !== division) })}><X/></button>
      </div>)}
    </div>
    <label className="check"><input type="checkbox" checked={draft.columns}
      onChange={e => setDraft({ ...draft, columns: e.target.checked })}/>Two columns on wider screens</label>
    <button type="button" className="primary" onClick={() => apply(draft)}>Apply changes</button>
  </Modal>;
}

type Dialog = 'add' | 'jump' | 'layouts' | 'edit' | Division;

export function Workspace({ natal }: { natal?: Sky }) {
  const [selection, choose] = useState(0);
  const [prefs, setPrefs] = useState(restore);
  const [error, setError] = useState(false);
  const [dialog, show] = useState<Dialog>();
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const { layouts, current, defaultName } = prefs;
  const { charts } = current;
  const all = [...Object.keys(presets).map(preset), ...layouts];
  const custom = layouts.some(item => item.name === current.name);
  const base = all.find(item => item.name === current.name);
  const modified = JSON.stringify(current) !== JSON.stringify(base);
  const remaining = options.filter(id => !charts.some(chart => chart.division === id));
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(prefs)); }
    catch { setError(true); }
  }, [prefs]);

  function close() { show(undefined); setQuery(''); setName(''); }
  function change(next: SavedLayout) { setPrefs({ ...prefs, current: next }); close(); }
  function pick(id: Division) {
    if (dialog === 'jump') {
      change({ ...current, charts: charts.map(c => c.division === id ? { ...c, collapsed: false } : c) });
    } else {
      const next = dialog === 'add' ? [...charts, view(id)] :
        charts.map(c => c.division === dialog ? { ...c, division: id, collapsed: false } : c);
      change({ ...current, charts: next });
    }
    jump(id);
  }

  const choices = (dialog === 'jump' ? charts.map(c => c.division) : remaining)
    .filter(id => title(id).toLowerCase().includes(query.trim().toLowerCase()));
  const duplicate = all.some(item => item.name.toLowerCase() === name.trim().toLowerCase());
  const activeDefault = all.find(item => item.name === defaultName) ?? preset('Essentials');
  function save(rename: boolean) {
    const next = { ...current, name: name.trim() };
    setPrefs({ current: next,
      layouts: rename ? layouts.map(item => item.name === current.name ? next : item) : [...layouts, next],
      defaultName: rename && current.name === defaultName ? next.name : defaultName,
    });
    close();
  }
  return <>
    {natal ? <BirthSummary data={natal}/> : <div className="summary">
      <div><small>Lagna</small>Taurus</div>
      <div><small>Moon sign</small>Pisces</div>
      <div><small>Nakshatra</small>Revati</div>
    </div>}
    <div className="toolbar">
      <button type="button" title="Choose or save a layout" onClick={() => show('layouts')}><LayoutList/>{current.name}{modified ? ' *' : ''}<ChevronDown/></button>
      <button type="button" onClick={() => show('jump')}>Jump to chart<ChevronDown/></button>
    </div>
    {error && <p role="alert">Layouts will last for this session only. Local storage is unavailable.</p>}
    <div className={'stack' + (current.columns ? ' compare' : '')}>
      {charts.map(c => <ChartCard selection={selection} choose={choose} natal={natal} key={c.division} item={c} replace={() => show(c.division)}
        update={patch => change({ ...current, charts: charts.map(item => item === c ? {...c, ...patch} : item) })}/>)}
    </div>
    <div className="stack-actions">
      <button type="button" className="primary" disabled={!remaining.length} onClick={() => show('add')}><Plus/>Add chart</button>
      <button type="button" onClick={() => show('edit')}><SlidersHorizontal/>Edit layout</button>
    </div>
    {dialog === 'edit' ? <Editor layout={current} close={close} apply={change}/> :
      dialog === 'layouts' ? <Modal title="Chart layouts" close={close}>
        <p>Changes persist on this device. Save a named copy to switch between arrangements.</p>
        <div className="choices">
          {all.map(item => <button type="button" key={item.name} onClick={() => change(item)}>
            <span>{item.name}{item.name === defaultName && ' · Default'}
              <small>{item.charts.map(c => c.division).join(' · ')}</small></span>
            {current.name === item.name && <Check/>}
          </button>)}
        </div>
        <div className="actions">
          <button type="button" onClick={() => show('edit')}><SlidersHorizontal/>Edit layout</button>
          <button type="button" onClick={() => change(activeDefault)}><RotateCcw/>Reset to default</button>
        </div>
        <label>Layout name<input placeholder="My layout" value={name} maxLength={32} onChange={e => setName(e.target.value)}/></label>
        {duplicate && <p role="alert">Choose a different layout name.</p>}
        <div className="actions">
          <button type="button" className="primary" disabled={!name.trim() || duplicate} onClick={() => save(false)}>Save copy</button>
          {custom && <button type="button" disabled={!name.trim() || duplicate} onClick={() => save(true)}>Rename</button>}
          {custom && modified && <button type="button" onClick={() => {
            setPrefs({ ...prefs, layouts: layouts.map(l => l.name === current.name ? current : l) });
            close();
          }}>Update saved layout</button>}
          {current.name !== defaultName && !modified && <button type="button" onClick={() => {
            setPrefs({ ...prefs, defaultName: current.name }); close();
          }}>Set as default</button>}
        </div>
      </Modal> : dialog && <Modal title={dialog === 'add' ? 'Add chart' : dialog === 'jump' ? 'Jump to chart' : 'Replace ' + dialog} close={close}>
        <input type="search" aria-label="Find chart" placeholder="Search by name or division" value={query} onChange={e => setQuery(e.target.value)}/>
        <div className="choices">
          {choices.map(id => <button type="button" key={id} onClick={() => pick(id)}>{title(id)}{dialog !== 'jump' && <Plus/>}</button>)}
          {!choices.length && <p>{remaining.length || dialog === 'jump' ? 'No matching charts.' : 'All charts are visible. Remove one in Edit layout first.'}</p>}
        </div>
      </Modal>}
  </>;
}
