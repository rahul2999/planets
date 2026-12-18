import { useMemo, useState } from 'react';
import { Printer, Settings2 } from 'lucide-react';
import { type Birth } from './birth';
import { type Place, findPlaces } from './places';
import { birthWindow, utcLabel } from './time';
import { useAtlas } from './useAtlas';
import { bases, defaults, degrees, horizon, lords, mansion, norm, planets, position, sky, type Settings, type Sky } from './sky';
import { signs } from './chart';
import { Almanac } from './Almanac';
import type { RecordEntry } from './library';
import { positionsCSV, saveFile } from './reports';
import { Compare } from './Compare';
import { Study } from './Study';
import { Timing } from './Timeline';
import { Workspace } from './Workspace';
import { chartFor } from './varga';

function Unknown({ birth, site, start, end }: {birth: Birth; site: Place; start: number; end: number}) {
  const samples = useMemo(() => Array.from({length: 25}, (_, i) => sky(start + (end - start) * i / 24, site)),
    [start, end, site]);
  const possibilities = (values: string[]) => [...new Set(values)].join(' → ');
  return <section className="panel report">
    <h2>{birth.precision === 'Unknown' ? 'Birth time unknown' : 'Possible placements'}</h2>
    <p>Sampled at 25 points across the interval. Brief changes can be missed. Enter a specific time for houses and divisional charts.</p>
    <dl>
      {birth.precision !== 'Unknown' && <div><dt>Lagna</dt><dd>{possibilities(samples.map(s => signs[Math.floor(s.asc / 30)]))}</dd></div>}
      <div><dt>Moon star</dt><dd>{possibilities(samples.map(s => mansion(s.longitudes[1]).name))}</dd></div>
      {planets.map((name, i) => <div key={name}><dt>{name}</dt>
        <dd>{possibilities(samples.map(s => signs[Math.floor(s.longitudes[i] / 30)]))}</dd></div>)}
    </dl>
  </section>;
}

export function Details({ data }: {data: Sky}) {
  const rashi = chartFor(data, 'D1');
  return <section className="panel report">
    <div className="row"><h2>Planetary positions</h2>
      <button className="text-btn" onClick={() => saveFile('planets.csv', positionsCSV(data), 'text/csv')}>Export CSV</button>
    </div>
    <p>Sidereal degrees and daily motion. Select a planet for its coordinates and rulers.</p>
    <dl><div><dt>Ascendant</dt><dd>{position(data.asc)}</dd></div></dl>
    {rashi.bodies.map((body, i) => {
      const star = mansion(data.longitudes[i]);
      return <details key={body.name}>
        <summary><span>{body.name}{body.retrograde ? ' ℞' : ''}</span>
          <span>{position(data.longitudes[i])} · H{body.house}</span></summary>
        <dl>
          <div><dt>Nakshatra</dt><dd>{star.name} · Pada {star.pada}</dd></div>
          <div><dt>Sign / star lords</dt><dd>{planets[lords[body.index]]} / {star.lord}</dd></div>
          <div><dt>Daily motion</dt><dd>{data.speed[i].toFixed(4)}°</dd></div>
          <div><dt>Longitude</dt><dd>{data.longitudes[i].toFixed(5)}°</dd></div>
          <div><dt>Tropical</dt><dd>{position(norm(data.longitudes[i] + data.offset))}</dd></div>
          <div><dt>Latitude / declination</dt><dd>{data.latitudes[i].toFixed(3)}° / {data.declination[i].toFixed(3)}°</dd></div>
        </dl>
      </details>;
    })}
  </section>;
}

function Results({ birth, entries, site, start }: {birth: Birth; entries: RecordEntry[]; site: Place; start: number}) {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [tab, setTab] = useState('Charts');
  const data = useMemo(() => sky(start, site, settings), [start, site, settings]);
  const star = mansion(data.longitudes[1]);
  const delta = birth.precision === 'Approximate' ? 15 : 1;
  const ascendants = [-1, 1].map(dir => horizon(start + dir * delta * 60000, site, settings).asc);
  const sensitive = ascendants.some(a => Math.floor(a / 30) !== Math.floor(data.asc / 30));
  const near = (n: number, step: number) => Math.abs(n / step - Math.round(n / step)) * step < 2 / 60;
  const boundary = data.longitudes.some(n => near(n, 30)) || near(data.longitudes[1], 360 / 108);
  return <>
    <details className="settings">
      <summary><Settings2/>{settings.zodiac} · {settings.trueNode ? 'True' : 'Mean'} nodes · {utcLabel(birth.date, birth.time, start)}</summary>
      <div className="panel report">
        <div className="fields">
          <label>Ayanamsa<select value={settings.zodiac} onChange={e => setSettings({...settings, zodiac: e.target.value as Settings['zodiac']})}>
            {Object.keys(bases).map(name => <option key={name}>{name}</option>)}
          </select></label>
          <label>Lunar nodes<select value={settings.trueNode ? 'true' : 'mean'} onChange={e => setSettings({...settings, trueNode: e.target.value === 'true'})}>
            <option value="mean">Mean</option><option value="true">True</option>
          </select></label>
        </div>
        <dl>
          <div><dt>Coordinates</dt><dd>{site.lat}°, {site.lon}°</dd></div>
          <div><dt>Birth zone</dt><dd>{site.zone}</dd></div>
          <div><dt>UTC</dt><dd>{new Date(start).toISOString().slice(0, 19).replace('T',' ')}</dd></div>
          <div><dt>Julian day</dt><dd>{(2440587.5 + start / 86400000).toFixed(6)}</dd></div>
          <div><dt>Sidereal time</dt><dd>{(data.sidereal / 15).toFixed(5)} h</dd></div>
          <div><dt>Ayanamsa</dt><dd>{data.offset.toFixed(5)}°</dd></div>
          <div><dt>Ascendant</dt><dd>{position(data.asc)}</dd></div>
          <div><dt>Moon</dt><dd>{star.name} · Pada {star.pada} · {star.lord}</dd></div>
        </dl>
        <p>Whole-sign houses. Changes here are temporary. Birth details are saved separately. Historical time zones depend on the browser. Small time or position errors can change divisions near a boundary.</p>
      </div>
    </details>
    {birth.precision === 'Approximate' && <p className="notice">Approximate time. Houses and higher divisions may change with the time.</p>}
    {sensitive && <p className="notice">The rising sign changes within {delta} minute(s) of the entered time.</p>}
    {boundary && <p className="notice">A planet is near a sign boundary or the Moon is near a Pada boundary. Small differences may change the result.</p>}
    <div className="switcher">
      {['Charts', 'Positions', 'Timing', 'Panchang', 'Analysis', 'Compare'].map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      <button onClick={() => window.print()}><Printer/>Print</button>
    </div>
    {tab === 'Charts' && <Workspace natal={data}/>}
    {tab === 'Compare' && <Compare data={data} entries={entries}/>}
    {tab === 'Analysis' && <Study data={data}/>}
    {tab === 'Timing' && <Timing data={data}/>}
    {tab === 'Panchang' && <section className="panel"><Almanac at={data.at} site={site} birth settings={settings}/></section>}
    {tab === 'Positions' && <Details data={data}/>}
    <p className="caption">{position(data.asc)} Lagna · {degrees(data.offset)} {settings.zodiac}</p>
  </>;
}

export function Reading({ birth, entries }: {birth: Birth; entries: RecordEntry[]}) {
  const atlas = useAtlas();
  const site = birth.site ?? findPlaces(birth.place).find(p => p.name === birth.place) ?? atlas?.byName(birth.place);
  if (!site) return <p className="notice">Choose Edit to confirm the birthplace and time zone for this earlier record.</p>;
  try {
    const { start, end } = birthWindow(birth, site);
    if (end !== start) return <Unknown birth={birth} site={site} start={start} end={end}/>;
    return <Results entries={entries} birth={birth} site={site} start={start}/>;
  } catch (e) {
    return <p role="alert">{(e as Error).message} Choose Edit to correct the details.</p>;
  }
}
