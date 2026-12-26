import type { TransitBase } from '../../app/chartReload';
import { useState } from 'react';
import { sky, planets, nakshatraLabel, position } from '../../astrology/sky';
import type { SkyLocation } from '../../locations/useSkyLocation';
import { QuickTransit, TransitControls, useTransitClock } from './QuickTransit';

export function SkyTransit({ location }: { location: SkyLocation }) {
  const houses = useState<TransitBase>('Transit Lagna');
  const clock = useTransitClock(location.place.zone, useState<number | null>(null));
  const live = Number.isFinite(clock.ms) ? sky(clock.ms, location.place) : null;
  return (
    <>
      <button type="button" className="text-btn" onClick={location.chooseCity}>
        {location.place.name} · Change city
      </button>
      <TransitControls clock={clock} />
      {live && (
        <>
          <QuickTransit live={live} houses={houses} />
          <h3>Planet positions · Lahiri</h3>
          {planets.map((name, i) => (
            <div className="row sky-position" key={name}>
              <strong>
                {name}
                {live.speed[i] < 0 ? ' ℞' : ''}
              </strong>
              <span>
                {position(live.longitudes[i])}
                <small>{nakshatraLabel(live.longitudes[i])}</small>
              </span>
            </div>
          ))}
        </>
      )}
    </>
  );
}
