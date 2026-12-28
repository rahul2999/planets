import { padaCrossings, type CrossingQuery } from '../astrology/crossings';

import { conditionVisits } from '../astrology/conditionVisits';
import { sensitiveCrossings } from '../astrology/zoneVisits';

self.onmessage = ({ data }: MessageEvent<CrossingQuery & { mode: string; bindu: number }>) => {
  if (data.mode === 'Conditions') return self.postMessage(conditionVisits(data));
  self.postMessage(data.mode === 'Padas' ? padaCrossings(data) : sensitiveCrossings(data, data.bindu));
};
