import { useState } from 'react';
import { sample, rising } from './chart';
import { Wheel, Positions } from './Wheel';

export function Workspace() {
  const [selected, select] = useState(sample[0]);
  const chart = { bodies: sample, ascendant: rising, selected, onSelect: select };
  return <section className="panel chart">
    <Wheel {...chart}/>
    <div className="reading" aria-live="polite">
      <h2>{selected.name} in {selected.sign} · House {selected.house}</h2>
      <p>{selected.prompt}</p>
    </div>
    <Positions {...chart}/>
  </section>;
}
