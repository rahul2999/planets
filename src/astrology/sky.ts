import {
  AstroTime,
  SetDeltaTFunction,
  Body,
  Ecliptic,
  GeoMoonState,
  GeoVector,
  Rotation_EQJ_ECT,
  RotateState,
  SiderealTime,
  e_tilt,
} from 'astronomy-engine';
import { signs } from './chart';
import type { Place } from '../locations/places';

import { deltaT } from './deltaT';

// All sky consumers, including workers, use the same terrestrial clock.
SetDeltaTFunction(deltaT);

export const day = 86_400_000;
export const rad = Math.PI / 180;
export const norm = (angle: number) => ((angle % 360) + 360) % 360;
export const difference = (a: number, b: number) => norm(a - b + 180) - 180;
export const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
export const stars = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishtha',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
];
export const lords = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
export const cycle = [8, 5, 0, 1, 2, 7, 4, 6, 3];

export const bases = { Lahiri: 23.85709235, Raman: 22.4108, KP: 23.76024 };
export type Settings = { zodiac: keyof typeof bases; trueNode: boolean };
export const defaults: Settings = { zodiac: 'Lahiri', trueNode: false };

export function mansion(longitude: number) {
  const fraction = (longitude * 27) / 360;
  const index = Math.floor(fraction);
  return {
    index,
    name: stars[index],
    pada: (Math.floor(fraction * 4) % 4) + 1,
    lord: planets[cycle[index % 9]],
  };
}

export function degrees(value: number) {
  const minutes = Math.floor(value * 60);
  return Math.floor(minutes / 60) + '° ' + String(minutes % 60).padStart(2, '0') + '′';
}

export function position(value: number) {
  return signs[Math.floor(value / 30)] + ' ' + degrees(value % 30);
}

// J2000 offsets advanced by general precession in longitude. Apparent
// ecliptic-of-date longitudes also include nutation in longitude (arcseconds).
function frame(ms: number, settings: Settings) {
  const time = new AstroTime(new Date(ms));
  const t = time.tt / 36525;
  const tilt = e_tilt(time);
  const precession = (5028.796195 + (1.1054348 + 0.00007964 * t) * t) * t;
  const offset = bases[settings.zodiac] + (precession + tilt.dpsi) / 3600;
  return { time, t, tilt, offset };
}

function lunarNode(f: ReturnType<typeof frame>, osculating: boolean) {
  const { time, t, tilt } = f;
  if (!osculating) {
    return (
      125.0445479 -
      1934.1362891 * t +
      0.0020754 * t ** 2 +
      t ** 3 / 467441 -
      t ** 4 / 60616000 +
      tilt.dpsi / 3600
    );
  }
  const m = RotateState(Rotation_EQJ_ECT(time), GeoMoonState(time));
  // Ascending node is the ecliptic north vector crossed with orbital momentum.
  return Math.atan2(m.y * m.vz - m.z * m.vy, m.x * m.vz - m.z * m.vx) / rad;
}

const bodies = [Body.Sun, Body.Moon, Body.Mars, Body.Mercury, Body.Jupiter, Body.Venus, Body.Saturn];

export function luminaries(ms: number, settings = defaults) {
  const { time, offset } = frame(ms, settings);
  return [Body.Sun, Body.Moon].map((body) => norm(Ecliptic(GeoVector(body, time, true)).elon - offset));
}

function coordinates(ms: number, settings: Settings) {
  const f = frame(ms, settings);
  const vectors = bodies.map((body) => Ecliptic(GeoVector(body, f.time, true)));
  const node = lunarNode(f, settings.trueNode);
  const longitudes = [...vectors.map((v) => v.elon), node, node + 180].map((v) => norm(v - f.offset));
  const latitudes = [...vectors.map((v) => v.elat), 0, 0];
  return { ...f, longitudes, latitudes };
}

export function horizon(ms: number, site: Place, settings = defaults) {
  const { time, tilt, offset } = frame(ms, settings);
  const sidereal = norm(SiderealTime(time) * 15 + site.lon);
  const theta = sidereal * rad;
  const eps = tilt.tobl * rad;
  const x = -Math.sin(theta) * Math.cos(eps) - Math.tan(site.lat * rad) * Math.sin(eps);
  const y = Math.cos(theta);
  let east = Math.atan2(y, x);
  if (Math.cos(east) * -Math.sin(theta) + Math.sin(east) * Math.cos(eps) * Math.cos(theta) < 0)
    east += Math.PI;
  return { asc: norm(east / rad - offset), sidereal };
}

export function sky(ms: number, site: Place, settings = defaults) {
  const { offset, longitudes, latitudes, tilt } = coordinates(ms, settings);
  const after = coordinates(ms + day / 48, settings).longitudes;
  const before = coordinates(ms - day / 48, settings).longitudes;
  const speed = after.map((n, i) => difference(n, before[i]) * 24);
  const declination = longitudes.map((n, i) => {
    const b = latitudes[i] * rad;
    const e = tilt.tobl * rad;
    return (
      Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin((n + offset) * rad)) / rad
    );
  });
  return {
    at: ms,
    site,
    settings,
    offset,
    longitudes,
    speed,
    latitudes,
    declination,
    ...horizon(ms, site, settings),
  };
}

export type Sky = ReturnType<typeof sky>;

// Used by the transit search to refine a boundary for just one body.
export function longitudeAt(ms: number, index: number, settings: Settings) {
  const f = frame(ms, settings);
  const longitude =
    index < bodies.length
      ? Ecliptic(GeoVector(bodies[index], f.time, true)).elon
      : lunarNode(f, settings.trueNode) + (index === 8 ? 180 : 0);
  return norm(longitude - f.offset);
}
