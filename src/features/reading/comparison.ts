import { birthWindow } from '../../locations/time';
import type { Birth } from '../birth/birth';
import type { RecordEntry } from '../library/library';

// Saved choices follow edits to the library. New births stay in this tab only.
export type ChartChoice = { id: string } | { birth: Birth };
export type HomePair = [ChartChoice | null, ChartChoice | null];

export function selectedBirth(choice: ChartChoice | null, entries: RecordEntry[]) {
  if (!choice) return;
  return 'birth' in choice ? choice.birth : entries.find((entry) => entry.id === choice.id)?.birth;
}

export function sameChoice(a: ChartChoice | null, b: ChartChoice | null) {
  if (!a || !b) return false;
  if ('id' in a) return 'id' in b && a.id === b.id;
  return 'birth' in b && (a.birth === b.birth || JSON.stringify(a.birth) === JSON.stringify(b.birth));
}

export function missingSlot(pair: HomePair, entries: RecordEntry[]) {
  return pair.findIndex((choice) => {
    const birth = selectedBirth(choice, entries);
    return !birth || comparisonTime(birth) === undefined;
  });
}

export function comparisonTime(birth: Birth) {
  if (!birth.site) return;
  try {
    const { start, end } = birthWindow(birth, birth.site);
    if (start === end) return start;
  } catch {
    // An earlier record may still need its time zone or repeated clock time confirmed.
  }
}
