import { lifetimeReturns, entryForReturn } from '../astrology/returns';
import type { Sky } from '../astrology/sky';
self.onmessage = ({ data }: MessageEvent<Sky>) =>
  self.postMessage(lifetimeReturns(data).map((hit) => ({ ...hit, entered: entryForReturn(data, hit) })));
