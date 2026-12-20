import { extras, tools as options, type Tool, type Navigate } from '../reading/destinations';
import type { Sky } from '../../astrology/sky';
import Historical from './Historical';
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

  Strengths: Learning,
  Gochar: Transits,

  'Special points': Points,
  'Special degrees': Degrees,
  Events: Events,
  Ephemeris: Ephemeris,
  'Historical chart': Historical,
  Divisions,
  'KP & Prasna': KP,
};
export default function Explore({
  data,
  tool,
  go,
  sign,
  planetary,
}: {
  data: Sky;
  tool: Tool;
  go: Navigate;
  sign?: SignChoice;
  planetary?: string;
}) {
  const Tool = tool === 'Rasi Dashas' || tool === 'Dashas' ? null : tools[tool];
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
      {tool === 'Rasi Dashas' ? (
        <SignPeriods
          data={data}
          system={sign ?? 'Narayana'}
          pick={(next) => go({ tab: 'Explore', tool, sign: next })}
        />
      ) : tool === 'Dashas' ? (
        <Periods
          data={data}
          system={planetary ?? 'Vimshottari'}
          pick={(next) => go({ tab: 'Explore', tool, planetary: next })}
        />
      ) : (
        Tool && <Tool data={data} />
      )}
    </div>
  );
}
