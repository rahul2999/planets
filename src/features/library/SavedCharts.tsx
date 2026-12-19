import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, FolderOpen, Download, Trash2, Upload } from 'lucide-react';
import { describeBirth, type Birth } from '../birth/birth';
import { saveFile } from '../../downloads/reports';
import { addRecords, backup, download, recordKey, importData, type RecordEntry } from './library';
import { stars } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { summaryFor } from './summary';
import { Modal } from '../../components/Modal';

export function Library({
  entries,
  open,
  remove,
  compact,
  append,
}: {
  entries: RecordEntry[];
  append: (rows: RecordEntry[]) => void;
  open: (birth: Birth, id?: string) => void;
  remove: (id: string) => void;
  compact: boolean;
}) {
  const [batch, setBatch] = useState<Birth[]>();
  const [keep, setKeep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [personal, setPersonal] = useState(true);
  const [selected, select] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);
  const seen = new Set(batch ? entries.map((e) => recordKey(e.birth)) : []);
  const additions =
    batch?.filter((b) => {
      const key = recordKey(b);
      if (!keep && seen.has(key)) return false;
      seen.add(key);
      return true;
    }) ?? [];
  async function restore() {
    setBusy(true);
    try {
      append(await addRecords(additions.map((birth) => ({ birth }))));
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
          (!sign || sign === summary?.moon) &&
          (!star || star === summary?.star) &&
          [birth.name, birth.place, birth.date, birth.notes, summary?.star, summary?.moon]
            .join(' ')
            .toLowerCase()
            .includes(query.trim().toLowerCase())
        );
      });
  if (order === 'Birthday') records.sort((a, b) => a.birth.date.localeCompare(b.birth.date));
  if (order === 'Name') records.sort((a, b) => a.birth.name.localeCompare(b.birth.name));
  async function load(file: File) {
    try {
      if (file.size > 16000000) throw new Error();
      const data = importData(await file.text());
      setError('');
      if (Array.isArray(data)) {
        setKeep(false);
        setBatch(data);
      } else open(data);
    } catch {
      setError('Choose a valid Planets chart or library JSON file up to 16 MB.');
    }
  }
  return (
    <section className="panel library">
      <div className="row">
        {compact ? <h2>Saved charts</h2> : <h1>Saved charts</h1>}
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
                setPersonal(true);
                setExporting(true);
              }}
            >
              <Download />
              Back up charts
            </button>
          )}
          {!records.length && <p>No matching charts.</p>}
          {records.map((entry) => (
            <div key={entry.id} className="saved-row">
              <button type="button" onClick={() => open(entry.birth, entry.id)}>
                <span>
                  {entry.birth.name || entry.birth.place}
                  <small>{describeBirth(entry.birth)}</small>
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
                aria-label={'Export JSON for ' + (entry.birth.name || entry.birth.place)}
                onClick={() => download(entry.birth)}
              >
                <Download />
                Export
              </button>
              {!compact && (
                <button
                  type="button"
                  className="icon"
                  aria-label={'Delete ' + (entry.birth.name || entry.birth.place)}
                  onClick={() => setPending(entry)}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
          {compact ? (
            <a className="text-btn" href="#saved">
              View all
              <ArrowUpRight />
            </a>
          ) : (
            <p className="caption">Saved in this browser only. Export JSON before clearing site data.</p>
          )}
        </>
      )}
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
            {entries.map(({ id, birth }) => (
              <label className="check" key={id}>
                <input
                  type="checkbox"
                  checked={selected.includes(id)}
                  onChange={(e) =>
                    select(e.target.checked ? [...selected, id] : selected.filter((k) => k !== id))
                  }
                />
                {birth.name} {describeBirth(birth)}
              </label>
            ))}
          </div>
          <label className="check">
            <input type="checkbox" checked={personal} onChange={(e) => setPersonal(e.target.checked)} />
            Include names and notes
          </label>
          <button
            type="button"
            className="primary"
            disabled={!selected.length}
            onClick={() => {
              const data = backup(
                entries.filter((e) => selected.includes(e.id)).map((e) => e.birth),
                personal,
              );
              if (new Blob([data]).size > 16000000) {
                setError('Select fewer charts to keep each backup under 16 MB.');
              } else {
                setError('');
                saveFile('planets-library.json', data, 'application/json');
              }
              setExporting(false);
            }}
          >
            Export JSON ({selected.length})
          </button>
        </Modal>
      )}
      {batch && (
        <Modal
          title="Restore backup"
          close={() => {
            if (!busy) setBatch(undefined);
          }}
        >
          <p>{batch.length} records found. Existing charts will stay in this browser.</p>
          <div className="choices">
            {batch.slice(0, 100).map((b, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: This read-only preview has fixed order and may contain identical records.
              <p key={i}>
                {b.name} {describeBirth(b)}
              </p>
            ))}
            {batch.length > 100 && <p>Showing the first 100 records.</p>}
          </div>
          <label className="check">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            Keep exact duplicates
          </label>
          <button type="button" className="primary" disabled={busy || !additions.length} onClick={restore}>
            Save records ({additions.length})
          </button>
        </Modal>
      )}
      {pending && (
        <Modal title="Delete saved chart?" close={() => setPending(undefined)}>
          <p>This will delete {pending.birth.name || pending.birth.place} from this browser.</p>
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
