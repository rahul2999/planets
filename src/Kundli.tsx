import type { ChartProps } from './Wheel';
import { signs } from './chart';

const northern = [
  [200, 100], [100, 36], [36, 100], [100, 200], [36, 300], [100, 364],
  [200, 300], [300, 364], [364, 300], [300, 200], [364, 100], [300, 36],
];
const southern = [
  [150, 50], [250, 50], [350, 50], [350, 150], [350, 250], [350, 350],
  [250, 350], [150, 350], [50, 350], [50, 250], [50, 150], [50, 50],
];

export function Kundli({ bodies, ascendant, selected, onSelect, south, symbols }: ChartProps & {
  south: boolean; symbols: boolean;
}) {
  return <svg className="kundli" viewBox="-6 -6 412 412" aria-hidden="true">
    <rect x="-4" y="-4" width="408" height="408" rx="5" className="brass"/>
    <rect width="400" height="400" className="brass"/>
    {south ? <>
      <path className="brass" d="M100 0V400M300 0V400M0 100H400M0 300H400M200 0V100M200 300V400M0 200H100M300 200H400"/>
      <text x="200" y="179" className="zodiac-large">{String.fromCodePoint(9800 + ascendant)}︎</text>
      <text x="200" y="225" className="asc-label">{signs[ascendant]} Lagna</text>
    </> : <>
      <path className="brass" d="M0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z"/>
      <path className="lagna" d="M200 1L299 100L200 199L101 100Z"/>
      <circle cx="200" cy="200" r="14" className="centre"/>
      <path className="ornament" d="M200 189Q201 199 210 200Q201 201 200 211Q199 201 190 200Q199 199 200 189"/>
    </>}
    {signs.map((_, i) => {
      const index = south ? i : (i + ascendant) % 12;
      const [x, y] = (south ? southern : northern)[i];
      const occupants = bodies.filter(b => b.index === index);
      const count = occupants.length;
      const columns = Math.min(3, count);
      const side = !south && (x === 36 || x === 364);
      const triangle = side || (!south && (y === 36 || y === 364));
      const pitch = count > 6 ? (triangle ? 18 : 23) : count > 2 ? (triangle ? 21 : 28) : side ? 28 : 37;
      const top = count > 6 ? -36 : count > 3 ? -24 : -15;
      const tag = y === 36 ? Math.max(-24,top) : y === 364 && count > 3 ? -38 : top;
      const label = south ? signs[index].slice(0, 3) : String(index + 1);
      return <g key={i} transform={`translate(${x} ${y})`}>
        <text className="sign-tag" y={count ? tag : 0}>
          {index === ascendant ? 'Asc · ' : ''}{label}
        </text>
        {occupants.map((body, j) => {
          const row = Math.floor(j / columns);
          const width = Math.min(columns, count - row * columns);
          const dx = (j % columns - (width - 1) / 2) * pitch;
          const dy = tag + 10 + pitch * (row + .5);
          return <g key={body.name} className={`marker ${body.name} ${body === selected ? 'active' : ''}`}
            onClick={() => onSelect(body)} transform={`translate(${dx} ${dy}) scale(${pitch / 38})`}>
            <circle r={18} className="disc"/>
            <text className={symbols ? 'glyph' : 'abbrev'}>{symbols ? body.symbol + '\ufe0e' : body.name.slice(0, 2)}</text>
          </g>;
        })}
      </g>;
    })}
  </svg>;
}
