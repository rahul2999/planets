import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { useSession } from '../app/session';
import { Modal } from '../components/Modal';
import { places, findPlaces, type Place } from './places';
import { validPlace } from './time';
import { useAtlas } from './useAtlas';

const automatic = 'planets.day.automatic';
const preference = 'planets.day.city';
const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const london = findPlaces('London')[0];

// The observing site is independent of the birth form. Only city names persist.
export function useSkyLocation() {
  const { storage } = useSession();
  const [auto, setAuto] = useState(() => {
    try {
      return storage.getItem(automatic) !== 'off';
    } catch {
      return false;
    }
  });
  const [saved] = useState(() => {
    try {
      return storage.getItem(preference);
    } catch {
      return null;
    }
  });
  const [place, setPlace] = useState<Place>(() => places.find((p) => p.name === saved) ?? london);
  const [restoring, restore] = useState(!!saved && place.name !== saved);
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
    restore(false);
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
    if (saved && !places.some((p) => p.name === saved)) {
      void import('./atlas')
        .then((atlas) => {
          if (initial !== request.current) return;
          const city = atlas.byName(saved);
          if (city && validPlace(city)) setPlace(city);
          else setStatus('Saved city unavailable. Choose a city.');
        })
        .catch(() => {
          if (initial === request.current) setStatus('Saved city unavailable. Choose a city.');
        })
        .finally(() => restore(false));
    }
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
    };
  }, [storage, saved]);

  const atlas = useAtlas(open);
  const matches = (atlas?.search ?? findPlaces)(query);
  const dialog = open && (
    <Modal
      title="Sky location"
      close={() => {
        request.current++;
        setOpen(false);
        setStatus('');
      }}
    >
      <p>
        Choose a city for the sky snapshot and Panchang, or use your current position and device time zone.
        Your birthplace stays separate.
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
  );
  return {
    place,
    restoring,
    dialog,
    chooseCity: () => {
      setQuery('');
      setOpen(true);
    },
  };
}
export type SkyLocation = ReturnType<typeof useSkyLocation>;
