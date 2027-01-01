import { useChartDisplay } from '../charts/names';
import { chartBodies } from '../../astrology/chart';
import type { TransitBase } from '../../app/chartReload';
import { useState } from 'react';
import { sky, displayPositions, nakshatraLabel, position } from '../../astrology/sky';
import type { SkyLocation } from '../../locations/useSkyLocation';
import { QuickTransit, TransitControls, useTransitClock } from './QuickTransit';

export function SkyTransit({ location }: { location: SkyLocation }) {
  const houses = useState<TransitBase>('Transit Lagna');
  const clock = useTransitClock(location.place.zone, useState<number | null>(null));
  const { outer } = useChartDisplay();
  const live = Number.isFinite(clock.ms) ? displayPositions(sky(clock.ms, location.place), outer) : null;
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
          {live.longitudes.map((v, i) => (
            <div className="row sky-position" key={chartBodies[i].name}>
              <strong>
                {chartBodies[i].name}
                {live.speed[i] < 0 ? ' ℞' : ''}
              </strong>
              <span>
                {position(v)}
                <small>{nakshatraLabel(v)}</small>
              </span>
            </div>
          ))}
        </>
      )}
    </>
  );
}
