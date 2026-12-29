import { MorePlaces } from '../../locations/MorePlaces';
import { coordinate } from './entry';
import { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import type { Birth } from './birth';
import { findPlaces, type Place } from '../../locations/places';
import { useAtlas } from '../../locations/useAtlas';

export function Location({
  birth,
  change,
  label = 'Birthplace',
}: {
  birth: Birth;
  change: (patch: Partial<Birth>) => void;
  label?: string;
}) {
  const request = useRef(0);
  const latest = useRef(change);
  latest.current = change;
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  const [manual, setManual] = useState(false);
  const [focused, setFocused] = useState(false);
  const [progress, setProgress] = useState('');
  const atlas = useAtlas(focused || manual);
  const matches = (atlas?.search ?? findPlaces)(birth.place).slice(0, 7);
  const site = birth.site;
  const validSite = !!site && Number.isFinite(site.lat) && Number.isFinite(site.lon) && !!site.zone;
  function select(place: Place) {
    setFocused(false);
    setProgress('');
    request.current++;
    latest.current({ place: place.name, site: place });
  }
  function locate() {
    const id = ++request.current;
    const fail = () => {
      if (id === request.current) setProgress('Location unavailable. Search or enter coordinates.');
    };
    if (!navigator.geolocation) return fail();
    setProgress('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request.current !== id) return;
        setManual(false);
        select({
          name: 'Current location',
          lat: +coords.latitude.toFixed(5),
          lon: +coords.longitude.toFixed(5),
          zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      },
      fail,
      { timeout: 8000 },
    );
  }
  function override(patch: Partial<Place>) {
    request.current++;
    setProgress('');
    const next = { name: birth.place, zone: '', lat: NaN, lon: NaN, ...site, ...patch };
    change({ site: next });
  }
  return (
    <div className="location">
      <label>
        {label}
        <span className="search">
          <MapPin />
          <input
            required
            maxLength={150}
            placeholder="Search city or town"
            autoComplete="off"
            value={birth.place}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setFocused(false);
              if (e.key === 'Enter' && !site && matches.length === 1) {
                e.preventDefault();
                select(matches[0]);
              }
            }}
            onChange={(e) => {
              request.current++;
              setProgress('');
              const name = e.target.value;
              change({ place: name, site: manual && site ? { ...site, name } : undefined });
              setFocused(true);
            }}
          />
        </span>
      </label>
      {focused && !manual && !validSite && birth.place.trim() && (
        <div className="suggestions">
          {matches.map((p) => (
            <button type="button" key={[p.name, p.lat, p.lon].join('/')} onClick={() => select(p)}>
              {p.name}
              <small>
                {p.zone} · {p.lat.toFixed(2)}, {p.lon.toFixed(2)}
              </small>
            </button>
          ))}
          {!matches.length && <p>Try a nearby city or set coordinates below.</p>}
        </div>
      )}
      {validSite && site && !manual && (
        <p className="coords">
          {site.zone} · {site.lat}°, {site.lon}°
        </p>
      )}
      <div className="row locate-actions">
        <button type="button" onClick={locate}>
          <LocateFixed />
          Use my location
        </button>
        <button type="button" onClick={() => setManual(!manual)}>
          {manual ? 'Hide coordinates' : 'Set coordinates'}
        </button>
      </div>
      {!manual && !validSite && <MorePlaces initial={birth.place} choose={select} />}
      {progress && <p role="status">{progress}</p>}
      {manual && (
        <>
          <div className="fields">
            {(['lat', 'lon'] as const).map((k) => (
              <label key={k}>
                {k === 'lat' ? 'Latitude' : 'Longitude'}
                <input
                  type="text"
                  required
                  key={String(manual) + k}
                  placeholder={k === 'lat' ? '28 36 50 N' : '77.21'}
                  defaultValue={site && Number.isFinite(site[k]) ? site[k] : ''}
                  onChange={(e) => override({ [k]: coordinate(e.target.value, k) })}
                />
              </label>
            ))}
          </div>
          <label>
            Time zone
            <input
              required
              list="zones"
              placeholder="Asia/Kolkata"
              value={site?.zone ?? ''}
              onChange={(e) => override({ zone: e.target.value })}
            />
          </label>
          <datalist id="zones">
            {atlas?.zones.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </datalist>
          <p className="coords">
            Enter decimal degrees or degrees, minutes and seconds, for example 28 36 50 N. South and west are
            negative. A fixed offset such as +05:30 can replace the time zone when supported by your browser.
          </p>
        </>
      )}
    </div>
  );
}
