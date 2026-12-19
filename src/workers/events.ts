import { eventPair, type Query } from '../astrology/events';
self.onmessage = ({ data }: MessageEvent<Query>) => {
  try {
    self.postMessage(eventPair(data));
  } catch {
    self.postMessage([]);
  }
};
