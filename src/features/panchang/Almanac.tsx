import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { calendar, dateISO, nextChange, panchang } from '../../astrology/calendar';
import { localDate, type Place } from '../../locations/places';
import { day, defaults, type Settings } from '../../astrology/sky';
import { resolveWall } from '../../locations/time';

export function Almanac({ at, site, settings = defaults, birth = false }: {
  at: number; site: Place; settings?: Settings; birth?: boolean;
}) {
  const [selected, setSelected] = useState('');
  const today = dateISO(localDate(new Date(at), site.zone));
  const date = selected || today;
  const ms = selected ? resolveWall(selected, '12:00', site.zone)[0] : at;
  const result = useMemo(() => {
    if (!Number.isFinite(ms)) return null;
    const p = panchang(ms, settings);
    const keys = Object.keys(p) as (keyof typeof p)[];
    return { ...calendar(ms, site, settings), rows: keys.map(k => ({
      key: k, value: p[k], end: nextChange(ms, k, settings),
    })) };
  }, [ms, site, settings]);
  const time = (n: number) => new Date(n).toLocaleTimeString('en-GB', { timeZone: site.zone, hour: '2-digit', minute: '2-digit' });
  function pick(iso: string) {
    if (iso >= '1900-01-01' && iso <= '2100-12-31') setSelected(iso);
  }
  return <div className="report">
    <div className="row">
      <h2>{birth && !selected ? 'Birth Panchang' : 'Daily Panchang'}</h2>
      <button className="text-btn" onClick={() => setSelected('')}>{birth ? 'At birth' : 'Now'}</button>
    </div>
    <div className="calendar-date">
      <button aria-label="Previous day" onClick={() => pick(dateISO(Date.parse(date) - day))}><ChevronLeft/></button>
      <input type="date" aria-label="Panchang date" min="1900-01-01" max="2100-12-31" value={date} onChange={e => pick(e.target.value)}/>
      <button aria-label="Next day" onClick={() => pick(dateISO(Date.parse(date) + day))}><ChevronRight/></button>
    </div>
    {result ? <>
      <p>{site.name} · {time(ms)} · {settings.zodiac}</p>
      <dl>
        <div><dt>Vara</dt><dd>{result.vara}</dd></div>
        {result.rows.map(({key, value, end}) => <div key={key}><dt>{key}</dt>
          <dd>{value}<small>Until {new Date(end).toLocaleDateString('en-GB', {day:'numeric',month:'short',timeZone:site.zone})} · {time(end)}</small></dd></div>)}
        <div><dt>Amanta month</dt><dd>{result.month}</dd></div>
        <div><dt>Sun / Moon</dt><dd>{result.sun} / {result.moon}</dd></div>
        <div><dt>Moon lit</dt><dd>≈ {result.illumination}%</dd></div>
        {Object.entries(result.times).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value ? time(value) : 'None today'}</dd></div>)}
        {result.periods.map(([name, from, to]) => <div key={name}><dt>{name}</dt><dd>{time(from)} – {time(to)}</dd></div>)}
      </dl>
      {!!result.horas.length && <details><summary>Planetary hours · Hora</summary>
        <dl>{result.horas.map(([name, from, to]) => <div key={from}><dt>{name}</dt>
          <dd>{time(from)} – {time(to)}{localDate(new Date(to),site.zone) > Date.parse(date) && ' (+1)'}</dd></div>)}</dl>
        <p>Day and night each have twelve parts. (+1) marks the next local date.</p>
      </details>}
      <p>Estimated times in {site.zone}. The weekday begins at sunrise, or follows the civil date when sunrise is unavailable. Amanta months start at new moon. Selected calendar dates show the elements at local noon.</p>
    </> : <p>This civil date is unavailable in the selected time zone.</p>}
  </div>;
}
