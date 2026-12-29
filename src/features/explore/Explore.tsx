import { ButtonRow } from '../../components/ButtonRow';
import { tools as options, type Tool, type Navigate } from '../reading/destinations';
import type { Sky } from '../../astrology/sky';
import Historical from './Historical';
import { Divisions } from './Divisions';
import { KP } from './KP';
import { Ephemeris } from './Ephemeris';
import { Events } from './Events';
import { Degrees } from './Degrees';
import { Nakshatras } from './Nakshatras';
import { Points } from './Points';
import { Periods } from './Periods';
import { Transits } from './Transits';
import { Learning } from './Learning';
import type { SignChoice } from '../../astrology/signSystems';
import { SignPeriods } from './SignPeriods';
import { Chakras } from './Chakras';
import Practice from './Practice';
import References from './References';
const tools = {
  Nakshatras,
  Chakras: Chakras,

  Strengths: Learning,
  Gochar: Transits,

  'Special points': Points,
  'Special degrees': Degrees,
  Events: Events,
  Ephemeris: Ephemeris,
  'Historical chart': Historical,
  Divisions,
  References,
  'Practice notes': Practice,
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
      <ButtonRow
        label="Advanced tool"
        value={tool}
        items={options}
        set={(next) => go({ tab: 'Explore', tool: next })}
        className="no-print jump-row"
      />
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
