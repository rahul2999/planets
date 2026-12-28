import { StarBoundaries } from './StarBoundaries';
import { useMemo, useState } from 'react';
import { dateISO } from '../../astrology/calendar';
import { type Division, vargas } from '../../astrology/divisions';
import { grahaTaras, starContext, starGuide } from '../../astrology/starStudy';
import { mansion, planets, sky, type Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import { DateStepper } from '../../components/DateStepper';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { Grid } from '../reports/ReportSections';

export function GrahaTaras({ origins, moon }: { origins: number[]; moon: number }) {
  const target = mansion(moon);
  return (
    <>
      <p>
        Daily Moon · {target.name}, Pada {target.pada}. Count the starting star as one, repeating groups after
        nine. Only the natal Moon sets the personal Muhurta filter.
      </p>
      <Grid
        title="Tara Bala by graha"
        headers={['From', 'Birth star', 'Count', 'Group']}
        rows={grahaTaras(origins, moon).map((r) => [
          r.planet,
          r.star,
          String(r.count),
          r.index + 1 + ' · ' + r.name,
        ])}
      />
    </>
  );
}

function Directory({ initial }: { initial: number }) {
  const [index, set] = useState(initial);
  const [query, search] = useState('');
  const [lord, filter] = useState('All');
  const [group, select] = useState('Any');
  const term = query.trim().toLowerCase();
  const list = starGuide.filter(
    (s) =>
      (lord === 'All' || s.lord === lord) &&
      (group === 'Any' || s.gana === group) &&
      [s.name, s.deity, s.nadi, s.yoni, ...s.padas.flatMap((p) => [p.syllable, p.navamsha])].some((t) =>
        t.toLowerCase().includes(term),
      ),
  );
  const chosen = list.find((s) => s.index === index) ?? list[0];
  return (
    <section className="panel report">
      <h2>Stars and Padas</h2>
      <label>
        Star, deity, Yoni, Nadi, syllable or D9 sign
        <input type="search" value={query} onChange={(e) => search(e.target.value)} />
      </label>
      <ButtonRow caption label="Star ruler" items={['All', ...planets]} value={lord} set={filter} />
      <ButtonRow
        caption
        label="Gana"
        items={['Any', 'Deva', 'Manushya', 'Rakshasa']}
        value={group}
        set={select}
      />
      {chosen ? (
        <>
          <ButtonRow
            label="Matching stars"
            items={list.map((s) => s.name)}
            value={chosen.name}
            set={(v) => set(starGuide.findIndex((s) => s.name === v))}
          />
          <p>
            <strong>
              {chosen.index + 1} · {chosen.name}
            </strong>{' '}
            · {chosen.lord} · {chosen.deity}
          </p>
          <p>
            Gana {chosen.gana} · Yoni {chosen.yoni} · Nadi {chosen.nadi}
          </p>
          <Grid
            title={chosen.name + ' Padas'}
            headers={['Pada', 'From 0° Aries', 'Syllable', 'D9 sign']}
            rows={chosen.padas.map((p, i) => {
              const mins = (chosen.index * 4 + i) * 200;
              const angle = (m: number) => Math.floor(m / 60) + '°' + String(m % 60).padStart(2, '0') + '′';
              return [String(i + 1), angle(mins) + ' – ' + angle(mins + 200), p.syllable, p.navamsha];
            })}
          />
        </>
      ) : (
        <p>No matching stars.</p>
      )}
    </section>
  );
}

export function Nakshatras({ data }: { data: Sky }) {
  const [planet, choose] = useState('Moon');
  const [division, select] = useState<Division>('D9');
  const [date, pick] = useState(() => dateISO(localDate(new Date(), data.site.zone)));
  const at = resolveWall(date, '12:00', data.site.zone)[0];
  const live = useMemo(() => (at === undefined ? undefined : sky(at, data.site, data.settings)), [at, data]);
  const index = planets.indexOf(planet);
  const view = live && starContext(data, live, index, division);
  const [focus, setFocus] = useState('D1');
  const origin = view?.placements.find((p) => p.label === focus)?.star ?? mansion(data.longitudes[index]);
  return (
    <>
      <section className="panel report">
        <h2>Nakshatra explorer</h2>
        <ButtonRow label="Study planet" items={planets} value={planet} set={choose} />
        <ButtonRow
          label="Study division"
          items={vargas.filter((v) => v !== 'D1')}
          value={division}
          set={(v) => {
            select(v);
            setFocus(v);
          }}
        />
        <StarBoundaries data={data} index={index} />
        <DateStepper date={date} pick={pick} label="Star study date" />
        {live && view ? (
          <>
            <p>
              Local noon · {data.site.zone} · Vimshottari from the birth Moon ·{' '}
              {view.periods.join(' / ') || 'Outside the timeline'}
            </p>
            <Grid
              title={planet + ' across charts'}
              headers={['Chart', 'Star · Pada', 'Ruler', 'Active lord', 'Transits here']}
              rows={view.placements.map((r) => [
                r.label,
                r.star.name + ' · ' + r.star.pada,
                r.star.lord,
                r.hits.join(', ') || '—',
                r.contacts.join(', ') || '—',
              ])}
            />
            <p>
              Major and Sub indicate a star ruled by an active period lord. Transits here lists planets in the
              same star at noon.
            </p>
            <Grid
              title={planet + ' · Latta and aspects'}
              headers={['Chart', 'Latta', 'Aspects']}
              rows={view.placements.map((r) => [r.label, r.latta, r.aspects.join(', ') || '—'])}
            />
            <details>
              <summary>Tara Bala from each planet</summary>
              <GrahaTaras origins={data.longitudes} moon={live.longitudes[1]} />
            </details>
          </>
        ) : (
          <p>No local noon on this date.</p>
        )}
      </section>
      <section className="panel">
        <ButtonRow
          caption
          label="Browse star from"
          items={['D1', division, 'Transit']}
          value={focus === 'D1' || focus === 'Transit' ? focus : division}
          set={setFocus}
        />
      </section>
      <Directory key={planet + origin.index + focus} initial={origin.index} />
    </>
  );
}
