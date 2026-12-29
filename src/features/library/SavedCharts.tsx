import { Research, type ResearchActions } from './ChartResearch';
import { Birthdays } from './Birthdays';
import { ExportBackup, UnlockBackup } from './BackupProtection';
import { maxFileBytes, protectedFormat } from './protection';
import { BinaryChoice } from '../../components/BinaryChoice';
import { useSession } from '../../app/session';
import { Organize } from './Organize';
import { type SavedLayout, initial, isLayout, presets } from '../charts/layout';
import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, FolderOpen, Download, Trash2, Upload } from 'lucide-react';
import { describeBirth, type Birth } from '../birth/birth';

import {
  addRecords,
  backup,
  download,
  planImport,
  type Policy,
  backupInfo,
  importData,
  type RecordEntry,
} from './library';
import { stars } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { summaryFor } from './summary';
import { Modal } from '../../components/Modal';

export function Library({
  research,
  entries,
  open,
  remove,
  compact,
  append,
  clear,
  hidden,
}: {
  research: ResearchActions;
  entries: RecordEntry[];
  clear: () => Promise<void>;
  hidden: boolean;
  append: (rows: RecordEntry[]) => void;
  open: (birth: Birth, id?: string, notice?: string) => void;
  remove: (id: string) => void;
  compact: boolean;
}) {
  const [searching, search] = useState(false);
  const [birthdays, expandDates] = useState(false);
  const [batch, setBatch] = useState<Birth[]>();
  const { privateMode, storage } = useSession();
  const [policy, choosePolicy] = useState<Policy>('Skip');
  const [edit, organize] = useState<RecordEntry>();
  const [clearing, confirmClear] = useState(false);
  const [favourites, filterFavourites] = useState(false);
  const [folder, filterFolder] = useState('');
  const [layouts, withLayouts] = useState(false);
  const [incoming, preview] = useState<SavedLayout[]>([]);
  const [changed, version] = useState(false);
  const key = 'planets.layouts.1';
  function preferences() {
    try {
      const p = JSON.parse(storage.getItem(key) ?? 'null');
      if (p && isLayout(p.current) && Array.isArray(p.layouts) && p.layouts.every(isLayout))
        return p as ReturnType<typeof initial>;
    } catch {
      /* Storage is optional. */
    }
    return initial();
  }
  const [busy, setBusy] = useState(false);
  const [personal, setPersonal] = useState(true);
  const [selected, select] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);
  const additions = useMemo(
    () => (batch ? planImport(batch, entries, policy) : []),
    [batch, entries, policy],
  );
  const restoreLayouts = layouts && incoming.length > 0;
  async function restore() {
    setBusy(true);
    try {
      append(await addRecords(additions, privateMode));
      if (restoreLayouts) {
        try {
          const pref = preferences();
          const names = new Set(
            [...Object.keys(presets), ...pref.layouts.map((l) => l.name)].map((s) => s.toLowerCase()),
          );
          for (const l of incoming) {
            const name = l.name.toLowerCase();
            if (!names.has(name)) {
              pref.layouts.push(l);
              names.add(name);
            }
          }
          storage.setItem(key, JSON.stringify(pref));
        } catch {
          setError('Charts restored. Could not save optional layouts.');
        }
      }
    } catch {
      setError('Could not restore this backup. Your existing records are unchanged.');
    } finally {
      setBusy(false);
      setBatch(undefined);
    }
  }
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<RecordEntry>();
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sign, setSign] = useState('');
  const [star, setStar] = useState('');
  const [order, setOrder] = useState('Recently saved');
  const summaries = useMemo(
    () =>
      new Map((compact ? entries.slice(0, 3) : entries).map((entry) => [entry.id, summaryFor(entry.birth)])),
    [compact, entries],
  );
  const records = compact
    ? entries.slice(0, 3)
    : entries.filter(({ id, birth }) => {
        const summary = summaries.get(id);
        return (
          (!favourites || !!birth.favourite) &&
          (!folder || birth.folder === folder) &&
          (!sign || sign === summary?.moon) &&
          (!star || star === summary?.star) &&
          [
            birth.name,
            birth.place,
            birth.date,
            birth.notes,
            birth.tags,
            birth.folder,
            birth.events?.map((e) => e.note).join(' '),
            summary?.star,
            summary?.moon,
          ]
            .join(' ')
            .toLowerCase()
            .includes(query.trim().toLowerCase())
        );
      });
  if (order === 'Birthday') records.sort((a, b) => a.birth.date.localeCompare(b.birth.date));
  if (order === 'Name') records.sort((a, b) => a.birth.name.localeCompare(b.birth.name));
  const [locked, setLocked] = useState<string>();
  function previewFile(raw: string) {
    const meta = backupInfo(raw);
    const data = importData(raw);
    preview(meta.layouts);
    version(meta.changed);
    withLayouts(false);
    setError('');
    if (Array.isArray(data)) {
      choosePolicy('Skip');
      setBatch(data);
    } else {
      open(
        data,
        undefined,
        meta.changed ? 'This file used older or unknown methods. Results have been recalculated.' : '',
      );
    }
  }
  async function load(file: File) {
    try {
      if (file.size > maxFileBytes) throw new Error();
      const raw = await file.text();
      if (JSON.parse(raw)?.format === protectedFormat) {
        setLocked(raw);
        setError('');
      } else previewFile(raw);
    } catch {
      setError('Choose a valid Planets chart or library JSON file up to 16 MB.');
    }
  }
  if (!compact && searching)
    return <Research entries={entries} actions={research} hidden={hidden} close={() => search(false)} />;
  return (
    <section className="panel library">
      <div className="row">
        {compact ? <h2>Saved charts</h2> : <h1>Saved charts</h1>}
        {!compact && (
          <button type="button" className="text-btn" onClick={() => search(true)}>
            Research charts
          </button>
        )}
        <button type="button" className="text-btn" onClick={() => input.current?.click()}>
          <Upload />
          Import JSON
        </button>
        <input
          type="file"
          accept=".json,application/json"
          hidden
          ref={input}
          aria-label="Import chart file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void load(file);
          }}
        />
      </div>
      {error && <p role="alert">{error}</p>}
      {!compact && !hidden && entries.length > 0 && (
        <details onToggle={(e) => expandDates(e.currentTarget.open)}>
          <summary>Vedic birthdays</summary>
          {birthdays && (
            <Birthdays key={entries.map((e) => e.id + ':' + e.updated).join('/')} entries={entries} />
          )}
        </details>
      )}
      {compact && entries.length > 0 && (
        <button type="button" className="text-btn" onClick={() => confirmClear(true)}>
          Clear saved charts
        </button>
      )}
      {!compact && entries.length > 0 && (
        <>
          <div className="row">
            <BinaryChoice value={favourites} set={filterFavourites}>
              Favourites
            </BinaryChoice>
            <button type="button" className="text-btn" onClick={() => confirmClear(true)}>
              Clear saved charts
            </button>
          </div>
          {!hidden && (
            <label>
              Folder
              <select value={folder} onChange={(e) => filterFolder(e.target.value)}>
                <option value="">All folders</option>
                {[...new Set(entries.map((e) => e.birth.folder).filter(Boolean))].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          )}
        </>
      )}
      {!entries.length ? (
        <div className="empty">
          <FolderOpen />
          <p>No saved charts yet</p>
          <span>Charts you save will appear here on this device.</span>
        </div>
      ) : (
        <>
          {!compact && (
            <input
              type="search"
              aria-label="Find saved charts"
              placeholder="Search saved charts"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          )}
          {!compact && (
            <div className="fields library-filters">
              <label>
                Moon sign
                <select value={sign} onChange={(e) => setSign(e.target.value)}>
                  <option value="">All signs</option>
                  {signs.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Nakshatra
                <select value={star} onChange={(e) => setStar(e.target.value)}>
                  <option value="">All stars</option>
                  {stars.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Sort by
                <select value={order} onChange={(e) => setOrder(e.target.value)}>
                  {['Recently saved', 'Birthday', 'Name'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {!compact && (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                select(entries.map((e) => e.id));
                withLayouts(false);
                setPersonal(true);
                setExporting(true);
              }}
            >
              <Download />
              Back up charts
            </button>
          )}
          {!records.length && <p>No matching charts.</p>}
          {records.map((entry, index) => (
            <div key={entry.id} className="saved-row">
              <button type="button" onClick={() => open(entry.birth, entry.id)}>
                <span>
                  {entry.birth.favourite ? '★ ' : ''}
                  {hidden ? 'Chart ' + (index + 1) : entry.birth.name || entry.birth.place}
                  {!hidden && (
                    <>
                      <small>{describeBirth(entry.birth)}</small>
                      <small>{[entry.birth.folder, entry.birth.tags].filter(Boolean).join(' · ')}</small>
                    </>
                  )}
                  {summaries.get(entry.id) && (
                    <small>
                      Moon in {summaries.get(entry.id)?.moon} · {summaries.get(entry.id)?.star}
                    </small>
                  )}
                </span>
                <ChevronRight />
              </button>
              <button
                type="button"
                className="export-row"
                aria-label={
                  'Export JSON for ' +
                  (hidden ? 'chart ' + (index + 1) : entry.birth.name || entry.birth.place)
                }
                onClick={() => download(entry.birth)}
              >
                <Download />
                Export
              </button>
              {!compact && !hidden && (
                <button
                  type="button"
                  className="text-btn"
                  aria-label={'Organize ' + (entry.birth.name || entry.birth.place)}
                  onClick={() => organize(entry)}
                >
                  Edit
                </button>
              )}
              <button
                type="button"
                className="icon"
                aria-label={
                  'Delete ' + (hidden ? 'chart ' + (index + 1) : entry.birth.name || entry.birth.place)
                }
                onClick={() => setPending(entry)}
              >
                <Trash2 />
              </button>
            </div>
          ))}
          {compact ? (
            <a className="text-btn" href="#saved">
              View all
              <ArrowUpRight />
            </a>
          ) : (
            <p className="caption">
              {privateMode
                ? 'These records disappear when you end the session or reload.'
                : 'Saved only in this browser. No automatic sync. Clearing site data removes records.'}{' '}
              Individual JSON exports include private information. Use Back up charts to omit it.
            </p>
          )}
        </>
      )}
      {edit && <Organize entry={edit} done={append} close={() => organize(undefined)} />}
      {clearing && (
        <Modal title="Clear saved charts?" close={() => confirmClear(false)}>
          <p>
            All {entries.length} saved charts and the current draft will be removed. This cannot be undone.
          </p>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              confirmClear(false);
              select(entries.map((e) => e.id));
              withLayouts(false);
              setExporting(true);
            }}
          >
            Back up first
          </button>
          <button
            type="button"
            className="primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await clear();
              } catch {
                setError('Could not clear charts.');
              } finally {
                setBusy(false);
                confirmClear(false);
              }
            }}
          >
            Delete all charts
          </button>
        </Modal>
      )}
      {locked && <UnlockBackup raw={locked} close={() => setLocked(undefined)} preview={previewFile} />}
      {exporting && (
        <Modal title="Back up charts" close={() => setExporting(false)}>
          <p>
            Choose which records to include. Keep the file private. Birth times and locations are always
            included.
          </p>
          <div className="row">
            <button type="button" onClick={() => select(entries.map((e) => e.id))}>
              Select all
            </button>
            <button type="button" onClick={() => select([])}>
              Select none
            </button>
          </div>
          <div className="choices">
            {entries.map(({ id, birth }, i) => (
              <BinaryChoice
                key={id}
                value={selected.includes(id)}
                set={(enabled) => select(enabled ? [...selected, id] : selected.filter((k) => k !== id))}
              >
                {hidden ? 'Chart ' + (i + 1) : birth.name + ' ' + describeBirth(birth)}
              </BinaryChoice>
            ))}
          </div>
          <BinaryChoice value={personal} set={setPersonal}>
            Include names, notes, events, tags and folders
          </BinaryChoice>
          <BinaryChoice value={layouts} set={withLayouts}>
            Include named layouts and their names
          </BinaryChoice>
          <ExportBackup
            count={selected.length}
            close={() => {
              setError('');
              setExporting(false);
            }}
            build={() =>
              backup(
                entries.filter((e) => selected.includes(e.id)).map((e) => e.birth),
                personal,
                layouts ? preferences().layouts : undefined,
              )
            }
          />
        </Modal>
      )}
      {batch && (
        <Modal
          title="Restore backup"
          close={() => {
            if (!busy) setBatch(undefined);
          }}
        >
          <p>
            {batch.length} records found.{' '}
            {changed && 'Older or unknown calculation versions. Positions will be recalculated.'}
          </p>
          <div className="choices">
            {batch.slice(0, 100).map((b, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: This read-only preview has fixed order and may contain identical records.
              <p key={i}>
                {b.name} {describeBirth(b)}
              </p>
            ))}
            {batch.length > 100 && <p>Showing the first 100 records.</p>}
          </div>
          <label>
            Duplicates
            <select value={policy} onChange={(e) => choosePolicy(e.target.value as Policy)}>
              <option>Skip</option>
              <option>Keep both</option>
              <option>Replace</option>
            </select>
          </label>
          <p>
            {policy === 'Replace'
              ? additions.filter((a) => a.id).length +
                ' matching records will be overwritten by name, time and place. The last copy in the file wins.'
              : 'Skip omits exact duplicates only.'}
          </p>
          {incoming.length > 0 && (
            <BinaryChoice value={layouts} set={withLayouts}>
              Add {incoming.length} layouts, skipping existing names
            </BinaryChoice>
          )}
          <button
            type="button"
            className="primary"
            disabled={busy || (!additions.length && !restoreLayouts)}
            onClick={restore}
          >
            Save records ({additions.length})
          </button>
        </Modal>
      )}
      {pending && (
        <Modal title="Delete saved chart?" close={() => setPending(undefined)}>
          <p>
            This will delete {hidden ? 'this chart' : pending.birth.name || pending.birth.place} from this
            browser.
          </p>
          <button type="button" className="text-btn" onClick={() => download(pending.birth)}>
            Export before deleting
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              remove(pending.id);
              setPending(undefined);
            }}
          >
            Delete chart
          </button>
        </Modal>
      )}
    </section>
  );
}
