import { expect, test } from 'vitest';
import { blank } from '../../../src/features/birth/birth';
import { parseFile, exportFile } from '../../../src/features/library/library';

const birth = { ...blank, date: '2001-02-01', place: 'Test City', time: '12:01', notes: 'Test' };

test('a chart file contains portable birth details without storage keys', () => {
  expect(parseFile(exportFile({ ...birth, ...{ id: 'untrusted' } }))).toEqual(birth);
});

test('invalid or unsupported files cannot enter the library', () => {
  for (const raw of [
    '{',
    'null',
    '{}',
    exportFile({ ...birth, time: '26:00' }),
    JSON.stringify({ format: 'planets-birth', version: 2, birth }),
  ]) {
    expect(() => parseFile(raw)).toThrow();
  }
});

test('calculation settings survive a backup and unknown options are rejected', () => {
  const settings = { zodiac: 'Raman', trueNode: true } as const;
  expect(parseFile(exportFile({ ...birth, settings })).settings).toEqual(settings);
  expect(() => parseFile(exportFile({ ...birth, settings }).replace('Raman', 'other'))).toThrow();
});

test('library backups can omit names and notes and reject a damaged batch', async () => {
  const { backup, importData } = await import('../../../src/features/library/library');
  const raw = backup([{ ...birth, name: 'Example' }, birth], false);
  expect(importData(raw)).toEqual([
    { ...birth, notes: '' },
    { ...birth, notes: '' },
  ]);
  expect(() => importData(backup([birth, { ...birth, date: 'invalid' }], true))).toThrow();
});
