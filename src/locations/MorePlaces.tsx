import { useEffect, useRef, useState } from 'react';
import packs from './packs.json';
import type { Place } from './places';
import type { Match } from './packSearch';

const countryNames = new Intl.DisplayNames('en', { type: 'region' });
const countries = Object.entries(packs)
  .map(([code, [count, bytes]]) => ({ code, name: countryNames.of(code) ?? code, count, bytes }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

export function MorePlaces({ initial, choose }: { initial: string; choose: (site: Place) => void }) {
  const [open, toggle] = useState(false);
  const [region, filter] = useState('');
  const [country, select] = useState<(typeof countries)[number]>();
  const [query, type] = useState('');
  const [result, show] = useState<{ query: string; matches: Match[] }>();
  const [status, update] = useState<'loading' | 'ready' | 'error'>('loading');
  const ref = useRef<Worker | undefined>(undefined);
  useEffect(() => {
    if (!country) return;
    update('loading');
    show(undefined);
    try {
      const worker = new Worker(new URL('../workers/places.ts', import.meta.url), { type: 'module' });
      ref.current = worker;
      worker.onerror = () => update('error');
      worker.onmessage = ({ data }) => {
        if (data.failed) update('error');
        else if (data.ready) update('ready');
        else show(data);
      };
      worker.postMessage({
        url: new URL('./places/' + country.code + '.bin', document.baseURI).href,
        country: country.name,
      });
      return () => {
        worker.terminate();
        ref.current = undefined;
      };
    } catch {
      update('error');
    }
  }, [country]);
  useEffect(() => {
    if (!country || status !== 'ready' || !query.trim()) return;
    const timer = setTimeout(() => ref.current?.postMessage({ query }), 90);
    return () => clearTimeout(timer);
  }, [country, status, query]);
  const term = region.trim().toLowerCase();
  const options = countries
    .filter((c) => c.name.toLowerCase().includes(term) || c.code.toLowerCase() === term)
    .sort((a, b) => Number(b.code.toLowerCase() === term) - Number(a.code.toLowerCase() === term));
  const close = () => {
    select(undefined);
    toggle(false);
    filter('');
  };
  return (
    <div className="place-packs">
      <button
        type="button"
        className="text-btn"
        aria-expanded={open}
        onClick={() => (open ? close() : toggle(true))}
      >
        {open ? 'Close country search' : 'More places by country'}
      </button>
      {open &&
        (!country ? (
          <>
            <p>Load one country file from this site. Names you type stay in your browser.</p>
            <input
              type="search"
              aria-label="Filter countries"
              placeholder="Country or two-letter code"
              value={region}
              onChange={(e) => filter(e.target.value)}
            />
            <div className="suggestions">
              {options.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    type(initial.split(',')[0]);
                    update('loading');
                    select(c);
                  }}
                >
                  {c.name}
                  <small>
                    {c.count.toLocaleString('en')} places ·{' '}
                    {c.bytes > 1000000
                      ? (c.bytes / 1000000).toFixed(1) + ' MB'
                      : Math.ceil(c.bytes / 1000) + ' KB'}
                  </small>
                </button>
              ))}
              {!options.length && <p>No matching country.</p>}
            </div>
          </>
        ) : (
          <>
            <button type="button" className="text-btn" onClick={() => select(undefined)}>
              {country.name} · Change country
            </button>
            <input
              type="search"
              aria-label="Find a town or site"
              maxLength={150}
              placeholder="Town or site, then region"
              value={query}
              onChange={(e) => type(e.target.value)}
            />
            {status === 'loading' ? (
              <p role="status">Opening {country.name}…</p>
            ) : status === 'error' ? (
              <p role="alert">Could not open this file. Check your connection or use the main city search.</p>
            ) : !query.trim() ? (
              <p>Type a place name to search.</p>
            ) : (
              result?.query === query && (
                <div className="suggestions">
                  {result.matches.map(({ place: p, category }) => (
                    <button
                      type="button"
                      key={[p.name, p.lat, p.lon, category].join('/')}
                      onClick={() => {
                        close();
                        choose(p);
                      }}
                    >
                      {p.name}
                      <small>
                        {category} · {p.zone} · {p.lat}°, {p.lon}°
                      </small>
                    </button>
                  ))}
                  {!result.matches.length && <p>No match. Try the first letters of a town.</p>}
                </div>
              )
            )}
          </>
        ))}
    </div>
  );
}
