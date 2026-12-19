import { eventWindow, type Query } from '../astrology/events';
self.onmessage = ({ data }: MessageEvent<Query>) => {
  try {
    self.postMessage(eventWindow(data));
  } catch {
    self.postMessage([]);
  }
};
