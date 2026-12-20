import { useId, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  value: boolean;
  set: (value: boolean) => void;
};

export function BinaryChoice({ children, value, set }: Props) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="binary-choice">
      <span id={id}>{children}</span>
      {[true, false].map((enabled) => (
        <label key={String(enabled)}>
          <input
            type="radio"
            name={id}
            value={enabled ? 'on' : 'off'}
            checked={value === enabled}
            onChange={() => set(enabled)}
          />
          {enabled ? 'On' : 'Off'}
        </label>
      ))}
    </div>
  );
}
