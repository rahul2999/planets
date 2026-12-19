import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { shiftDate } from '../astrology/calendar';

const units = ['day', 'week', 'month', 'year'] as const;

export function DateStepper({
  date,
  pick,
  label,
}: {
  date: string;
  pick: (iso: string) => void;
  label: string;
}) {
  const [unit, setUnit] = useState<(typeof units)[number]>('day');
  const step = (n: number) => shiftDate(date, unit === 'week' ? n * 7 : n, unit === 'week' ? 'day' : unit);
  const valid = (s: string) => s >= '1900-01-01' && s <= '2100-12-31';
  return (
    <div className="calendar-date">
      <button
        type="button"
        aria-label={'Previous ' + unit}
        disabled={!valid(step(-1))}
        onClick={() => pick(step(-1))}
      >
        <ChevronLeft />
      </button>
      <input
        type="date"
        aria-label={label}
        min="1900-01-01"
        max="2100-12-31"
        value={date}
        onChange={(e) => {
          if (valid(e.target.value)) pick(e.target.value);
        }}
      />
      <select aria-label="Step by" value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
        {units.map((u) => (
          <option key={u} value={u}>
            {u[0].toUpperCase() + u.slice(1)}
          </option>
        ))}
      </select>
      <button
        type="button"
        aria-label={'Next ' + unit}
        disabled={!valid(step(1))}
        onClick={() => pick(step(1))}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
