import { useEffect, useRef, useState } from 'react';
import {
  BookOpen, Bookmark, History, Check, Download, FolderOpen, Home as House, Moon, Orbit, Pencil, Printer, Sun,
} from 'lucide-react';
import { Changelog } from './Changelog';
import stars from '../assets/stars.svg';
import { Modal } from '../components/Modal';
import { Home } from '../features/birth/Home';
import { Library } from '../features/library/SavedCharts';
import { blank, describeBirth, type Birth } from '../features/birth/birth';
import { deleteRecord, download, readLibrary, writeRecord, type RecordEntry } from '../features/library/library';
import { Reading } from '../features/reading/Reading';
import { Workspace } from '../features/charts/Workspace';

const navigation = [
  ['#home', House, 'Home'], ['#charts', Orbit, 'Charts'], ['#saved', FolderOpen, 'Saved'],
  ['#changelog', History, 'Changelog'],
] as const;

function currentPage() {
  return navigation.find(([hash]) => hash === location.hash)?.[0] ?? '#home';
}

export function App() {
  const [page, setPage] = useState(currentPage);
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const [guide, setGuide] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [active, setActive] = useState<Birth | null>(null);
  const [savedId, setSavedId] = useState<string>();
  const [entries, setEntries] = useState<RecordEntry[]>([]);
  const [warning, setWarning] = useState('');
  const revision = useRef(0);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const change = () => setPage(currentPage());
    window.addEventListener('hashchange', change);
    void readLibrary().then(setEntries).catch(() => setWarning('Browser storage unavailable. Export a JSON copy to keep your chart.'));
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    document.title = 'Planets · ' + navigation.find(([hash]) => hash === page)?.[2];
    window.scrollTo(0, 0);
    document.querySelector('main')?.focus({ preventScroll: true });
  }, [page]);

  function open(birth: Birth | null, id?: string) {
    revision.current++;
    setActive(birth);
    setSavedId(id);
    location.hash = 'charts';
  }
  async function save(birth: Birth) {
    const current = revision.current;
    setSaving(true);
    try {
      const entry = { id: crypto.randomUUID(), updated: Date.now(), birth };
      await writeRecord(entry);
      setEntries(rows => [entry, ...rows]);
      if (revision.current === current) setSavedId(entry.id);
      setWarning('');
    } catch { setWarning('Could not save. Export a JSON copy to keep your chart.'); }
    finally { setSaving(false); }
  }
  async function remove(id: string) {
    try {
      await deleteRecord(id);
      setEntries(rows => rows.filter(row => row.id !== id));
      if (savedId === id) setSavedId(undefined);
    } catch { setWarning('Could not delete this record. Check your browser storage settings.'); }
  }

  const library = <Library append={added => setEntries(rows => [...added, ...rows])} compact={page === '#home'} entries={entries} open={open} remove={remove}/>;
  return <div className={'app' + (dark ? ' dark' : '')}>
    <header><div className="bar">
      <a className="site-name" href="#home"><img alt="" width="36" height="36" src={stars}/>Planets</a>
      <nav aria-label="Main">
        {navigation.map(([hash, Icon, label]) => <a key={hash} href={hash}
          aria-current={page === hash ? 'page' : undefined}><Icon/>{label}</a>)}
      </nav>
      <button type="button" className="guide" onClick={() => setGuide(true)}><BookOpen/>Chart guide</button>
      <button type="button" className="icon theme" aria-label="Dark theme" aria-pressed={dark} onClick={() => setDark(!dark)}>
        {dark ? <Sun/> : <Moon/>}
      </button>
    </div></header>
    {warning && <p role="alert">{warning}</p>}
    {page === '#home' && <Home birth={draft} update={setDraft} preview={birth => open(birth)}>{library}</Home>}
    {page === '#changelog' && <Changelog/>}
    {page === '#saved' && <main tabIndex={-1} className="saved-page">{library}</main>}
    {page === '#charts' && <main tabIndex={-1} className="workspace">
      <div className="row chart-title">
        <div><h1>{active?.name || (active ? 'Birth chart' : 'Sample chart')}</h1>
          {active && <p>{describeBirth(active)}</p>}
        </div>
        {active ? <div className="actions">
          <button type="button" onClick={() => { setDraft(blank); location.hash = 'home'; }}>New chart</button>
          <button type="button" onClick={() => { setDraft(active); location.hash = 'home'; }}><Pencil/>Edit</button>
          <button type="button" disabled={saving || !!savedId} onClick={() => save(active)}>
            {savedId ? <><Check/>Saved</> : <><Bookmark/>Save</>}
          </button>
          <button type="button" onClick={() => download(active)}><Download/>Export JSON</button>
          <button type="button" onClick={() => window.print()} title="Print" aria-label="Print"><Printer/></button>
        </div> : <a className="text-btn" href="#home"><Pencil/>New chart</a>}
      </div>
      {active?.notes && <details className="private-notes"><summary>Private notes</summary><p>{active.notes}</p></details>}
      {active ? <Reading birth={active} entries={entries.filter(entry => entry.id !== savedId)}
        setSettings={settings => {
          revision.current++;
          setActive({...active, settings});
          setSavedId(undefined);
        }}/> : <>
        <div className="notice">Fictional example · Use New chart for your own birth details.</div>
        <Workspace/>
      </>}
    </main>}
    {guide && <Modal title="Chart guide" close={() => setGuide(false)}>
      <p>Choose Calculate chart for your birth details. The sample is a fictional example. Save birth details on this device or export them for later. JSON files include private notes.</p>
      <h3>How precise is my chart?</h3>
      <p>These are estimates. In a test of 804 dates from 1900 to 2100, the Moon differed by up to 1.17 arcminutes from an independent calculation. Check the birth time, coordinates and time zone, especially near a sign or division boundary.</p>
      <h3>Reading the charts</h3>
      <p>D1 (Rashi) is the birth chart. D9 (Navamsha) is a divisional chart. Choose the title to replace a chart, or change its style underneath. Add more charts below the stack.</p>
      <p>In the North Indian view, the top diamond is the first house. Numbers identify signs from Aries (1) through Pisces (12). The South and East Indian views keep signs fixed. In the East Indian view, Aries is at the top centre. Select a planet to follow it across charts. Asc marks the rising sign.</p>
      <h3>Reading the wheel</h3>
      <p>Pick a planet in the list or on the wheel. Each sign covers 30 degrees, marked in five-degree steps.</p>
      <h3>Counting houses</h3>
      <p>In the sample birth chart, Taurus fills house 1. Count counterclockwise through Gemini in house 2 to Aries in house 12.</p>
      <h3>Planets and nodes</h3>
      <p>The list includes the Sun, the Moon and two lunar nodes. Rahu and Ketu sit opposite each other.</p>
      <h3>Timing and analysis</h3>
      <p>Dashas divide time into periods ruled by planets. Open a period to see shorter periods within it. Transits show the sky at another time. Panchang shows the lunar day, weekday, lunar mansion, Yoga and Karana.</p>
      <p>Analysis explains traditional rules behind each combination. These interpretations cannot predict individual outcomes.</p>
      <p>Planets · 0.1 prototype · City data © GeoNames contributors · <a className="text-btn" href="./LICENSE.txt" target="_blank" rel="noreferrer">Licenses</a></p>
    </Modal>}
  </div>;
}
