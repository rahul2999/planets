import { useViewOption } from '../../app/chartReload';
import { presets } from '../reports/presets';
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
  const [, report] = useViewOption('report', 'One-page chart');
  const [, include] = useViewOption('sections', []);
  const [chosen, choose] = useViewOption('divisions', ['D1', 'D9']);
  const [, read] = useViewOption('reportSection', 'All');
  const Tool = tool === 'Rasi Dashas' || tool === 'Dashas' ? null : tools[tool];
  return (
    <div className="explore">
      <ButtonRow
        label="Advanced tool"
        value={tool}
        items={[options[0], 'Detailed report', ...options.slice(1)] as const}
        set={(next) => {
          if (next !== 'Detailed report') return go({ tab: 'Explore', tool: next });
          report('Detailed Kundli');
          include(presets['Detailed Kundli']);
          read('All');
          if (!chosen.length) choose(['D1', 'D9']);
          go({ tab: 'Reports' });
        }}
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
