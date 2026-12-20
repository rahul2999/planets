import { extras, tools as options, type Tool, type Navigate } from '../reading/destinations';
import type { Sky } from '../../astrology/sky';
import { Divisions } from './Divisions';
import { KP } from './KP';
import { Ephemeris } from './Ephemeris';
import { Events } from './Events';
import { Degrees } from './Degrees';
import { Points } from './Points';
import { Periods } from './Periods';
import { Transits } from './Transits';
import { Learning } from './Learning';
import type { SignChoice } from '../../astrology/signSystems';
import { SignPeriods } from './SignPeriods';
import { Chakras } from './Chakras';
const tools = {
  Chakras: Chakras,
  'Rasi Dashas': SignPeriods,
  Strengths: Learning,
  Gochar: Transits,
  Dashas: Periods,
  'Special points': Points,
  'Special degrees': Degrees,
  Events: Events,
  Ephemeris: Ephemeris,
  Divisions,
  'KP & Prasna': KP,
};
export default function Explore({
  data,
  tool,
  go,
  sign,
}: {
  data: Sky;
  tool: Tool;
  go: Navigate;
  sign?: SignChoice;
}) {
  const Tool = tools[tool];
  return (
    <div className="explore">
      <div className="choose-advanced no-print">
        <select
          aria-label="Advanced tool"
          value={tool}
          onChange={(e) => go({ tab: 'Explore', tool: e.target.value as Tool })}
        >
          {options.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <p>{extras[tool]}</p>
      </div>
      <Tool
        data={data}
        system={sign ?? 'Narayana'}
        pick={(next: SignChoice) => go({ tab: 'Explore', tool, sign: next })}
      />
    </div>
  );
}
