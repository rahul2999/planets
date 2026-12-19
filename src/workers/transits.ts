import { day } from '../astrology/sky';
import {
  retrogrades,
  saturnCycles,
  eclipsePeaks,
  searchTransits,
  type SearchInput,
} from '../astrology/transits';

self.onmessage = (message: MessageEvent<SearchInput>) => {
  const events = searchTransits(message.data);
  const peaks = eclipsePeaks(message.data.start).map(([body, e]) => ({
    body,
    kind: e.kind,
    at: +e.peak.date,
  }));
  const { start, days = 31, settings } = message.data;
  const retro = retrogrades(start, start + days * day, events, settings);
  const periods = saturnCycles(message.data);
  self.postMessage({ events, peaks, retro, periods });
};
