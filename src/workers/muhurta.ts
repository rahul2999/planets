import { searchWindows, type Search } from '../astrology/windows';
self.onmessage = ({ data }: MessageEvent<Search>) => self.postMessage(searchWindows(data));
