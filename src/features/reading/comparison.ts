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

export function comparisonTime(birth: Birth) {
  if (!birth.site) return;
  try {
    const { start, end } = birthWindow(birth, birth.site);
    if (start === end) return start;
  } catch {
    // An earlier record may still need its time zone or repeated clock time confirmed.
  }
}
