import { personalMonth, type MonthRequest } from '../astrology/personalMonth';
self.onmessage = ({ data }: MessageEvent<MonthRequest>) => self.postMessage(personalMonth(data));
