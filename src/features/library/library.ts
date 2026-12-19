import { cleanSettings } from '../../astrology/sky';
import { saveFile } from '../../downloads/reports';
import { blank, validBirth, type Birth } from '../birth/birth';

export interface RecordEntry {
  id: string;
  updated: number;
  birth: Birth;
}

export function exportFile(birth: Birth) {
  return JSON.stringify({ format: 'planets-birth', version: 1, birth }, null, 2);
}

// Normalize optional fields and object key order before comparing imports.
export function recordKey(birth: Birth) {
  return JSON.stringify(parseFile(exportFile(birth)));
}

export function parseFile(raw: string): Birth {
  return readChart(JSON.parse(raw));
}

function readChart(data: { format: string; version: number; birth: Birth }) {
  if (data?.format !== 'planets-birth' || data.version !== 1 || !validBirth(data.birth)) {
    throw new Error('Unsupported chart file');
  }
  const result = { ...blank };
  for (const key of Object.keys(blank)) Object.assign(result, { [key]: data.birth[key as keyof Birth] });
  if (data.birth.site) {
    const { name, zone, lat, lon } = data.birth.site;
    result.site = { name, zone, lat, lon };
  }
  if (data.birth.settings) {
    result.settings = cleanSettings(data.birth.settings);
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
      let request: IDBRequest<T>;
      try {
        request = action(tx.objectStore('births'));
      } catch (error) {
        tx.abort();
        reject(error);
        return;
      }
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function readLibrary(): Promise<RecordEntry[]> {
  const entries: RecordEntry[] = await transaction('readonly', (store) => store.getAll());
  return entries.filter((row) => validBirth(row?.birth)).sort((a, b) => b.updated - a.updated);
}

export function writeRecord(entry: RecordEntry) {
  return transaction('readwrite', (store) => store.put(entry));
}

export function deleteRecord(id: string) {
  return transaction('readwrite', (store) => store.delete(id));
}

export function download(data: Birth) {
  saveFile('planets-chart.json', exportFile(data), 'application/json');
}

export function backup(births: Birth[], personal: boolean) {
  return JSON.stringify(
    {
      format: 'planets-library',
      version: 1,
      charts: births.map((b) => (personal ? b : { ...b, name: '', notes: '' })),
    },
    null,
    2,
  );
}

export function importData(raw: string): Birth | Birth[] {
  const data = JSON.parse(raw);
  if (data?.format !== 'planets-library') return readChart(data);
  if (data.version !== 1 || !Array.isArray(data.charts) || !data.charts.length) throw new Error();
  return data.charts.map((birth: Birth) => readChart({ format: 'planets-birth', version: 1, birth }));
}

export async function addRecords(births: Birth[]) {
  const now = Date.now();
  const rows = births.map((birth, i) => ({ id: crypto.randomUUID(), updated: now - i, birth }));
  if (rows.length)
    await transaction('readwrite', (store) => {
      const requests = rows.map((row) => store.add(row));
      return requests[requests.length - 1];
    });
  return rows;
}
