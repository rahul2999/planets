import { useState } from 'react';
import { languages, labels, type Language } from '../features/charts/names';
import { Modal } from '../components/Modal';
import { type Appearance, standard, palette } from './appearance';

export function Display({
  current,
  save,
  close,
  dark,
}: {
  current: Appearance;
  save: (x: Appearance) => void;
  close: () => void;
  dark: boolean;
}) {
  const [draft, edit] = useState(current);
  const [defaults] = useState(() => {
    const node = document.querySelector('.app');
    const css = node && getComputedStyle(node);
    return Object.fromEntries(palette.map((name) => [name, css?.getPropertyValue('--' + name).trim()]));
  });
  const mode = dark ? 'dark' : 'light',
    colors = draft[mode];
  const n = labels(draft.language);
  return (
    <Modal title="Appearance" close={close}>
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
      <p lang={n.lang}>
        {n.title('D1')} · {n.planet('Sun')} · {n.sign(0)}
      </p>
      <label>
        Text size · {draft.scale}%
        <input
          type="range"
          min="85"
          max="125"
          step="5"
          value={draft.scale}
          onChange={(e) => edit({ ...draft, scale: e.target.valueAsNumber })}
        />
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
      <p>
        Saved on this device. The heading prints with your charts and reports. Hide details also hides this
        heading.
      </p>
      <details>
        <summary>Customize {mode} colors</summary>
        <div className="swatches">
          {palette.map((name) => (
            <label key={name}>
              {name.replace('-', ' ')}
              <input
                type="color"
                value={colors[name] ?? defaults[name]}
                onChange={(e) => edit({ ...draft, [mode]: { ...colors, [name]: e.target.value } })}
              />
            </label>
          ))}
        </div>
        <button className="text-btn" type="button" onClick={() => edit({ ...draft, [mode]: {} })}>
          Reset {mode} colors
        </button>
      </details>
      <div className="row">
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
