import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  History,
  Check,
  Download,
  FolderOpen,
  Home as House,
  Moon,
  Orbit,
  Pencil,
  Printer,
  Sun,
} from 'lucide-react';
import { Changelog } from './Changelog';
import stars from '../assets/stars.svg';
import { ChartGuide } from '../features/charts/ChartGuide';
import { Home } from '../features/birth/Home';
import { Library } from '../features/library/SavedCharts';
import { blank, describeBirth, type Birth } from '../features/birth/birth';
import {
  deleteRecord,
  download,
  readLibrary,
  writeRecord,
  type RecordEntry,
} from '../features/library/library';
import { Reading } from '../features/reading/Reading';
import { Workspace } from '../features/charts/Workspace';

const navigation = [
  ['#home', House, 'Home'],
  ['#charts', Orbit, 'Charts'],
  ['#saved', FolderOpen, 'Saved'],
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
    void readLibrary()
      .then(setEntries)
      .catch(() => setWarning('Browser storage unavailable. Export a JSON copy to keep your chart.'));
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
      setEntries((rows) => [entry, ...rows]);
      if (revision.current === current) setSavedId(entry.id);
      setWarning('');
    } catch {
      setWarning('Could not save. Export a JSON copy to keep your chart.');
    } finally {
      setSaving(false);
    }
  }
  async function remove(id: string) {
    try {
      await deleteRecord(id);
      setEntries((rows) => rows.filter((row) => row.id !== id));
      if (savedId === id) setSavedId(undefined);
    } catch {
      setWarning('Could not delete this record. Check your browser storage settings.');
    }
  }

  const library = (
    <Library
      append={(added) => setEntries((rows) => [...added, ...rows])}
      compact={page === '#home'}
      entries={entries}
      open={open}
      remove={remove}
    />
  );
  return (
    <div className={'app' + (dark ? ' dark' : '')}>
      <header>
        <div className="bar">
          <a className="site-name" href="#home">
            <img alt="" width="36" height="36" src={stars} />
            Planets
          </a>
          <nav aria-label="Main">
            {navigation.map(([hash, Icon, label]) => (
              <a key={hash} href={hash} aria-current={page === hash ? 'page' : undefined}>
                <Icon />
                {label}
              </a>
            ))}
          </nav>
          <button type="button" className="guide" onClick={() => setGuide(true)}>
            <BookOpen />
            Chart guide
          </button>
          <button
            type="button"
            className="icon theme"
            aria-label="Dark theme"
            aria-pressed={dark}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {warning && <p role="alert">{warning}</p>}
      {page === '#home' && (
        <Home birth={draft} update={setDraft} preview={(birth) => open(birth)}>
          {library}
        </Home>
      )}
      {page === '#changelog' && <Changelog />}
      {page === '#saved' && (
        <main tabIndex={-1} className="saved-page">
          {library}
        </main>
      )}
      {page === '#charts' && (
        <main tabIndex={-1} className="workspace">
          <div className="row chart-title">
            <div>
              <h1>{active?.name || (active ? 'Birth chart' : 'Sample chart')}</h1>
              {active && <p>{describeBirth(active)}</p>}
            </div>
            {active ? (
              <div className="actions">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(blank);
                    location.hash = 'home';
                  }}
                >
                  New chart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(active);
                    location.hash = 'home';
                  }}
                >
                  <Pencil />
                  Edit
                </button>
                <button type="button" disabled={saving || !!savedId} onClick={() => save(active)}>
                  {savedId ? (
                    <>
                      <Check />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark />
                      Save
                    </>
                  )}
                </button>
                <button type="button" onClick={() => download(active)}>
                  <Download />
                  Export JSON
                </button>
                <button type="button" onClick={() => window.print()} title="Print" aria-label="Print">
                  <Printer />
                </button>
              </div>
            ) : (
              <a className="text-btn" href="#home">
                <Pencil />
                New chart
              </a>
            )}
          </div>
          {active?.notes && (
            <details className="private-notes">
              <summary>Private notes</summary>
              <p>{active.notes}</p>
            </details>
          )}
          {active ? (
            <Reading
              birth={active}
              entries={entries.filter((entry) => entry.id !== savedId)}
              setSettings={(settings) => {
                revision.current++;
                setActive({ ...active, settings });
                setSavedId(undefined);
              }}
            />
          ) : (
            <>
              <div className="notice">Fictional example · Use New chart for your own birth details.</div>
              <Workspace />
            </>
          )}
        </main>
      )}
      {guide && <ChartGuide close={() => setGuide(false)} />}
    </div>
  );
}
