import { birthdays, type BirthdayInput } from '../astrology/birthdays';
self.onmessage = ({ data }: MessageEvent<{ entries: BirthdayInput[]; after: number }>) =>
  self.postMessage(birthdays(data.entries, data.after));
