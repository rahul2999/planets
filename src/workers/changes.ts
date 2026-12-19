import { change } from '../astrology/events';
import { mapping, custom } from '../astrology/customVarga';
import type { Sky } from '../astrology/sky';
import type { Division } from '../astrology/divisions';
import { divide } from '../astrology/varga';
export type Input = {
  data: Sky;
  id: Division;
  mode: string;
  nested: Division;
  n: number;
  base: Parameters<typeof custom>[2];
  pattern: Parameters<typeof custom>[3];
};
self.onmessage = ({ data: { data: s, id, mode, nested, n, base, pattern } }: MessageEvent<Input>) => {
  const first = mapping(id, mode),
    parts = n || Number(id.slice(1)) * Number(nested.slice(1));
  const map = (x: number) => Math.floor((n ? custom(x, n, base, pattern) : divide(first(x), nested)) / 30);
  self.postMessage(
    Array.from({ length: 10 }, (_, i) => [-1, 1].map((d) => change(s, s.at, d, i, map, parts))),
  );
};
