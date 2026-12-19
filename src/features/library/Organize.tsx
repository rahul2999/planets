import { useState } from 'react';
import { Modal } from '../../components/Modal';
import { useSession } from '../../app/session';
import { addRecords, type RecordEntry } from './library';
import type { Birth } from '../birth/birth';

export function Organize({
  entry,
  done,
  close,
}: {
  entry: RecordEntry;
  done: (rows: RecordEntry[]) => void;
  close: () => void;
}) {
  const [b, set] = useState(entry.birth);
  const [busy, working] = useState(false);
  const [error, message] = useState('');
  const { privateMode } = useSession();
  const update = (patch: Partial<Birth>) => set({ ...b, ...patch });
  async function save(copy: boolean) {
    working(true);
    try {
      done(await addRecords([{ birth: b, id: copy ? undefined : entry.id }], privateMode));
      close();
    } catch {
      message('Save failed. The original is unchanged.');
      working(false);
    }
  }
  return (
    <Modal
      title="Organize chart"
      close={() => {
        if (!busy) close();
      }}
    >
      <label>
        Name
        <input value={b.name} maxLength={80} onChange={(e) => update({ name: e.target.value })} />
      </label>
      <label>
        Folder
        <input value={b.folder ?? ''} maxLength={64} onChange={(e) => update({ folder: e.target.value })} />
      </label>
      <label>
        Tags
        <input value={b.tags ?? ''} maxLength={240} onChange={(e) => update({ tags: e.target.value })} />
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={!!b.favourite}
          onChange={(e) => update({ favourite: e.target.checked })}
        />
        Favourite
      </label>
      <label>
        Notes
        <textarea value={b.notes} maxLength={2000} onChange={(e) => update({ notes: e.target.value })} />
      </label>
      <p>Open the chart and choose Edit to change the birth details. That saves a separate copy.</p>
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="primary" disabled={busy} onClick={() => save(false)}>
          Update chart
        </button>
        <button type="button" className="text-btn" disabled={busy} onClick={() => save(true)}>
          Duplicate
        </button>
      </div>
    </Modal>
  );
}
