import { AstroTime, Vector, Ecliptic, ObserverVector, Observer, e_tilt } from 'astronomy-engine';
import { sky, type Sky, norm, difference, day } from './sky';

const au = 149597870.7;
const c = 299792.458;
const ids = [10, 301, 4, 1, 5, 2, 6];
type Segment = { offset: number; count: number; length: number; start: number; interval: number };
// Evaluate the three Type 2 Chebyshev series in km in the J2000 frame.
export function ephemeris(raw: ArrayBuffer) {
  const file = new DataView(raw);
  const segments = new Map<number, Segment>();
  let offset = 0;
  while (offset < raw.byteLength) {
    const id = file.getUint32(offset, true);
    const count = file.getUint32(offset + 4, true),
      length = file.getUint32(offset + 8, true);
    const start = file.getFloat64(offset + 12, true),
      interval = file.getFloat64(offset + 20, true);
    offset += 28;
    if (!count || length < 2 || length > 30 || !Number.isFinite(start) || !(interval > 0))
      throw Error('Invalid data');
    segments.set(id, { offset, count, length, start, interval });
    offset += 24 * count * length;
  }
  if (offset !== raw.byteLength || ![...ids, 3, 399].every((id) => segments.has(id)))
    throw Error('Incomplete ephemeris');
  function point(body: number, t: number): number[] {
    const s = segments.get(body);
    if (!s) throw Error('Missing body');
    const fraction = (t - s.start) / s.interval;
    const row = Math.floor(fraction);
    if (row < 0 || row >= s.count) throw RangeError('Outside ephemeris');
    const x = 2 * (fraction - row) - 1;
    const bary = body === 301 || body === 399 ? point(3, t) : [0, 0, 0];
    return bary.map((v, axis) => {
      const start = s.offset + 8 * (3 * row + axis) * s.length;
      let a = 0,
        b = 0;
      for (let k = s.length - 1; k >= 1; k--) {
        const next = file.getFloat64(start + k * 8, true) + 2 * x * a - b;
        b = a;
        a = next;
      }
      return v + file.getFloat64(start, true) + x * a - b;
    });
  }
  function positions(chart: Sky) {
    const time = new AstroTime(new Date(chart.at));
    const anomaly = ((357.53 + 0.9856003 * time.tt) * Math.PI) / 180;
    const t = time.tt * 86400 + 0.001658 * Math.sin(anomaly) + 0.000014 * Math.sin(2 * anomaly);
    const earth = point(399, t);
    const earlier = point(399, t - 60);
    const beta = point(399, t + 60).map((v, i) => (v - earlier[i]) / (120 * c));
    const obs = chart.settings.topocentric
      ? ObserverVector(time, new Observer(chart.site.lat, chart.site.lon, 0), false)
      : new Vector(0, 0, 0, time);
    return ids.map((id) => {
      const relative = (delay: number) => point(id, t - delay).map((v, i) => v - earth[i]);
      let delta = relative(0);
      if (!chart.settings.geometric) {
        for (let i = 0; i < 3; i++) delta = relative(Math.hypot(...delta) / c);
        const r = Math.hypot(...delta);
        delta = delta.map((v, i) => v + r * beta[i]);
      }
      return Ecliptic(new Vector(delta[0] / au - obs.x, delta[1] / au - obs.y, delta[2] / au - obs.z, time));
    });
  }
  return (chart: Sky): Sky => {
    const actual = positions(chart);
    const side = (dt: number) => {
      const s = sky(chart.at + dt, chart.site, chart.settings);
      return positions(s).map((v) => norm(v.elon - s.offset));
    };
    const left = side(-day / 48),
      right = side(day / 48);
    const at = new AstroTime(new Date(chart.at));
    const result = {
      ...chart,
      longitudes: [...actual.map((p) => norm(p.elon - chart.offset)), ...chart.longitudes.slice(7)],
      latitudes: [...actual.map((p) => p.elat), ...chart.latitudes.slice(7)],
      speed: [...right.map((v, i) => difference(v, left[i]) * 24), ...chart.speed.slice(7)],
    };
    return {
      ...result,
      declination: result.longitudes.map((v, i) => {
        const rad = Math.PI / 180;
        const b = result.latitudes[i] * rad,
          e = e_tilt(at).tobl * rad;
        return (
          Math.asin(
            Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin((v + result.offset) * rad),
          ) / rad
        );
      }),
    };
  };
}
