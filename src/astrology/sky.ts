import {
  GeoMoon,
  HelioVector,
  ObserverVector,
  Observer,
  AstroTime,
  SetDeltaTFunction,
  Body,
  Ecliptic,
  GeoMoonState,
  GeoVector,
  Vector,
  Rotation_EQJ_ECT,
  RotateState,
  SiderealTime,
  e_tilt,
} from 'astronomy-engine';
import { houseSystems } from './houses';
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

const lahiri = 23.85709235;
export const bases = {
  Lahiri: lahiri,
  'Deva-datta': lahiri - (22 * 60 + 37) / 3600,
  Raman: 22.4108,
  KP: 23.76024,
  'Usha-Shashi': 20.057541,
  'Deva-datta (approx.)': 23 + 39 / 60,
  'Fagan-Bradley': 24.7403,
  Tropical: 0,
  'True Chitra': 0,
  Custom: 0,
};
export type Settings = {
  zodiac: keyof typeof bases;
  trueNode: boolean;
  custom?: number;
  topocentric?: boolean;
  geometric?: boolean;
  rise?: 'Apparent tip' | 'True tip' | 'True center';
  // Runtime observer. Never stored as part of a calculation profile.
  observer?: { lat: number; lon: number };
  houses?: import('./houses').System;
  anchor?: 'Start' | 'Middle';
  reference?: 'Lagna' | 'Moon' | 'Sun';
  year?: number;
  month?: 'Amanta' | 'Purnimanta';
};
export function validSettings(value: unknown): value is Settings {
  const s = value as Settings;
  return (
    !!s &&
    typeof s.zodiac === 'string' &&
    Object.hasOwn(bases, s.zodiac) &&
    typeof s.trueNode === 'boolean' &&
    (s.custom === undefined
      ? s.zodiac !== 'Custom'
      : Number.isFinite(s.custom) && s.custom >= -180 && s.custom <= 180) &&
    (s.topocentric === undefined || typeof s.topocentric === 'boolean') &&
    (s.geometric === undefined || typeof s.geometric === 'boolean') &&
    (s.rise === undefined || ['Apparent tip', 'True tip', 'True center'].includes(s.rise)) &&
    (s.houses === undefined || houseSystems.includes(s.houses)) &&
    (s.anchor === undefined || ['Start', 'Middle'].includes(s.anchor)) &&
    (s.reference === undefined || ['Lagna', 'Moon', 'Sun'].includes(s.reference)) &&
    (s.year === undefined || (Number.isFinite(s.year) && s.year >= 1 && s.year <= 1000)) &&
    (s.month === undefined || s.month === 'Amanta' || s.month === 'Purnimanta')
  );
}
export function cleanSettings(s: Settings) {
  const { zodiac, trueNode, custom, houses, anchor, reference, year, month, topocentric, geometric, rise } =
    s;
  return { zodiac, trueNode, custom, houses, anchor, reference, year, month, topocentric, geometric, rise };
}
// Spica ICRS at J2000 and Hipparcos proper motion in milliarcseconds/year.
// Rotate the propagated vector to the true ecliptic of date.
function chitra(time: AstroTime) {
  const years = time.tt / 365.25;
  const dec = -(11 + 9 / 60 + 40.7501 / 3600 + (30.67 * years) / 3600000) * rad;
  const ra = (15 * (13 + 25 / 60 + 11.57937 / 3600) - (42.35 * years) / (3600000 * Math.cos(dec))) * rad;
  const v = new Vector(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec), time);
  return Ecliptic(v).elon - 180;
}
export function atSite(site: Place, settings: Settings = defaults): Settings {
  return settings.topocentric ? { ...settings, observer: { lat: site.lat, lon: site.lon } } : settings;
}
function vector(body: Body, time: AstroTime, s: Settings) {
  let v: Vector;
  if (s.geometric) {
    if (body === Body.Moon) v = GeoMoon(time);
    else {
      const earth = HelioVector(Body.Earth, time),
        target = HelioVector(body, time);
      v = new Vector(target.x - earth.x, target.y - earth.y, target.z - earth.z, time);
    }
  } else v = GeoVector(body, time, true);
  if (s.topocentric && s.observer) {
    const o = ObserverVector(time, new Observer(s.observer.lat, s.observer.lon, 0), false);
    return new Vector(v.x - o.x, v.y - o.y, v.z - o.z, time);
  }
  return v;
}
const outerBodies = [Body.Uranus, Body.Neptune, Body.Pluto];
export const defaults: Settings = { zodiac: 'Lahiri', trueNode: false };

// Exact 13°20′ boundaries can round to just below an integer after conversion.
export function starFraction(longitude: number) {
  const value = (longitude * 27) / 360;
  const nearest = Math.round(value);
  return nearest < 27 && Math.abs(value - nearest) < 1e-13 ? nearest : value;
}
export function mansion(longitude: number) {
  const fraction = starFraction(longitude);
  const index = Math.floor(fraction);
  return {
    index,
    name: stars[index],
    pada: (Math.floor(fraction * 4) % 4) + 1,
    lord: planets[cycle[index % 9]],
  };
}

export function nakshatraLabel(longitude: number) {
  const star = mansion(longitude);
  return `${star.name} · Pada ${star.pada} · ${star.lord}`;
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
  const offset =
    settings.zodiac === 'Tropical'
      ? 0
      : settings.zodiac === 'True Chitra'
        ? chitra(time)
        : (settings.zodiac === 'Custom' ? (settings.custom ?? 0) : bases[settings.zodiac]) +
          (precession + tilt.dpsi) / 3600;
  return { time, t, tilt, offset };
}

export function zodiacOffset(ms: number, settings: Settings) {
  return frame(ms, settings).offset;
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
  return [Body.Sun, Body.Moon].map((body) => norm(Ecliptic(vector(body, time, settings)).elon - offset));
}

function coordinates(ms: number, settings: Settings) {
  const f = frame(ms, settings);
  const vectors = bodies.map((body) => Ecliptic(vector(body, f.time, settings)));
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
  settings = atSite(site, settings);
  const { offset, longitudes, latitudes, tilt } = coordinates(ms, settings);
  const after = coordinates(ms + day / 48, settings).longitudes;
  const before = coordinates(ms - day / 48, settings).longitudes;
  const speed = after.map((n, i) => difference(n, before[i]) * 24);
  const declination = longitudes.map((n, i) => declinationAt(n + offset, latitudes[i], tilt.tobl));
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

function declinationAt(longitude: number, latitude: number, obliquity: number) {
  const b = latitude * rad;
  const e = obliquity * rad;
  return Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(longitude * rad)) / rad;
}

export function spatial(s: Sky, targets = [...bodies, ...outerBodies]) {
  const sample = (at: number) => {
    const f = frame(at, s.settings);
    return targets.map((body) => {
      const v = vector(body, f.time, s.settings),
        e = Ecliptic(v);
      return { body, longitude: norm(e.elon - f.offset), latitude: e.elat, au: v.Length() };
    });
  };
  const h = day / 288;
  const a = sample(s.at - h),
    b = sample(s.at + h);
  return sample(s.at).map((row, i) => ({
    ...row,
    longitudeRate: difference(b[i].longitude, a[i].longitude) * 144,
    latitudeRate: (b[i].latitude - a[i].latitude) * 144,
    auRate: (b[i].au - a[i].au) * 144,
  }));
}
// This view deliberately lacks the site, time and settings required by Sky.
// Never append display-only bodies to the inputs of traditional calculations.
export type ChartPositions = Pick<Sky, 'asc' | 'longitudes' | 'latitudes' | 'speed' | 'declination'>;
const extended = new WeakMap<Sky, ChartPositions>();

export function displayPositions(s: Sky, outer: boolean): ChartPositions {
  if (!outer) return s;
  const cached = extended.get(s);
  if (cached) return cached;
  const extra = spatial(s, outerBodies);
  const tilt = e_tilt(new AstroTime(new Date(s.at))).tobl;
  const result = {
    asc: s.asc,
    longitudes: [...s.longitudes, ...extra.map((p) => p.longitude)],
    latitudes: [...s.latitudes, ...extra.map((p) => p.latitude)],
    speed: [...s.speed, ...extra.map((p) => p.longitudeRate)],
    declination: [
      ...s.declination,
      ...extra.map((p) => declinationAt(p.longitude + s.offset, p.latitude, tilt)),
    ],
  };
  extended.set(s, result);
  return result;
}

// Used by the transit search to refine a boundary for just one body.
export function longitudeAt(ms: number, index: number, settings: Settings) {
  const f = frame(ms, settings);
  const longitude =
    index < bodies.length
      ? Ecliptic(vector(bodies[index], f.time, settings)).elon
      : lunarNode(f, settings.trueNode) + (index === 8 ? 180 : 0);
  return norm(longitude - f.offset);
}
