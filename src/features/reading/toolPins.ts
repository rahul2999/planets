import type { StorageAccess } from '../../app/session';
import { directory, type Destination } from './destinations';

const key = 'planets.pinned-tools.1';
export const pinLimit = 6;
export function toolId({ tab, anchor, tool, sign, planetary }: Destination) {
  return [tab, anchor, tool, sign, planetary].join('/');
}

const entries = directory.flatMap((group) => group.items).filter((item) => item.anchor || item.tool);
const tools = new Map(entries.map((item) => [toolId(item), item]));
export type PinnedTool = (typeof entries)[number];

export function readPins(storage: StorageAccess): PinnedTool[] {
  try {
    const ids: unknown = JSON.parse(storage.getItem(key) ?? '[]');
    if (!Array.isArray(ids)) return [];
    const pins: PinnedTool[] = [];
    for (const id of ids) {
      const tool = tools.get(id);
      if (tool && !pins.includes(tool)) pins.push(tool);
      if (pins.length === pinLimit) break;
    }
    return pins;
  } catch {
    return [];
  }
}

export function savePins(storage: StorageAccess, pins: PinnedTool[]) {
  try {
    if (pins.length) storage.setItem(key, JSON.stringify(pins.map(toolId)));
    else storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
