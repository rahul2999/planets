import { ButtonRow } from '../../components/ButtonRow';
import { vargas, type Division } from '../../astrology/divisions';
import { title } from '../charts/layout';
import { chartFor } from '../../astrology/varga';
import type { Sky } from '../../astrology/sky';
import { Kundli } from '../charts/Kundli';
export function Choice<T extends string>({
  label,
  value,
  items,
  set,
  display,
  buttons = false,
}: {
  label: string;
  value: T;
  items: readonly T[];
  set: (v: T) => void;
  display?: (v: T) => string;
  buttons?: boolean;
}) {
  if (buttons)
    return <ButtonRow caption label={label} value={value} items={items} set={set} display={display} />;
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value as T)}>
        {items.map((x) => (
          <option value={x} key={x}>
            {display ? display(x) : x}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Varga({ label, value, set }: { label: string; value: Division; set: (v: Division) => void }) {
  return <Choice label={label} items={vargas} display={title} value={value} set={set} />;
}
export function Plot({ data }: { data: Sky }) {
  const chart = chartFor(data, 'D1');
  return (
    <div className="rule-chart">
      <Kundli
        {...chart}
        selected={chart.bodies[0]}
        highlight={[]}
        south={false}
        east={false}
        symbols={false}
        onSelect={() => {}}
      />
    </div>
  );
}
