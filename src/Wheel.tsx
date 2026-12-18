import { signs, type Placement } from './chart';

export interface ChartProps {
  bodies: Placement[];
  ascendant: number;
  selected: Placement;
  onSelect: (body: Placement) => void;
}

function point(degrees: number, radius: number) {
  const rad = degrees * Math.PI / 180;
  return [-Math.cos(rad) * radius, Math.sin(rad) * radius];
}

function spokes(count: number, start: number, end: (i: number) => number) {
  return Array.from({ length: count }, (_, i) =>
    <line key={i} transform={`rotate(${-360 * i / count})`} x1={-start} x2={-end(i)} />);
}

function stars(count: number, offset: number, radius: number, size: number) {
  return Array.from({ length: count }, (_, i) =>
    <path key={i} transform={`translate(${point(i * 360 / count + offset, radius)}) scale(${size})`}
      d="M0 -1Q.08 -.08 .78 0Q.08 .08 0 1Q-.08 .08 -.78 0Q-.08 -.08 0 -1"/>);
}

export function Wheel({ bodies, ascendant, selected, onSelect }: ChartProps) {
  // Stagger neighbouring labels while keeping the degree ticks fixed.
  const ordered = [...bodies].sort((a, b) => a.angle - b.angle);
  const dense = ordered.some((b, i) => i > 0 && b.angle - ordered[i - 1].angle < 9);
  const paired = ordered.some((b, i) => i > 0 && b.angle - ordered[i - 1].angle < 18);
  const radius = dense ? 11 : paired ? 16 : 23;
  const track = (body: Placement) => dense ? (ordered.indexOf(body) % 2 ? 166 : 132) : 150;
  return <svg className="wheel" viewBox="-265 -265 530 530" aria-hidden="true">
    <circle r="250" className="paper"/>
    <circle r="241" className="sky"/>
    <circle r="201" className="paper"/>
    <g className="brass">
      <circle r="249"/><circle r="237"/><circle r="205"/>
      {spokes(12, 201, () => 241)}
      {spokes(72, 201, i => i % 3 ? 195 : 190)}
    </g>
    <g className="grid">
      <circle r="185"/><circle r="115"/><circle r="87"/>
      {spokes(12, 87, () => 201)}
    </g>
    {signs.map((_, i) => {
      const mid = i * 30 + 15;
      const sign = (i + ascendant) % 12;
      return <g key={i}>
        <text className="zodiac" transform={`translate(${point(mid, 221)})`}>{String.fromCodePoint(9800 + sign)}︎</text>
        <text className="number" transform={`translate(${point(mid, 101)})`}>{i + 1}</text>
      </g>;
    })}
    <g className="ornament">
      {stars(12, 0, 249, 7)}{stars(4, 45, 292, 12)}{stars(4, 41, 283, 4)}
    </g>
    <circle r="82" className="sky"/>
    <g className="brass">
      <circle r="77"/><circle r="48"/><circle r="45"/>
      {spokes(48, 52, i => i % 2 ? 58 : 68)}
    </g>
    <g className="ornament">{stars(8, 0, 68, 5)}</g>
    <text className="focus-symbol" y="2">{selected.symbol}︎</text>
    {bodies.map(body => <g key={body.name}
      className={`marker ${body.name} ${body === selected ? 'active' : ''}`}
      onClick={() => onSelect(body)}>
      <line x1={-track(body)} x2="-201" transform={`rotate(${-body.angle})`}/>
      <circle r="3" transform={`translate(${point(body.angle, 199)})`}/>
      <g transform={`translate(${point(body.angle, track(body))})`}>
        <circle r={radius} className="disc"/>
        <text transform={`scale(${radius / 23})`} y="1">{body.symbol}︎</text>
      </g>
    </g>)}
  </svg>;
}

export function Positions({ bodies, selected, onSelect }: ChartProps) {
  return <>
    <div className="columns line" aria-hidden="true">
      <span>Planet</span><span>Sign</span><span>Degree</span><span>House</span>
    </div>
    <div className="positions" role="group" aria-label="Planet placements">
      {bodies.map(body => <button key={body.name} className={'line ' + body.name}
        aria-label={`${body.name}, ${body.sign}, ${body.position}, house ${body.house}`}
        aria-pressed={body === selected} onClick={() => onSelect(body)}>
        <span><b aria-hidden="true">{body.symbol}︎</b>{body.name}</span>
        <span><i aria-hidden="true">{String.fromCodePoint(9800 + body.index)}︎</i>{body.sign}</span>
        <span>{body.position}</span><span>{body.house}</span>
      </button>)}
    </div>
  </>;
}
