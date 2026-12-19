import { signs } from '../../astrology/chart';
import { atSite, luminaries, mansion } from '../../astrology/sky';
import { birthWindow } from '../../locations/time';
import type { Birth } from '../birth/birth';

type Summary = { moon: string; star: string };
const summaries = new WeakMap<Birth, Summary>();

export function summaryFor(birth: Birth) {
  if (!birth.site || birth.precision === 'Unknown' || birth.precision === 'Time range') return;
  const previous = summaries.get(birth);
  if (previous) return previous;
  try {
    const { start } = birthWindow(birth, birth.site);
    const moon = luminaries(start, atSite(birth.site, birth.settings))[1];
    const result = { moon: signs[Math.floor(moon / 30)], star: mansion(moon).name };
    summaries.set(birth, result);
    return result;
  } catch {
    return;
  }
}
