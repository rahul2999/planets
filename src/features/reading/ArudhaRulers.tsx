import { rulerModes, type RulerMode } from '../../astrology/indicators';
import { ButtonRow } from '../../components/ButtonRow';

export function ArudhaRulers({ mode, set }: { mode: RulerMode; set: (value: RulerMode) => void }) {
  return (
    <>
      <ButtonRow caption label="Arudha rulers" items={rulerModes} value={mode} set={set} />
      {mode !== 'Standard' && (
        <p>
          Scorpio uses Ketu and Aquarius uses Rahu.{' '}
          {mode === 'Extended' && 'Taurus also uses the Moon, Virgo uses Rahu and Pisces uses Ketu. '}Only
          this house projection table changes.
        </p>
      )}
    </>
  );
}
