import { useState } from 'react';
import type { Sky } from '../../astrology/sky';
import { Divisions } from './Divisions';
import { KP } from './KP';
import { Ephemeris } from './Ephemeris';
import { Events } from './Events';
import { Points } from './Points';
import { Periods } from './Periods';
import { Transits } from './Transits';
import { Learning } from './Learning';
import { SignPeriods } from './SignPeriods';
import { Chakras } from './Chakras';
const tools = {
  Chakras: Chakras,
  'Rasi Dashas': SignPeriods,
  Strengths: Learning,
  Gochar: Transits,
  Dashas: Periods,
  'Special points': Points,
  Events: Events,
  Ephemeris: Ephemeris,
  Divisions,
  'KP & Prasna': KP,
};
export default function Explore({ data }: { data: Sky }) {
  const [tool, choose] = useState<keyof typeof tools>('Divisions');
  const Tool = tools[tool];
  return (
    <div className="explore">
      {Object.keys(tools).length > 1 && (
        <div className="tool-menu">
          {(Object.keys(tools) as (keyof typeof tools)[]).map((t) => (
            <button type="button" aria-pressed={tool === t} key={t} onClick={() => choose(t)}>
              {t}
            </button>
          ))}
        </div>
      )}
      <Tool data={data} />
    </div>
  );
}
