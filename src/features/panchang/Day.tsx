import { useSession, type StorageAccess } from '../../app/session';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { ChevronDown, LocateFixed, MapPin, Sunrise, Sunset } from 'lucide-react';
import { skySnapshot, type Birth } from '../birth/birth';
import { localDate, findPlaces, places, type Place } from '../../locations/places';
import { validPlace } from '../../locations/time';
import { Almanac } from './Almanac';
import { defaults } from '../../astrology/sky';
import { activeHours, calendar, nextChange, panchang } from '../../astrology/calendar';
import { useAtlas } from '../../locations/useAtlas';
import { Modal } from '../../components/Modal';

function Horizon() {
  return (
    <svg className="horizon" aria-hidden="true" viewBox="0 0 480 205" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <radialGradient id="dawn" cx=".77" cy=".66" r=".64">
          <stop stopColor="#b87848" />
          <stop offset=".4" stopColor="#38516a" />
          <stop offset="1" stopColor="#142d43" />
        </radialGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff0c9" />
          <stop offset="1" stopColor="#efa858" />
        </linearGradient>
      </defs>
      <path d="M0 0H480V205H0Z" fill="url(#dawn)" />
      {Array.from({ length: 70 }, (_, i) => i).map((i) => (
        <circle
          key={(i * 157) % 480}
          cx={(i * 157) % 480}
          cy={(i * i * 31) % 158}
          r={i % 5 ? 0.6 : 1}
          fill="#fff5da"
          opacity=".62"
        />
      ))}
      <g transform="translate(375 118)" stroke="#e3bb75" strokeWidth=".7" fill="none">
        {[39, 44, 69, 90, 112].map((r) => (
          <circle key={r} r={r} opacity=".7" />
        ))}
        {Array.from({ length: 96 }, (_, i) => i).map((i) => (
          <path key={i * 3.75} transform={`rotate(${i * 3.75})`} d={`M0 -48V-${i % 4 ? 54 : 63}`} />
        ))}
        <path d="M0 -118V90M-150 0H110" opacity=".6" />
        <circle r="35" stroke="none" fill="url(#sun)" />
        <circle cx="69" r="3" fill="#e3bb75" />
        <circle cx="-90" r="3" fill="#e3bb75" />
      </g>
      {[
        [252, 55],
        [318, 29],
        [439, 81],
        [290, 95],
        [375, 28],
        [193, 25],
      ].map(([x, y]) => (
        <path
          key={x}
          fill="#f6da9c"
          transform={`translate(${x} ${y})`}
          d="M0 -7Q0 0 5 0Q0 0 0 7Q0 0 -5 0Q0 0 0 -7"
        />
      ))}
      <path fill="#526074" d="M0 161L132 155L202 125L233 142L276 110L348 150L420 139L480 126V205H0Z" />
      <path fill="#30455b" d="M0 144L85 125L180 158L231 145L267 151L301 130L342 146L377 154L480 105V205H0Z" />
      <path fill="#132d43" d="M0 148Q73 128 139 159T290 162Q324 153 360 168L424 151L480 122V205H0Z" />
      <g fill="none" stroke="#c99556" strokeWidth=".7">
        {Array.from({ length: 12 }, (_, i) => i).map((i) => (
          <path
            key={i * 4}
            opacity={0.68 - i * 0.04}
            transform={`translate(0 ${i * 4})`}
            d={`M0 155Q75 ${116 + i * 7} 158 164T320 174Q400 ${181 - i * 4} 480 132`}
          />
        ))}
      </g>
    </svg>
  );
}

const automatic = 'planets.day.automatic';
const preference = 'planets.day.city';
const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
function initialPlace(storage: StorageAccess) {
  try {
    const manual = places.find((p) => p.name === storage.getItem(preference));
    if (manual) return manual;
  } catch {
    /* Storage is optional. */
  }
  return places.find((p) => p.zone === deviceZone) ?? places[0];
}

export function Day({ preview }: { preview: (data: Birth) => void }) {
  const { storage } = useSession();
  const [auto, setAuto] = useState(() => {
    try {
      return storage.getItem(automatic) !== 'off';
    } catch {
      return false;
    }
  });
  const [place, setPlace] = useState(() => initialPlace(storage));
  const [now, setNow] = useState(() => new Date());
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const request = useRef(0);
  function choose(city: Place, remember: boolean) {
    request.current++;
    if (!validPlace(city)) {
      setStatus('This location or time zone is unavailable in this browser. Choose another city.');
      return;
    }
    setPlace(city);
    setStatus('');
    setOpen(false);
    try {
      if (remember) storage.setItem(preference, city.name);
      else storage.removeItem(preference);
    } catch {
      /* Keep the choice in memory. */
    }
  }
  function locate() {
    const id = ++request.current;
    const fail = () => {
      if (request.current === id) setStatus('Location unavailable. Choose a city below.');
    };
    if (!navigator.geolocation) return fail();
    setStatus('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request.current === id)
          choose(
            {
              name: 'Current location',
              zone: deviceZone,
              lat: coords.latitude,
              lon: coords.longitude,
            },
            false,
          );
      },
      fail,
      { timeout: 8000, maximumAge: 300000 },
    );
  }
  const locateOnLoad = useEffectEvent(locate);
  useEffect(() => {
    const initial = request.current;
    const timer = setInterval(() => setNow(new Date()), 30000);
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then((permission) => {
        if (
          storage.getItem(automatic) !== 'off' &&
          initial === request.current &&
          permission.state === 'granted' &&
          !storage.getItem(preference)
        )
          locateOnLoad();
      })
      .catch(() => {});
    return () => {
      request.current++;
      clearInterval(timer);
    };
  }, [storage]);
  const [full, setFull] = useState(false);
  const { times, limbs, hours, vara, periods, until } = useMemo(() => {
    const data = calendar(+now, place, defaults);
    return {
      ...data,
      limbs: panchang(+now),
      hours: activeHours(+now, place, defaults, data),
      until: nextChange(+now, 'Tithi'),
    };
  }, [now, place]);
  const day = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: place.zone,
  });
  const time = (at?: number) =>
    (at ? new Date(at) : null)?.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: place.zone,
    }) ?? '—';
  const rahu = periods[0];
  const [restoreCity] = useState(() => {
    try {
      return !!storage.getItem(preference);
    } catch {
      return false;
    }
  });
  const atlas = useAtlas(open || restoreCity);
  useEffect(() => {
    try {
      const name = storage.getItem(preference);
      if (atlas && name) {
        const city = atlas.byName(name);
        if (city && validPlace(city)) setPlace(city);
      }
    } catch {
      /* City stays in memory. */
    }
  }, [atlas, storage]);
  const matches = (atlas?.search ?? findPlaces)(query);
  return (
    <section className="day panel" aria-label="Today's Panchang">
      <div className="skyline">
        <Horizon />
        <div className="day-text">
          <small>{day}</small>
          <h2>Today’s Panchang</h2>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(true);
            }}
            title={place.name}
          >
            <span className="sr-only">Change city, </span>
            <MapPin />
            {place.name.split(',')[0]} · {place.zone.replaceAll('_', ' ')}
            <ChevronDown />
          </button>
        </div>
      </div>
      <div className="sun-times">
        <div>
          <Sunrise />
          <div>
            Sunrise<strong>{time(times.Sunrise)}</strong>
          </div>
        </div>
        <div>
          <Sunset />
          <div>
            Sunset<strong>{time(times.Sunset)}</strong>
          </div>
        </div>
      </div>
      <div className="daily-limbs">
        <span>
          <small>
            Tithi · ends {time(until)}
            {localDate(new Date(until), place.zone) > localDate(now, place.zone) && ' (+1)'}
          </small>
          {limbs.Tithi}
        </span>
        <span>
          <small>Nakshatra</small>
          {limbs.Nakshatra}
        </span>
        <span>
          <small>Vara</small>
          {vara}
        </span>
        <span>
          <small>Yoga</small>
          {limbs.Yoga}
        </span>
        <span>
          <small>Karana</small>
          {limbs.Karana}
        </span>
        <span>
          <small>Hora · now</small>
          {hours.hora?.[0] ?? '—'}
        </span>
        <span>
          <small>Rahu Kalam</small>
          {rahu ? time(rahu[1]) + ' – ' + time(rahu[2]) : '—'}
        </span>
        <span>
          <small>Choghadiya · now</small>
          {hours.slot?.[0] ?? '—'}
        </span>
      </div>
      <div className="day-actions">
        <button type="button" className="text-btn" onClick={() => setFull(true)}>
          View Panchang
        </button>
        <button type="button" className="text-btn" onClick={() => preview(skySnapshot(place))}>
          Chart for now
        </button>
      </div>
      {full && (
        <Modal title="Panchang" close={() => setFull(false)}>
          <Almanac at={+now} site={place} />
        </Modal>
      )}
      {open && (
        <Modal
          title="Panchang location"
          close={() => {
            request.current++;
            setOpen(false);
            setStatus('');
          }}
        >
          <p>
            Use your position for today’s solar times in your device time zone, or choose a city. Your
            birthplace stays separate.
          </p>
          <button type="button" className="text-btn" onClick={locate}>
            <LocateFixed />
            Use current location
          </button>
          <label className="check">
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => {
                const next = e.target.checked;
                request.current++;
                setAuto(next);
                try {
                  storage.setItem(automatic, next ? 'on' : 'off');
                } catch {
                  setStatus('Location choice could not be saved.');
                }
              }}
            />
            Use a permitted location automatically when no city is saved
          </label>
          {status && <p role="status">{status}</p>}
          <input
            type="search"
            placeholder="Search cities"
            aria-label="Search cities"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="choices">
            {matches.map((p) => (
              <button type="button" key={[p.name, p.lat, p.lon].join('/')} onClick={() => choose(p, true)}>
                {p.name}
                <small>{p.zone}</small>
              </button>
            ))}
            {!matches.length && <p>No matches. Try another city or your current location.</p>}
          </div>
        </Modal>
      )}
    </section>
  );
}
