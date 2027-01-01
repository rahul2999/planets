import { BinaryChoice } from '../components/BinaryChoice';
import { useState, useCallback } from 'react';
import { sample } from '../astrology/chart';
import { Minus, Plus } from 'lucide-react';
import { focusOption } from '../components/ButtonRow';
import { languages, labels, type Language } from '../features/charts/names';
import { Modal } from '../components/Modal';
import {
  type Appearance,
  standard,
  palette,
  textSize,
  isDark,
  themes,
  tableFonts,
  rowSpacings,
  tableOptions,
  variables,
} from './appearance';

function Choices<T extends string | number>({
  label,
  options,
  value,
  set,
  percent = false,
}: {
  label: string;
  options: readonly T[];
  value: T;
  set: (option: T) => void;
  percent?: boolean;
}) {
  return (
    <fieldset className="display-choices" onKeyDown={focusOption}>
      <legend className={percent ? 'sr-only' : undefined}>{label}</legend>
      <div className="segments">
        {options.map((choice) => (
          <button type="button" key={choice} aria-pressed={choice === value} onClick={() => set(choice)}>
            {choice}
            {percent && '%'}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function TextSize({ value, set }: { value: number; set: (size: number) => void }) {
  const { min, max, step } = textSize;
  return (
    <div className="text-size">
      <label htmlFor="reading-size">
        Text size <strong>{value}%</strong>
      </label>
      <div className="size-range">
        <button
          type="button"
          aria-label="Decrease text size"
          disabled={value <= min}
          onClick={() => set(Math.max(min, value - step))}
        >
          <Minus />
        </button>
        <input
          id="reading-size"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={value + '%'}
          onChange={(e) => set(e.target.valueAsNumber)}
        />
        <button
          type="button"
          aria-label="Increase text size"
          disabled={value >= max}
          onClick={() => set(Math.min(max, value + step))}
        >
          <Plus />
        </button>
      </div>
      <Choices label="Text size presets" percent options={[min, 75, 85, 100, max]} value={value} set={set} />
    </div>
  );
}

export function Display({
  current,
  save,
  close,
  systemDark,
}: {
  current: Appearance;
  save: (x: Appearance) => void;
  close: () => void;
  systemDark: boolean;
}) {
  const [draft, edit] = useState(current);
  const mode = isDark(draft.theme, systemDark) ? 'dark' : 'light';
  const colors = draft[mode];
  // Read the unmodified theme so resetting a saved swatch also resets its input.
  const [defaults, setDefaults] = useState<Record<string, string>>({});
  const readDefaults = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const css = getComputedStyle(node);
    setDefaults(Object.fromEntries(palette.map((name) => [name, css.getPropertyValue('--' + name).trim()])));
  }, []);
  const n = labels(draft.language);
  return (
    <Modal title="Appearance" close={close}>
      <div className="appearance-settings">
        <TextSize value={draft.scale} set={(scale) => edit({ ...draft, scale })} />
        <div
          key={mode}
          ref={readDefaults}
          className={mode === 'dark' ? 'preview-palette dark' : 'preview-palette'}
        >
          <div
            className="appearance-preview matrix"
            {...tableOptions(draft)}
            style={{ ...variables(colors), fontSize: draft.scale / current.scale + 'rem' }}
          >
            <table aria-label="Sample planet positions">
              <caption>
                Preview · <span lang={n.lang}>{n.title('D1')}</span>
              </caption>
              <tbody>
                {sample.slice(0, 2).map((body) => (
                  <tr key={body.name}>
                    <th scope="row" lang={n.lang}>
                      {n.planet(body.name)}
                    </th>
                    <td lang={n.lang}>{n.sign(body.index)}</td>
                    <td>{body.position}</td>
                    <td>H{body.house}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Choices
          label="Table font"
          options={tableFonts}
          value={draft.tableFont}
          set={(tableFont) => edit({ ...draft, tableFont })}
        />
        <Choices
          label="Row spacing"
          options={rowSpacings}
          value={draft.spacing}
          set={(spacing) => edit({ ...draft, spacing })}
        />
        <BinaryChoice value={draft.stripes} set={(enabled) => edit({ ...draft, stripes: enabled })}>
          Shade alternate rows
        </BinaryChoice>
        <Choices
          label="Theme"
          options={themes}
          value={draft.theme}
          set={(theme) => edit({ ...draft, theme })}
        />
        <BinaryChoice value={draft.outer} set={(outer) => edit({ ...draft, outer })}>
          Outer planets
        </BinaryChoice>
        <p>Show Uranus, Neptune and Pluto in charts and positions. Traditional calculations stay the same.</p>
        <label>
          Chart names
          <select
            value={draft.language}
            onChange={(e) => edit({ ...draft, language: e.target.value as Language })}
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Print heading
          <textarea
            rows={2}
            maxLength={200}
            value={draft.heading}
            placeholder="Optional name or contact details"
            onChange={(e) => edit({ ...draft, heading: e.target.value })}
          />
        </label>
        <p>The heading appears on printed charts and reports unless you select Hide details.</p>
        <details>
          <summary>Customize {mode} colors</summary>
          <div className="swatches">
            {palette.map((name) => (
              <label key={name}>
                {name.replace('-', ' ')}
                <input
                  type="color"
                  value={colors[name] ?? defaults[name] ?? '#000000'}
                  onChange={(e) => edit({ ...draft, [mode]: { ...colors, [name]: e.target.value } })}
                />
              </label>
            ))}
          </div>
          <button className="text-btn" type="button" onClick={() => edit({ ...draft, [mode]: {} })}>
            Reset {mode} colors
          </button>
        </details>
      </div>
      <div className="row appearance-actions">
        <button className="text-btn" type="button" onClick={() => edit(standard)}>
          Reset all
        </button>
        <button className="primary" type="button" onClick={() => save(draft)}>
          Apply
        </button>
      </div>
    </Modal>
  );
}
