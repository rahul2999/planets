import { eclipsePeaks, searchTransits, type SearchInput } from '../astrology/transits';

self.onmessage = (message: MessageEvent<SearchInput>) => {
  const events = searchTransits(message.data);
  const peaks = eclipsePeaks(message.data.start).map(([body, e]) => ({
    body,
    kind: e.kind,
    at: +e.peak.date,
  }));
  self.postMessage({ events, peaks });
};
