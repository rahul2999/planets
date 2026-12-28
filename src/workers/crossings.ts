import { padaCrossings, type CrossingQuery } from '../astrology/crossings';

import { starContacts } from '../astrology/yogatara';
import { yogaVisits } from '../astrology/yogaVisits';
import { conditionVisits } from '../astrology/conditionVisits';
import { sensitiveCrossings } from '../astrology/zoneVisits';

self.onmessage = ({
  data,
}: MessageEvent<CrossingQuery & { mode: string; bindu: number; marker: number }>) => {
  if (data.mode === 'Yogatara') return self.postMessage(starContacts(data, data.marker));
  if (data.mode === 'Sky Yogas') return self.postMessage(yogaVisits(data));
  if (data.mode === 'Conditions') return self.postMessage(conditionVisits(data));
  self.postMessage(data.mode === 'Padas' ? padaCrossings(data) : sensitiveCrossings(data, data.bindu));
};
