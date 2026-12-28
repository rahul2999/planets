import { padaCrossings, type CrossingQuery } from '../astrology/crossings';

self.onmessage = ({ data }: MessageEvent<CrossingQuery>) => {
  self.postMessage(padaCrossings(data));
};
