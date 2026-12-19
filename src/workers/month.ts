import { monthTable, type MonthInput } from '../astrology/month';
self.onmessage = ({ data }: MessageEvent<MonthInput>) => {
  self.postMessage(monthTable(data));
};
