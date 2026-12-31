import { day } from '../../astrology/sky';
export type Span = { from: number; to: number };
export function extent(rows: Span[]) {
  return { from: Math.min(...rows.map((r) => r.from)), to: Math.max(...rows.map((r) => r.to)) };
}
export function scale(span: Span, frame: Span, at?: number) {
  const width = frame.to - frame.from;
  if (!(width > 0) || !(span.to > span.from) || span.to <= frame.from || span.from >= frame.to) return;
  const pct = (t: number) => 100 * Math.min(1, Math.max(0, (t - frame.from) / width));
  return {
    start: pct(span.from),
    end: pct(span.to),
    marker: at !== undefined && frame.from <= at && at < frame.to ? pct(at) : undefined,
    elapsed:
      at !== undefined && span.from <= at && at < span.to
        ? Math.floor((100 * (at - span.from)) / (span.to - span.from))
        : undefined,
  };
}
export function duration({ from, to }: Span) {
  const d = (to - from) / day;
  if (d >= 365.25) return +(d / 365.25).toFixed(1) + ' yr';
  if (d >= 1) return +d.toFixed(1) + ' d';
  if (d * 24 >= 1) return +(d * 24).toFixed(1) + ' h';
  if (d * 1440 >= 1) return +(d * 1440).toFixed(1) + ' min';
  return +(d * 86400).toFixed(3) + ' s';
}
