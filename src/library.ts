import { blank, validBirth, type Birth } from './birth';

export interface RecordEntry {
  id: string;
  updated: number;
  birth: Birth;
}

export function exportFile(birth: Birth) {
  return JSON.stringify({ format: 'planets-birth', version: 1, birth }, null, 2);
}

export function parseFile(raw: string): Birth {
  const data = JSON.parse(raw);
  if (data?.format !== 'planets-birth' || data.version !== 1 || !validBirth(data.birth)) {
    throw new Error('Unsupported chart file');
  }
  const result = { ...blank };
  for (const key of Object.keys(blank)) Object.assign(result, { [key]: data.birth[key] });
  if (data.birth.site) {
    const { name, zone, lat, lon } = data.birth.site;
    result.site = { name, zone, lat, lon };
  }
  if (data.birth.settings) {
    const { zodiac, trueNode } = data.birth.settings;
    result.settings = { zodiac, trueNode };
  }
  if (data.birth.fold) result.fold = data.birth.fold;
  return result;
}

async function transaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('planets', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('births', { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('births', mode);
      const request = action(tx.objectStore('births'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

export async function readLibrary(): Promise<RecordEntry[]> {
  const entries: RecordEntry[] = await transaction('readonly', store => store.getAll());
  return entries.filter(row => validBirth(row?.birth)).sort((a, b) => b.updated - a.updated);
}

export function writeRecord(entry: RecordEntry) {
  return transaction('readwrite', store => store.put(entry));
}

export function deleteRecord(id: string) {
  return transaction('readwrite', store => store.delete(id));
}

export function download(data: Birth) {
  const url = URL.createObjectURL(new Blob([exportFile(data)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'planets-chart.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
