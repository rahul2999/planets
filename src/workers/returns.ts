import { lifetimeReturns } from '../astrology/returns';
import type { Sky } from '../astrology/sky';
self.onmessage = ({ data }: MessageEvent<Sky>) => self.postMessage(lifetimeReturns(data));
