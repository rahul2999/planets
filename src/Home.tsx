import { useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, MapPin, Plus, Orbit } from 'lucide-react';
import { precisions, validBirth, type Birth } from './birth';
import { findPlaces } from './places';
import { Day } from './Day';

interface HomeProps {
  birth: Birth;
  update: (data: Birth) => void;
  preview: (data: Birth | null) => void;
  children: ReactNode;
}

export function Home({ birth, update, preview, children }: HomeProps) {
  const [error, setError] = useState('');
  const change = (patch: Partial<Birth>) => {
    update({ ...birth, ...patch });
    setError('');
  };
  const clock = (key: 'time' | 'end', label: string) => <label>{label}
    <input type="time" required value={birth[key]} onChange={e => change({ [key]: e.target.value })}/>
  </label>;
  return <main className="home" tabIndex={-1}>
    <section className="panel composer">
      <h1>New birth chart</h1>
      <p>Enter birth details to preview your chart layout.</p>
      <form onSubmit={event => {
        event.preventDefault();
        const data = { ...birth, name: birth.name.trim(), place: birth.place.trim(),
          time: birth.precision === 'Unknown' ? '' : birth.time,
          end: birth.precision === 'Time range' ? birth.end : '' };
        if (!validBirth(data)) {
          setError('Check the date, place and time. A range must end later on the same day.');
          return;
        }
        preview(data);
      }}>
        <div className="fields">
          <label>Birth date<input type="date" min="0001-01-01" max="9999-12-31" required
            value={birth.date} onChange={e => change({ date: e.target.value })}/></label>
          {birth.precision !== 'Unknown' && clock('time', birth.precision === 'Time range' ? 'Start time' : 'Birth time')}
          {birth.precision === 'Time range' && clock('end', 'End time')}
        </div>
        <label className="precision">Time accuracy
          <span><select value={birth.precision} onChange={e => change({ precision: e.target.value as Birth['precision'] })}>
            {precisions.map(p => <option key={p}>{p}</option>)}
          </select><ChevronDown/></span>
        </label>
        <label>Birthplace
          <span className="search"><MapPin/><input placeholder="Search or enter a city" required
            maxLength={150} list="cities" autoComplete="off" value={birth.place} onChange={e => change({ place: e.target.value })}/></span>
        </label>
        <datalist id="cities">{findPlaces(birth.place).map(p => <option key={p.name} value={p.name}/>)}</datalist>
        <details className="optional">
          <summary><Plus/>Optional details</summary>
          <label>Name<input maxLength={80} value={birth.name} onChange={e => change({ name: e.target.value })}/></label>
          <label>Notes<textarea rows={3} maxLength={2000} value={birth.notes} onChange={e => change({ notes: e.target.value })}/></label>
        </details>
        {error && <p role="alert">{error}</p>}
        <button className="primary wide">Preview charts <ArrowRight/></button>
        <p className="caption">Prototype · All placements use sample data.</p>
      </form>
      <button className="text-btn wide" onClick={() => preview(null)}><Orbit/>Explore sample chart</button>
    </section>
    <div className="side"><Day/>{children}</div>
  </main>;
}
