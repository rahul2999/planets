import { useState } from 'react';
import { Modal } from '../../components/Modal';
import { Grid } from '../reports/ReportSections';
import { latta, starAspects } from '../../astrology/points';
import { chartBodies } from '../../astrology/chart';
import { cycle, planets, stars as namesOfStars } from '../../astrology/sky';
import { useNames } from './names';
import type { chartNakshatras } from '../../astrology/varga';
import type { Division } from '../../astrology/divisions';

type Stars = ReturnType<typeof chartNakshatras>;

export function StarPair({ stars, division }: { stars: Stars; division: Division }) {
  const names = useNames();
  const [open, show] = useState(false);
  const grahas = stars.bodies.slice(0, planets.length);
  const points = [
    [division === 'Sun' ? 'Surya Lagna' : 'Lagna', stars.lagna],
    ['Moon', stars.bodies[1]],
  ] as const;
  return (
    <>
      <button
        className="star-pair"
        type="button"
        title={'Open ' + division + ' Nakshatras'}
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        <span className="sr-only">{division} · </span>
        {points.slice(division === 'Moon' ? 1 : 0).map(([label, star]) => (
          <span key={label}>
            <small>{label} Nakshatra</small>
            <strong>{star.name}</strong>
            <small>
              Pada {star.pada} · {names.planet(star.lord)}
            </small>
          </span>
        ))}
        <span aria-hidden="true" className="star-more">
          ›
        </span>
      </button>
      {open && (
        <Modal title={division + ' Nakshatras'} close={() => show(false)}>
          <p>
            Each Nakshatra has four quarters, called Padas. Numbers beside planets show the Pada. Aspects and
            Latta show which planets reach each star in the 27-star system.
          </p>
          <Grid
            title="Nakshatra map"
            headers={['Nakshatra', 'Occupants', 'Lord', 'Aspected by', 'Latta from']}
            rows={namesOfStars.map((name, index) => {
              const planet = (i: number) => names.planet(chartBodies[i].name);
              const occupants = stars.bodies.flatMap((star, i) =>
                star.index === index ? [planet(i) + ' ' + star.pada] : [],
              );
              if (stars.lagna.index === index) occupants.unshift('Asc ' + stars.lagna.pada);
              return [
                name,
                occupants.join(', ') || '—',
                planet(cycle[index % 9]),
                grahas
                  .flatMap((s, i) => (starAspects(s.index, i).includes(name) ? [planet(i)] : []))
                  .join(', ') || '—',
                grahas.flatMap((s, i) => (latta(s.index, i) === name ? [planet(i)] : [])).join(', ') || '—',
              ];
            })}
          />
        </Modal>
      )}
    </>
  );
}
