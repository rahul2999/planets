import { useState } from 'react';
import { TimeSteps } from './TimeSteps';
import type { LocalClock } from '../locations/step';
export function DateStepper({
  date,
  pick,
  label,
}: {
  date: string;
  pick: (iso: string) => void;
  label: string;
}) {
  const [previous, remember] = useState<LocalClock>();
  return (
    <div>
      <label>
        {label}
        <input
          type="date"
          min="1900-01-01"
          max="2100-12-31"
          value={date}
          onChange={(e) => {
            const v = e.target.value;
            if (e.target.validity.valid && v) {
              remember(undefined);
              pick(v);
            }
          }}
        />
      </label>
      <TimeSteps
        dateOnly
        value={previous?.date === date ? previous : { date, time: '' }}
        pick={(next) => {
          remember(next);
          pick(next.date);
        }}
      />
    </div>
  );
}
