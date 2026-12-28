import { padaCrossings, type CrossingQuery } from '../astrology/crossings';

import { sensitiveCrossings } from '../astrology/zoneVisits';

self.onmessage = ({ data }: MessageEvent<CrossingQuery & { mode: string; bindu: number }>) => {
  self.postMessage(data.mode === 'Padas' ? padaCrossings(data) : sensitiveCrossings(data, data.bindu));
};
