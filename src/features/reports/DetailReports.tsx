import { useState } from 'react';
import { useViewOption } from '../../app/chartReload';
import { conditions } from '../../astrology/analysis';
import { badhaka } from '../../astrology/bhaga';
import { signs } from '../../astrology/chart';
import { arudhas, karakas } from '../../astrology/indicators';
import { lords, mansion, planets, position, type Sky } from '../../astrology/sky';
import { chartFor } from '../../astrology/varga';
import { themes } from '../reading/PersonalProfile';
import { specialGuide, sahamGuide } from './pointGuide';

type Group = ReturnType<typeof specialGuide>[number];
function PointGroups({ groups, label }: { groups: Group[]; label: string }) {
  const [query, search] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = (row: Group['rows'][number]) => {
    const text = (Object.values(row).join(' ') + ' H' + row.house + ' D9 ' + row.navamsha).toLowerCase();
    return terms.every((word) => (/^h\d+$/.test(word) ? 'h' + row.house === word : text.includes(word)));
  };
  const count = groups.flatMap((g) => g.rows).filter(matches).length;
  return (
    <>
      <p>
        H counts whole signs from the birth Lagna. The nearest planet or node is measured along the shorter
        arc. Distance alone does not establish a conjunction.
      </p>
      <div className="no-print report-search">
        <label>
          Find {label}
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Name, Nakshatra, sign or H1–H12"
          />
        </label>
        <span role="status">{count ? count + ' shown' : 'No matches'} · PDF includes all rows</span>
        {query && (
          <button type="button" className="text-btn" onClick={() => search('')}>
            Clear search
          </button>
        )}
      </div>
      {groups.map(
        (group) =>
          group.rows.length > 0 && (
            <div key={group.title} className={group.rows.some(matches) ? undefined : 'print-only-row'}>
              <h4>
                {group.title} · {group.rows.length}
              </h4>
              <div className="report-cards">
                {group.rows.map((row) => (
                  <div key={row.name} className={'report-card' + (matches(row) ? '' : ' print-only-row')}>
                    <h5>
                      {row.name} · H{row.house}
                    </h5>
                    <strong>{row.longitude}</strong> · ruled by {row.lord}
                    <div>{row.star}</div>
                    <div>
                      D9 {row.navamsha} · Nearest {row.nearest}
                    </div>
                    <p>{row.note}</p>
                  </div>
                ))}
              </div>
            </div>
          ),
      )}
    </>
  );
}

export function SpecialReport({ data }: { data: Sky }) {
  const groups = specialGuide(data);
  const b = badhaka(data);
  return (
    <>
      <h3>Special points · {groups.flatMap((g) => g.rows).length}</h3>
      <p>
        These traditional points use sunrise, reflected Vyatipata and Gulika for Deha. Timed points divide
        daylight and night into eight portions each. Names such as Mrityu do not predict events.
      </p>
      {groups.some((g) => !g.rows.length) && (
        <p className="notice">
          Solar times unavailable. Timed Lagnas, timed Upagrahas and Prashna Sphutas are omitted.
        </p>
      )}
      <p>
        <strong>Badhaka</strong> · H{b.target} in {signs[b.sign]}. Its ruler {planets[b.lord]} occupies H
        {b.occupied}.
      </p>
      <PointGroups groups={groups} label="special points" />
    </>
  );
}

export function SahamReport({ data }: { data: Sky }) {
  const guide = sahamGuide(data);
  if (!guide)
    return (
      <>
        <h3>Tajaka Sahams</h3>
        <p>Solar times unavailable. Day and night formulas cannot be selected.</p>
      </>
    );
  return (
    <>
      <h3>Tajaka Sahams · {guide.day ? 'Day' : 'Night'}</h3>
      <p>
        Fortuna · {guide.fortuna}. The formula on each card includes a 30° correction when the third point
        falls outside the forward arc from the second to the first. H in a formula means the Lagna degree
        moved to that house.
      </p>
      <PointGroups groups={[{ title: 'Sahams', rows: guide.rows }]} label="Sahams" />
    </>
  );
}

export function HouseReport({ data }: { data: Sky }) {
  const d1 = chartFor(data, 'D1'),
    d9 = chartFor(data, 'D9');
  const aspects = conditions(data);
  const padas = arudhas(data);
  return (
    <>
      <h3>Twelve houses</h3>
      <p>
        Read from the original D1 Lagna by whole sign. Follow each ruler to see how the house themes connect.
        The Arudha projects the house through its standard ruler.
      </p>
      <div className="report-cards">
        {themes.map((theme, i) => {
          const n = i + 1;
          const sign = (d1.ascendant + i) % 12;
          const ruler = lords[sign];
          const planet = d1.bodies[ruler];
          const pada = padas[i];
          const occupied = d1.bodies.filter((b) => b.house === n).map((b) => b.name);
          const aspecting = aspects.filter((p) => p.aspects.includes(n)).map((p) => p.name);
          return (
            <div className="report-card" key={theme}>
              <h4>
                H{n} · {theme}
              </h4>
              <strong>{signs[sign]}</strong> · {planet.name} rules from {planet.sign} in H{planet.house}.
              <div>Occupants · {occupied.join(', ') || 'None'}</div>
              <div>Full aspects · {aspecting.join(', ') || 'None'}</div>
              <div>
                {pada.code} · {signs[pada.index]} in H{pada.house} · D9 {planet.name} in{' '}
                {d9.bodies[ruler].sign}
              </div>
              <p>
                {n === planet.house
                  ? 'The ruler stays in its own house.'
                  : 'Read alongside ' + themes[planet.house - 1].toLowerCase() + ' in H' + planet.house + '.'}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function OverviewReport({ data }: { data: Sky }) {
  const [eight] = useViewOption('eightKarakas', false);
  const roles = karakas(data, eight);
  const d9 = chartFor(data, 'D9');
  return (
    <>
      <h3>Chart at a glance</h3>
      <div className="report-cards">
        {[data.asc, data.longitudes[1], data.longitudes[0]].map((angle, i) => {
          const star = mansion(angle);
          const name = ['Lagna', 'Moon', 'Sun'][i];
          return (
            <div className="report-card" key={name}>
              <h4>
                {name} · {position(angle)}
              </h4>
              {star.name} · Pada {star.pada} · {star.lord}
              <div>D9 · {i === 0 ? signs[d9.ascendant] : d9.bodies[i === 1 ? 1 : 0].sign}</div>
            </div>
          );
        })}
      </div>
      <h4>Chara Karakas · {roles.length} bodies</h4>
      <p>{roles.map((r) => r.meaning + ' · ' + r.planet + (r.tied ? ' (tied)' : '')).join('  /  ')}</p>
    </>
  );
}
