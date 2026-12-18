import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, FolderOpen, Download, Trash2, Upload } from 'lucide-react';
import { describe, type Birth } from './birth';
import { download, parseFile, type RecordEntry } from './library';
import { Modal } from './Modal';

export function Library({ entries, open, remove, compact }: {
  entries: RecordEntry[];
  open: (birth: Birth, id?: string) => void;
  remove: (id: string) => void;
  compact: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<RecordEntry>();
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const records = compact ? entries.slice(0, 3) : entries.filter(({birth}) =>
    [birth.name, birth.place, birth.date].join(' ').toLowerCase().includes(query.toLowerCase()));
  async function load(file: File) {
    try {
      if (file.size > 64000) throw new Error();
      const data = parseFile(await file.text());
      setError('');
      open(data);
    } catch {
      setError('Choose a valid Planets birth chart JSON file under 64 KB.');
    }
  }
  return <section className="panel library">
    <div className="row">
      {compact ? <h2>Saved charts</h2> : <h1>Saved charts</h1>}
      <button className="text-btn" onClick={() => input.current?.click()}><Upload/>Import JSON</button>
      <input type="file" accept=".json,application/json" hidden ref={input} aria-label="Import chart file"
        onChange={e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void load(file);
        }}/>
    </div>
    {error && <p role="alert">{error}</p>}
    {!entries.length ? <div className="empty"><FolderOpen/><p>No saved charts yet</p>
      <span>Charts you save will appear here on this device.</span></div> : <>
      {!compact && <input type="search" aria-label="Find saved charts" placeholder="Search saved charts"
        value={query} onChange={event => setQuery(event.target.value)}/>}
      {!records.length && <p>No matching charts.</p>}
      {records.map(entry => <div key={entry.id} className="saved-row">
        <button onClick={() => open(entry.birth, entry.id)}>
          <span>{entry.birth.name || entry.birth.place}<small>{describe(entry.birth)}</small></span>
          <ChevronRight/>
        </button>
        <button className="export-row" aria-label={'Export JSON for ' + (entry.birth.name || entry.birth.place)}
          onClick={() => download(entry.birth)}><Download/>Export</button>
        {!compact && <button className="icon" aria-label={'Delete ' + (entry.birth.name || entry.birth.place)}
          onClick={() => setPending(entry)}><Trash2/></button>}
      </div>)}
      {compact ? <a className="text-btn" href="#saved">View all<ArrowUpRight/></a>
        : <p className="caption">Saved in this browser only. Export JSON before clearing site data.</p>}
    </>}
    {pending && <Modal title="Delete saved chart?" close={() => setPending(undefined)}>
      <p>This will delete {pending.birth.name || pending.birth.place} from this browser.</p>
      <button className="primary" onClick={() => { remove(pending.id); setPending(undefined); }}>Delete chart</button>
    </Modal>}
  </section>;
}
