import { useRef, useState } from 'react';
import { BookOpen, Moon, Sun, X } from 'lucide-react';
import { sample, rising } from './chart';
import { Wheel, Positions } from './Wheel';

export function App() {
  const [selected, select] = useState(sample[0]);
  const [dark, setDark] = useState(false);
  const guide = useRef<HTMLDialogElement>(null);
  const chart = { bodies: sample, ascendant: rising, selected, onSelect: select };
  return <div className={dark ? 'dark' : ''}>
    <header><div className="bar">
      <div className="site-name">Planets</div>
      <button id="guide" onClick={() => guide.current?.showModal()}><BookOpen/>Chart guide</button>
      <button id="theme" aria-label="Dark theme" aria-pressed={dark} onClick={() => setDark(!dark)}>
        {dark ? <Sun/> : <Moon/>}
      </button>
    </div></header>
    <main>
      <section className="explorer" aria-label="Chart wheel">
        <Wheel {...chart}/>
        <div className="reading" aria-live="polite">
          <h2>{selected.name} in {selected.sign} · House {selected.house}</h2>
          <p>{selected.prompt}</p>
        </div>
      </section>
      <section className="details">
        <div className="eyebrow">✦ Sample chart</div>
        <h1>Birth chart</h1>
        <p>Choose a planet to explore its sign and house.</p>
        <Positions {...chart}/>
      </section>
    </main>
    <dialog ref={guide} aria-label="Chart guide">
      <form method="dialog"><button aria-label="Close"><X/></button></form>
      <h2>Chart guide</h2>
      <p>Pick a planet in the list or on the wheel. Each sign covers 30 degrees. The outer ticks mark five-degree steps.</p>
      <h3>Counting houses</h3>
      <p>In this fictional chart, Taurus fills house 1. Count counterclockwise through Gemini in house 2 to Aries in house 12.</p>
      <h3>Planets and nodes</h3>
      <p>The list includes the Sun, the Moon and two lunar nodes. Rahu and Ketu sit opposite each other.</p>
    </dialog>
  </div>;
}
