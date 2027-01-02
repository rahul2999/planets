import { Display } from './Display';
import { readChartReload, useChartReload, ViewContext, type ReadingView } from './chartReload';
import { key, loadAppearance, variables, isDark, tableOptions, type Appearance } from './appearance';
import { ChartContext } from '../features/charts/names';
import { useSession } from './session';
import { useEffect, type CSSProperties, useRef, useState, useMemo } from 'react';
import {
  Telescope,
  BookOpen,
  Bookmark,
  History,
  Check,
  Download,
  FolderOpen,
  Home as House,
  Moon,
  Orbit,
  Palette,
  Ellipsis,
  Eye,
  EyeOff,
  Pencil,
  Printer,
  Sun,
} from 'lucide-react';
import { inMemory, Session, persistent } from './session';
import { Modal } from '../components/Modal';
import { Changelog } from './Changelog';
import stars from '../assets/stars.svg';
import { ChartGuide } from '../features/charts/ChartGuide';
import { EditChart } from '../features/birth/EditChart';
import { Home } from '../features/birth/Home';
import { HomeCompare } from '../features/birth/HomeCompare';
import { Research, newStudy } from '../features/research/ChartResearch';
import { ComparisonPage } from '../features/reading/Compare';
import { comparisonTime, missingSlot, type HomePair } from '../features/reading/comparison';
import { Library } from '../features/library/SavedCharts';
import { blank, describeBirth, skySnapshot, type Birth } from '../features/birth/birth';
import {
  clearRecords,
  deleteRecord,
  download,
  readLibrary,
  writeRecord,
  type RecordEntry,
} from '../features/library/library';
import { Reading } from '../features/reading/Reading';
import { useSkyLocation } from '../locations/useSkyLocation';

const navigation = [
  ['#home', House, 'Home'],
  ['#charts', Orbit, 'Charts'],
  ['#research', Telescope, 'Research'],
  ['#saved', FolderOpen, 'Saved'],
  ['#changelog', History, 'Changelog'],
] as const;

function currentPage() {
  if (location.hash === '#compare' || location.hash === '#charts/pair' || location.hash === '#home/compare')
    return location.hash;
  return navigation.find(([hash]) => hash === location.hash)?.[0] ?? '#home';
}

export function App() {
  const [storage, change] = useState(persistent);
  const privateMode = storage !== persistent;
  return (
    <Session.Provider value={storage}>
      <SessionApp
        key={String(privateMode)}
        privateMode={privateMode}
        toggle={() => {
          location.hash = 'home';
          change(privateMode ? persistent : inMemory());
        }}
      />
    </Session.Provider>
  );
}
function SessionApp({ privateMode, toggle }: { privateMode: boolean; toggle: () => void }) {
  const [confirm, ask] = useState(false);
  const [editing, editChart] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const [more, moreActions] = useState(false);
  const [reload] = useState(() => (privateMode ? undefined : readChartReload()));
  const [hidden, hide] = useState(reload?.hidden ?? false);
  const reading = useState<ReadingView>(reload?.view ?? {});
  const [view, setView] = reading;
  const restoringId = reload?.chart && 'id' in reload.chart ? reload.chart.id : undefined;
  const [restoring, waitForLibrary] = useState(
    !!restoringId || !!reload?.view.partnerId || !!reload?.pair?.some((choice) => choice && 'id' in choice),
  );
  const pendingScroll = useRef(reload?.scroll ?? 0);

  const [page, setPage] = useState(currentPage);
  const paired = page === '#charts/pair' || page === '#compare';
  const section = paired ? '#charts' : page === '#home/compare' ? '#home' : page;
  const [study, studyWith] = useState(newStudy);
  const [notice, explain] = useState('');
  const [scheme] = useState(() => matchMedia('(prefers-color-scheme: dark)'));
  const [systemDark, setSystemDark] = useState(scheme.matches);
  useEffect(() => {
    const update = () => setSystemDark(scheme.matches);
    scheme.addEventListener('change', update);
    update();
    return () => scheme.removeEventListener('change', update);
  }, [scheme]);
  const { storage } = useSession();
  const [appearance, apply] = useState(() => loadAppearance(storage));
  const dark = isDark(appearance.theme, systemDark);
  const [display, show] = useState(false);
  function saveAppearance(value: Appearance) {
    apply(value);
    show(false);
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      setWarning('Appearance is temporary because browser storage is unavailable.');
    }
  }
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = String((93.75 * appearance.scale) / 100) + '%';
    return () => {
      root.style.fontSize = '';
    };
  }, [appearance.scale]);
  const [guide, setGuide] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [homePair, setHomePair] = useState<HomePair>(reload?.pair ?? [null, null]);
  const comparison = useState<ReadingView>(reload?.comparison ?? {});
  const changePair = (pair: HomePair) => {
    explain('');
    setHomePair(pair);
    comparison[1]({});
  };
  const skyLocation = useSkyLocation();
  const [record, setActive] = useState<Birth | null>(
    reload?.chart && 'birth' in reload.chart ? reload.chart.birth : null,
  );
  const [instant, capture] = useState(Date.now);
  const active = useMemo(
    () =>
      restoring
        ? null
        : (record ??
          (page === '#charts' && !skyLocation.restoring ? skySnapshot(skyLocation.place, instant) : null)),
    [restoring, record, page, skyLocation.place, skyLocation.restoring, instant],
  );
  const [savedId, setSavedId] = useState<string | undefined>(restoringId);
  const [entries, setEntries] = useState<RecordEntry[]>([]);
  const [warning, setWarning] = useState('');
  const revision = useRef(0);
  const [saving, setSaving] = useState(false);
  useChartReload(
    !privateMode && section === '#charts' && !restoring,
    record,
    savedId,
    hidden,
    view,
    homePair,
    comparison[0],
  );
  useEffect(() => {
    const change = () => {
      editChart(false);
      if (currentPage() === '#charts') capture(Date.now());
      setPage(currentPage());
    };
    window.addEventListener('hashchange', change);
    let live = true;
    if (!privateMode)
      void readLibrary()
        .then((rows) => {
          if (!live) return;
          setEntries(rows);
          if (restoringId && revision.current === 0) {
            const saved = rows.find((e) => e.id === restoringId);
            if (saved) setActive(saved.birth);
            else {
              setSavedId(undefined);
              setView({});
              pendingScroll.current = 0;
              setWarning('That saved chart is no longer available. Showing the current sky.');
            }
          }
        })
        .catch(() => {
          if (!live) return;
          if (restoringId && revision.current === 0) {
            setSavedId(undefined);
            setView({});
            pendingScroll.current = 0;
          }
          setWarning('Browser storage unavailable. Export a JSON copy to keep your chart.');
        })
        .finally(() => {
          if (live) waitForLibrary(false);
        });
    return () => {
      live = false;
      window.removeEventListener('hashchange', change);
    };
  }, [privateMode, restoringId]);
  useEffect(() => {
    document.title = 'Planets · ' + navigation.find(([hash]) => hash === section)?.[2];
    const target = document.querySelector<HTMLElement>(page === '#home/compare' ? '.home-compare' : 'main');
    target?.focus({ preventScroll: true });
    if (page === '#home/compare') target?.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
  }, [page, section]);

  useEffect(() => {
    if (!paired || restoring) return;
    const missing = missingSlot(homePair, entries);
    if (missing !== -1) {
      pendingScroll.current = 0;
      explain('Choose a valid ' + (missing === 0 ? 'first' : 'second') + ' chart to compare.');
      location.replace('#home/compare');
    } else if (page === '#compare') location.replace('#charts/pair');
  }, [paired, page, restoring, homePair, entries]);

  useEffect(() => {
    const y = pendingScroll.current;
    if (!y || restoring || (!paired && (page !== '#charts' || !active))) return;
    const node = document.querySelector('main');
    if (!node) return;
    const restore = () => {
      window.scrollTo(0, y);
      if (window.scrollY >= y - 1) stop();
    };
    const observer = new ResizeObserver(restore);
    const stop = () => {
      observer.disconnect();
      pendingScroll.current = 0;
    };
    observer.observe(node);
    const timer = window.setTimeout(stop, 1500);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [active, page, paired, restoring]);

  function open(birth: Birth | null, id?: string, notice = '') {
    pendingScroll.current = 0;
    setView({});
    setWarning(notice);
    revision.current++;
    setActive(birth);
    setSavedId(id);
    location.hash = 'charts';
  }
  async function save(birth: Birth, id?: string) {
    const current = revision.current;
    setSaving(true);
    try {
      const entry = { id: id ?? crypto.randomUUID(), updated: Date.now(), birth };
      if (!privateMode) await writeRecord(entry);
      setEntries((rows) => [entry, ...rows.filter((row) => row.id !== entry.id)]);
      if (revision.current === current) {
        setActive(birth);
        setSavedId(entry.id);
      }
      setWarning('');
      return true;
    } catch {
      if (!editing) setWarning('Could not save. Export a JSON copy to keep your chart.');
      return false;
    } finally {
      setSaving(false);
    }
  }
  async function remove(id: string) {
    try {
      if (!privateMode) await deleteRecord(id);
      setEntries((rows) => rows.filter((row) => row.id !== id));
      if (savedId === id) {
        setSavedId(undefined);
        setActive(null);
        setView({});
      }
      const slot = homePair.findIndex((c) => c && 'id' in c && c.id === id);
      if (slot >= 0) {
        changePair(slot === 0 ? [null, homePair[1]] : [homePair[0], null]);
        explain('The ' + (slot === 0 ? 'first' : 'second') + ' chart was deleted. Choose a replacement.');
      }
    } catch {
      setWarning('Could not delete this record. Check your browser storage settings.');
    }
  }

  const library = (
    <Library
      research={() => {
        studyWith({ ...study, source: 'My charts' });
        location.hash = 'research';
      }}
      append={(added) => {
        const ids = new Set(added.map((e) => e.id));
        setEntries((rows) => [...added, ...rows.filter((e) => !ids.has(e.id))]);
        const current = added.find((e) => e.id === savedId);
        if (current) setActive(current.birth);
      }}
      clear={async () => {
        if (!privateMode) await clearRecords();
        setEntries([]);
        changePair([null, null]);
        setView({});
        setSavedId(undefined);
        revision.current++;
        setActive(null);
        setDraft(blank);
      }}
      hidden={hidden}
      compact={section === '#home'}
      entries={entries}
      open={open}
      remove={remove}
    />
  );
  return (
    <ChartContext.Provider
      value={{
        language: appearance.language,
        outer: appearance.outer,
        setOuter: (outer) => saveAppearance({ ...appearance, outer }),
      }}
    >
      <div
        {...tableOptions(appearance)}
        className={'app' + (dark ? ' dark' : '')}
        style={variables(dark ? appearance.dark : appearance.light) as CSSProperties}
      >
        <header>
          <div className="bar">
            <a className="site-name" href="#home">
              <img alt="" width="36" height="36" src={stars} />
              Planets
            </a>
            <nav aria-label="Main">
              {navigation.map(([hash, Icon, label]) => (
                <a
                  key={hash}
                  href={paired && hash === '#charts' ? '#charts/pair' : hash}
                  aria-current={section === hash ? 'page' : undefined}
                >
                  <Icon />
                  {label}
                </a>
              ))}
            </nav>
            <button type="button" className="guide" aria-label="Chart guide" onClick={() => setGuide(true)}>
              <BookOpen />
              <span>Chart guide</span>
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Appearance"
              title="Appearance"
              onClick={() => show(true)}
            >
              <Palette />
            </button>
            <button
              type="button"
              className="icon theme"
              aria-label="Dark theme"
              aria-pressed={dark}
              onClick={() => saveAppearance({ ...appearance, theme: dark ? 'Light' : 'Dark' })}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        {privateMode && (
          <div className="notice no-print">
            Private session · Charts and settings stay in this tab until reload.{' '}
            <button type="button" className="text-btn" onClick={() => ask(true)}>
              End session
            </button>
          </div>
        )}
        {warning && <p role="alert">{warning}</p>}
        {section === '#home' && (
          <Home
            comparison={
              <HomeCompare
                entries={entries}
                hidden={hidden}
                pair={homePair}
                setPair={changePair}
                notice={notice}
                current={
                  record && comparisonTime(record) !== undefined
                    ? savedId
                      ? { id: savedId }
                      : { birth: record }
                    : null
                }
                open={() => {
                  location.hash = 'charts/pair';
                }}
              />
            }
            location={skyLocation}
            birth={draft}
            update={setDraft}
            preview={(birth) => open(birth)}
          >
            {library}
          </Home>
        )}
        {page === '#research' && (
          <main tabIndex={-1} className="saved-page">
            <Research
              entries={entries}
              hidden={hidden}
              study={study}
              update={studyWith}
              actions={{
                pair: homePair,
                update: (pair, id) => {
                  changePair(pair);
                  if (pair.some(Boolean))
                    comparison[1]({
                      overlay: true,
                      overlayFirst: id,
                      overlaySecond: id,
                      division: id === 'D9' ? 'D9' : 'D1',
                    });
                },
                read: (birth, id, eight) => {
                  open(birth, id);
                  setView({ eightKarakas: eight });
                },
              }}
            />
          </main>
        )}
        {paired &&
          (restoring ? (
            <main tabIndex={-1}>
              <p role="status">Opening comparison…</p>
            </main>
          ) : (
            <ViewContext.Provider value={comparison}>
              <ComparisonPage
                entries={entries}
                pair={homePair}
                setPair={changePair}
                hidden={hidden}
                hide={hide}
                open={open}
              />
            </ViewContext.Provider>
          ))}
        {page === '#changelog' && <Changelog />}
        {page === '#saved' && (
          <main tabIndex={-1} className="saved-page">
            <div className="row">
              <button type="button" className="text-btn" onClick={() => ask(true)}>
                {privateMode ? 'Leave private session' : 'Start private session'}
              </button>
              <button type="button" className="text-btn" aria-pressed={hidden} onClick={() => hide(!hidden)}>
                {hidden ? 'Show details' : 'Hide details'}
              </button>
            </div>
            {library}
          </main>
        )}
        {skyLocation.dialog}
        {page === '#charts' && !active && (
          <main tabIndex={-1}>
            <p role="status">{restoring ? 'Opening chart…' : 'Loading your city…'}</p>
          </main>
        )}
        {page === '#charts' && active && (
          <main tabIndex={-1} className="workspace">
            {!hidden && appearance.heading && <div className="print-heading">{appearance.heading}</div>}
            <div className="row chart-title">
              <div className="record-title">
                <h1>{(!hidden && active.name) || (record ? 'Birth chart' : 'Sky snapshot')}</h1>
                {!hidden && <p>{describeBirth(active)}</p>}
              </div>
              <div className="actions">
                <button
                  type="button"
                  ref={editButton}
                  aria-label="Edit"
                  title="Edit"
                  aria-haspopup="dialog"
                  disabled={saving}
                  onClick={() => editChart(true)}
                >
                  <Pencil />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="record-save"
                  disabled={saving || !!savedId}
                  onClick={() => save(active)}
                >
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
                <button
                  type="button"
                  aria-label="Export JSON"
                  title="Export JSON"
                  onClick={() => download(active)}
                >
                  <Download />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  aria-pressed={hidden}
                  title={hidden ? 'Show details' : 'Hide details'}
                  aria-label={hidden ? 'Show details' : 'Hide details'}
                  onClick={() => hide(!hidden)}
                >
                  {hidden ? <EyeOff /> : <Eye />}
                </button>
                <button
                  type="button"
                  title="More chart actions"
                  aria-label="More chart actions"
                  onClick={() => moreActions(true)}
                >
                  <Ellipsis />
                </button>
                {more && (
                  <Modal title="Chart actions" close={() => moreActions(false)}>
                    <button
                      type="button"
                      onClick={() => {
                        moreActions(false);
                        setDraft(blank);
                        location.hash = 'home';
                      }}
                    >
                      New chart
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        moreActions(false);
                        requestAnimationFrame(() => window.print());
                      }}
                    >
                      <Printer />
                      Print
                    </button>
                  </Modal>
                )}
              </div>
            </div>
            {editing && (
              <EditChart
                birth={active}
                saved={!!savedId}
                privateMode={privateMode}
                close={() => {
                  editChart(false);
                  requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }));
                }}
                save={(birth) => save(birth, savedId)}
                apply={(birth) => {
                  revision.current++;
                  setActive(birth);
                  setSavedId(undefined);
                  setWarning('');
                }}
              />
            )}
            {!record && (
              <div className="sky-actions no-print">
                <button type="button" onClick={() => capture(Date.now())}>
                  Refresh sky
                </button>
                <button type="button" onClick={skyLocation.chooseCity}>
                  Change city
                </button>
              </div>
            )}
            {!hidden && active?.notes && (
              <details className="private-notes">
                <summary>Private notes</summary>
                <p>{active.notes}</p>
              </details>
            )}
            <ViewContext.Provider value={reading}>
              <Reading
                birth={active}
                hidden={hidden}
                updateEvents={(events) => {
                  revision.current++;
                  setActive({ ...active, events });
                  setSavedId(undefined);
                }}
                entries={entries.filter((entry) => entry.id !== savedId)}
                setSettings={(settings) => {
                  revision.current++;
                  setActive({ ...active, settings });
                  setSavedId(undefined);
                }}
              />
            </ViewContext.Provider>
          </main>
        )}
        {confirm && (
          <Modal
            title={privateMode ? 'End private session?' : 'Start private session?'}
            close={() => ask(false)}
          >
            <p>
              {privateMode
                ? 'This clears all private charts and preferences. Export any records you want to keep before leaving.'
                : 'Your saved library stays on this device and will be hidden. This clears your open chart and unfinished form. New saves will stay in memory only until you leave or reload. Downloads remain on disk.'}
            </p>
            <button type="button" className="primary" onClick={toggle}>
              {privateMode ? 'Clear private session' : 'Continue privately'}
            </button>
          </Modal>
        )}
        {guide && <ChartGuide close={() => setGuide(false)} />}
        {display && (
          <Display
            current={appearance}
            systemDark={systemDark}
            close={() => show(false)}
            save={saveAppearance}
          />
        )}
      </div>
    </ChartContext.Provider>
  );
}
