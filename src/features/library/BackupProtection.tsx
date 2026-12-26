import { useState, useRef } from 'react';
import { BinaryChoice } from '../../components/BinaryChoice';
import { Modal } from '../../components/Modal';
import { saveFile } from '../../downloads/reports';
import { maxFileBytes, protect, unlock } from './protection';

const unavailable = 'This browser needs Web Crypto and a secure connection to use encrypted backups.';
const tooBig = 'Select fewer charts to keep each backup under 16 MB.';
export function ExportBackup({
  build,
  count,
  close,
}: {
  build: () => string;
  count: number;
  close: () => void;
}) {
  const [locked, enable] = useState(false);
  const [busy, wait] = useState(false),
    [error, warn] = useState('');
  const password = useRef<HTMLInputElement>(null),
    confirmation = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  async function download() {
    const phrase = password.current?.value ?? '';
    if (locked) {
      if (!crypto.subtle) return warn(unavailable);
      if (phrase.trim().length < 12) return warn('Use a passphrase of at least 12 characters.');
      if (phrase !== confirmation.current?.value) return warn('Passphrases do not match.');
    }
    wait(true);
    warn('');
    try {
      const data = build();
      if (new Blob([data]).size > maxFileBytes) return warn(tooBig);
      const output = locked ? await protect(data, phrase) : data;
      if (!button.current) return;
      if (new Blob([output]).size > maxFileBytes) return warn(tooBig);
      saveFile(
        locked ? 'planets-library.encrypted.json' : 'planets-library.json',
        output,
        'application/json',
      );
      close();
    } catch {
      warn('Could not create the backup. No file was exported.');
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <BinaryChoice
        value={locked}
        set={(v) => {
          if (!busy) {
            enable(v);
            warn('');
          }
        }}
      >
        Encrypt backup
      </BinaryChoice>
      {locked && (
        <>
          <p>
            Use a unique passphrase of 12 or more characters. Keep it separately. Planets cannot recover it.
            Only the downloaded file is encrypted.
          </p>
          <label>
            Passphrase
            <input type="password" autoComplete="new-password" ref={password} disabled={busy} />
          </label>
          <label>
            Confirm passphrase
            <input type="password" autoComplete="new-password" ref={confirmation} disabled={busy} />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button ref={button} type="button" disabled={busy || !count} className="primary" onClick={download}>
        {busy ? 'Preparing backup…' : (locked ? 'Export encrypted JSON' : 'Export JSON') + ' (' + count + ')'}
      </button>
    </>
  );
}

export function UnlockBackup({
  raw,
  close,
  preview,
}: {
  raw: string;
  close: () => void;
  preview: (raw: string) => void;
}) {
  const password = useRef<HTMLInputElement>(null);
  const [busy, wait] = useState(false),
    [error, warn] = useState('');
  async function open() {
    if (!crypto.subtle) return warn(unavailable);
    wait(true);
    warn('');
    try {
      const plain = await unlock(raw, password.current?.value ?? '');
      if (password.current) {
        preview(plain);
        close();
      }
    } catch {
      warn('Could not unlock this backup. Check your passphrase and file.');
    } finally {
      wait(false);
    }
  }
  return (
    <Modal title="Unlock backup" close={close}>
      <p>Unlock the file locally to preview it before restoring any charts.</p>
      <label>
        Backup passphrase
        <input
          ref={password}
          type="password"
          autoComplete="off"
          disabled={busy}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void open();
            }
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" type="button" disabled={busy} onClick={open}>
        {busy ? 'Unlocking…' : 'Unlock and preview'}
      </button>
    </Modal>
  );
}
