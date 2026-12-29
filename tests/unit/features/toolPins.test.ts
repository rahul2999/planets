import { expect, test } from 'vitest';
import { inMemory } from '../../../src/app/session';
import { directory } from '../../../src/features/reading/destinations';
import { pinLimit, readPins, savePins, toolId } from '../../../src/features/reading/toolPins';

const items = directory.flatMap((group) => group.items).filter((item) => item.anchor || item.tool);
test('pinned destinations round trip independently of their display text', () => {
  const storage = inMemory();
  expect(new Set(items.map(toolId)).size).toBe(items.length);
  const pins = items.filter(
    (item) => item.sign === 'Brahma' || item.anchor === 'power' || item.planetary === 'Moola',
  );
  expect(pins).toHaveLength(3);
  expect(savePins(storage, pins)).toBe(true);
  expect(readPins(storage)).toEqual(pins);
  expect(readPins(inMemory())).toEqual([]);
  savePins(storage, []);
  expect(readPins(storage)).toEqual([]);
});

test('reject malformed data, unknown and duplicate IDs and limit the shortcut row', () => {
  const storage = inMemory();
  const key = 'planets.pinned-tools.1';
  for (const bad of ['broken', '{}', 'null']) {
    storage.setItem(key, bad);
    expect(readPins(storage)).toEqual([]);
  }
  storage.setItem(
    key,
    JSON.stringify([null, 'unknown', {}, 'Charts////', toolId(items[0]), ...items.map(toolId)]),
  );
  expect(readPins(storage)).toEqual(items.slice(0, pinLimit));
  const denied = () => {
    throw Error('blocked');
  };
  const blocked = { getItem: denied, setItem: denied, removeItem: denied };
  expect(savePins(blocked, [items[0]])).toBe(false);
  expect(readPins(blocked)).toEqual([]);
});
