import { birthChanges, type Interval } from '../astrology/birthTimes';
self.onmessage = ({ data }: MessageEvent<Interval>) => self.postMessage(birthChanges(data));
