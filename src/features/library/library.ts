import { birthWindow, utcLabel } from '../../locations/time';
import { isLayout, type SavedLayout } from '../charts/layout';
import { defaults, cleanSettings } from '../../astrology/sky';
import { saveFile } from '../../downloads/reports';
import { blank, validBirth, type Birth } from '../birth/birth';

export interface RecordEntry {
  id: string;
  updated: number;
  birth: Birth;
}

export const versions = {
  engine: 'Astronomy Engine 2.1.19',
  cities: 'GeoNames 2026-12-18',
  methods: 'Planets 0.1 · lunar clock 2',
};
function calculation(b: Birth) {
  const settings = cleanSettings(b.settings ?? defaults);
  if (!b.site) return { settings };
  try {
    const { start, end } = birthWindow(b, b.site);
    return {
      settings,
      zone: b.site.zone,
      utc: start === end ? new Date(start).toISOString() : undefined,
      offset: start === end ? utcLabel(b.date, b.time, start) : undefined,
    };
  } catch {
    return { settings, zone: b.site.zone };
  }
}
export function exportFile(birth: Birth) {
  return JSON.stringify(
    { format: 'planets-birth', version: 1, birth, versions, calculation: calculation(birth) },
    null,
    2,
  );
}

// Normalize optional fields and object key order before comparing imports.
export function recordKey(birth: Birth) {
  return JSON.stringify(readChart({ format: 'planets-birth', version: 1, birth }));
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
  const { tags, folder, favourite, events } = data.birth;
  if (tags) result.tags = tags;
  if (folder) result.folder = folder;
  if (favourite) result.favourite = true;
  if (events?.length)
    result.events = events.map(({ date, note, time, zone, site, fold }) => {
      const place = site ? { name: site.name, zone: site.zone, lat: site.lat, lon: site.lon } : undefined;
      return {
        date,
        note,
        ...(time && { time }),
        ...(zone && { zone }),
        ...(place && { site: place }),
        ...(fold && { fold }),
      };
    });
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

export function clearRecords() {
  return transaction('readwrite', (store) => store.clear());
}
export function backup(births: Birth[], personal: boolean, layouts?: SavedLayout[]) {
  return JSON.stringify(
    {
      format: 'planets-library',
      version: 1,
      versions,
      calculations: births.map(calculation),
      layouts,
      charts: births.map((b) =>
        personal
          ? b
          : {
              ...b,
              name: '',
              notes: '',
              folder: undefined,
              tags: undefined,
              favourite: undefined,
              events: undefined,
            },
      ),
    },
    null,
    2,
  );
}

export function backupInfo(raw: string) {
  const { versions: v, layouts = [] } = JSON.parse(raw);
  if (
    !Array.isArray(layouts) ||
    layouts.length > 500 ||
    !layouts.every((l) => isLayout(l) && l.name.trim() && l.name.length <= 100)
  )
    throw Error('Invalid layout');
  return {
    changed:
      v?.engine !== versions.engine || v?.methods !== versions.methods || v?.cities !== versions.cities,
    layouts: layouts as SavedLayout[],
  };
}
export function importData(raw: string): Birth | Birth[] {
  backupInfo(raw);
  const data = JSON.parse(raw);
  if (data?.format !== 'planets-library') return readChart(data);
  if (data.version !== 1 || !Array.isArray(data.charts) || !data.charts.length) throw new Error();
  return data.charts.map((birth: Birth) => readChart({ format: 'planets-birth', version: 1, birth }));
}

export type Policy = 'Skip' | 'Keep both' | 'Replace';
export function matchKey(b: Birth) {
  return JSON.stringify([
    b.name.trim().toLowerCase(),
    b.date,
    b.time,
    b.end,
    b.precision,
    b.place,
    b.site?.lat,
    b.site?.lon,
    b.site?.zone,
    b.fold,
  ]);
}
export function planImport(births: Birth[], entries: RecordEntry[], policy: Policy) {
  const seen = new Set(entries.map((e) => recordKey(e.birth)));
  const existing = new Map(entries.map((e) => [matchKey(e.birth), e.id]));
  const distinct = policy === 'Replace' ? [...new Map(births.map((b) => [matchKey(b), b])).values()] : births;
  return distinct.flatMap((b) => {
    const key = recordKey(b);
    if (policy === 'Skip' && seen.has(key)) return [];
    seen.add(key);
    return [{ birth: b, id: policy === 'Replace' ? existing.get(matchKey(b)) : undefined }];
  });
}
export async function addRecords(items: { birth: Birth; id?: string }[], memory = false) {
  const now = Date.now();
  const rows = items.map(({ birth, id }, i) => ({ id: id ?? crypto.randomUUID(), updated: now - i, birth }));
  if (!memory && rows.length)
    await transaction('readwrite', (store) => {
      const requests = rows.map((row, i) => (items[i].id ? store.put(row) : store.add(row)));
      return requests[requests.length - 1];
    });
  return rows;
}
