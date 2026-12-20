import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Division } from '../../astrology/divisions';
import { signs } from '../../astrology/chart';
import { RotateCcw } from 'lucide-react';
import { useNames } from './names';

type Selection = Partial<Record<Division, number>>;
const Context = createContext<{
  values: Selection;
  set: (id: Division, v: number | undefined) => void;
} | null>(null);
export function References({
  children,
  stored,
}: {
  children: ReactNode;
  stored?: readonly [Selection, (value: Selection) => void];
}) {
  const local = useState<Selection>({});
  const [values, edit] = stored ?? local;
  return (
    <Context.Provider value={{ values, set: (id, v) => edit({ ...values, [id]: v }) }}>
      {children}
    </Context.Provider>
  );
}
export function useReference(id: Division, original: number) {
  const saved = useContext(Context);
  const [local, change] = useState<number>();
  const value = (saved ? saved.values[id] : local) ?? original;
  const set = (n: number) => {
    const v = n === original ? undefined : n;
    if (saved) saved.set(id, v);
    else change(v);
  };
  return { id, original, value, set };
}
export function FirstHouse({ id, original, value, set }: ReturnType<typeof useReference>) {
  const names = useNames();
  return (
    <div className="first-house">
      <select
        aria-label={id + ' first house or Rashi'}
        title="Choose the house or sign to read from"
        value={value}
        onChange={(e) => set(+e.target.value)}
      >
        {signs.map((_, i) => {
          const index = (original + i) % 12;
          return (
            <option key={index} value={index}>
              {'H' + (i + 1) + ' · ' + names.sign(index) + (i === 0 ? ' (Ascendant)' : '')}
            </option>
          );
        })}
      </select>
      {original !== value && (
        <button
          type="button"
          className="icon"
          aria-label={'Reset ' + id + ' first house'}
          title="Return to the original first house"
          onClick={() => set(original)}
        >
          <RotateCcw />
        </button>
      )}
    </div>
  );
}
