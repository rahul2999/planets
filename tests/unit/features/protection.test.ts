import { expect, test } from 'vitest';
import { protect, unlock } from '../../../src/features/library/protection';
import { backup, importData } from '../../../src/features/library/library';
import { blank } from '../../../src/features/birth/birth';

test('library encryption round trips Unicode with fresh salt and IV and fails closed', async () => {
  const example = {
    ...blank,
    name: 'Sample chart',
    date: '2000-01-01',
    time: '10:00',
    place: 'Test',
    notes: 'चन्द्र'.repeat(300),
  };
  const raw = backup([example], true);
  const pass = 'temporary test phrase';
  const a = await protect(raw, pass),
    b = await protect(raw, pass);
  expect(a).not.toContain(example.name);
  expect(a).not.toContain(pass);
  const first = JSON.parse(a),
    second = JSON.parse(b);
  expect(first.salt).not.toEqual(second.salt);
  expect(first.iv).not.toEqual(second.iv);
  expect(importData(await unlock(a, pass))).toMatchObject([example]);
  await expect(unlock(a, 'a different test phrase')).rejects.toThrow();
  const altered = (patch: object) => unlock(JSON.stringify({ ...first, ...patch }), pass);
  await expect(altered({ version: 2 })).rejects.toThrow();
  await expect(altered({ salt: 'invalid' })).rejects.toThrow();
  await expect(altered({ ciphertext: second.ciphertext })).rejects.toThrow();
  await expect(altered({ iv: second.iv })).rejects.toThrow();
});
