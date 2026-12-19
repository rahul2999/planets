import { useState } from 'react';
import { day, planets, position, sky, type Sky } from '../../astrology/sky';
import { children, current, dasha, type Period } from '../../astrology/timing';
import { dateISO } from '../../astrology/calendar';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { calendarFile, saveFile } from '../../exports/reports';
import { taraBala } from '../../astrology/indicators';
import { signs } from '../../astrology/chart';

function Periods({ list, level, selected, zone }: {
  list: Period[]; level: number; selected: number; zone: string;
}) {
  const [opened, setOpen] = useState<Period['index']>();
  const [first, setFirst] = useState<number>();
  const format = (t: number) => new Date(t).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: zone,
    ...(level >= 2 ? {hour:'2-digit', minute:'2-digit'} : {}),
  });
  const name = ['Mahadasha','Antardasha','Pratyantardasha','Sookshma','Prana'][level];
  const precise = (t:number) => new Date(t).toLocaleString('en-GB', {timeZone:zone});
  return <div className="periods">
    <h3>{name}</h3>
    {list.map(p => {
      const open = p.index === opened && p.start === first;
      return <div key={p.start}>
        <button aria-expanded={open} aria-current={selected >= p.start && selected < p.end}
          onClick={() => {setOpen(open ? undefined : p.index); setFirst(p.start);}}>
          {planets[p.lord]}<small>{format(p.start)} – {format(p.end)}</small>{level < 4 && (open ? '−' : '+')}
        </button>
        {open && <div className="row period-date"><small>{precise(p.start)} – {precise(p.end)} · {zone}</small>
          <button className="text-btn" onClick={() => saveFile('planets-' + name + '.ics', calendarFile(p,name),'text/calendar')}>Export ICS</button>
        </div>}
        {open && (level < 4 ? <Periods level={level + 1} list={children(p)} selected={selected} zone={zone}/> :
          <p>{((p.end - p.start) / 3600000).toFixed(2)} hours</p>)}
      </div>;
    })}
  </div>;
}

export function Timing({ data }: { data: Sky }) {
  const zone = data.site.zone;
  const now = Date.now();
  const list = dasha(data.at, data.longitudes[1]);
  const [date, setDate] = useState('');
  const ms = date ? resolveWall(date, '12:00', zone)[0] : now;
  const target = current(ms, list);
  const sub = target && current(ms, children(target));
  const live = Number.isFinite(ms) ? sky(ms, data.site, data.settings) : null;
  const [origin, setOrigin] = useState(-1);
  const reference = origin < 0 ? data.asc : data.longitudes[origin];
  const saturn = live && (Math.floor(live.longitudes[6] / 30) - Math.floor(data.longitudes[1] / 30) + 12) % 12;
  const tara = live && taraBala(data.longitudes[1],live.longitudes[1]);
  const phase = saturn === 11 ? 'Rising' : saturn === 0 ? 'Peak' : saturn === 1 ? 'Setting' : 'Outside Sade Sati';
  return <section className="panel report">
    <div className="row"><h2>Dashas &amp; transits</h2><button className="text-btn" onClick={() => setDate('')}>Today</button></div>
    <input type="date" aria-label="Explore date" min="1900-01-01" max="2100-12-31"
      value={date || dateISO(localDate(new Date(now), zone))}
      onChange={e => { if (e.target.validity.valid) setDate(e.target.value); }}/>
    <h3>{target && sub ? planets[target.lord] + ' / ' + planets[sub.lord] : 'Outside the displayed cycle'}</h3>
    <p>Vimshottari balance at birth · {((list[0].end - data.at) / day / 365.25).toFixed(2)} years of {planets[list[0].lord]}.</p>
    {!live && <p role="alert">This date has no local noon in {zone}.</p>}
    {live && <details open><summary>Transits · {date ? 'Local noon' : 'Now'}</summary>
      <p>{saturn !== null && [0, 1, 11].includes(saturn) ? 'Sade Sati · ' : ''}{phase}</p>
      {tara && <p>Tara Bala · <strong>{tara.name}</strong> · Star {tara.count} from the birth Moon</p>}
      <label>Count houses from<select value={origin} onChange={e => setOrigin(Number(e.target.value))}>
        <option value="-1">Lagna</option>
        {planets.map((p,i) => <option key={p} value={i}>{p}</option>)}
      </select></label>
      <dl>{live.longitudes.map((v,i) => <div key={i}><dt>{planets[i]} {live.speed[i]<0 && '℞'}</dt>
        <dd>{position(v)} · H{(Math.floor(v / 30) - Math.floor(reference / 30) + 12) % 12 + 1}</dd></div>)}</dl>
      <p>Houses counted from natal {signs[Math.floor(reference / 30)]} {origin < 0 ? 'Lagna' : planets[origin]}.</p>
    </details>}
    <Periods list={list} selected={ms} level={0} zone={zone}/>
    <p>Open a period for its subdivisions. Dates use {zone} and 365.25 days per year. Full periods at the edges extend beyond the 120-year window.</p>
  </section>;
}
