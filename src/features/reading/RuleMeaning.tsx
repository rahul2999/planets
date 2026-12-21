import type { Combination } from '../../astrology/analysis';
import { yogaNumber } from '../../astrology/yogas/indexed';
import { referenceFor } from './ruleSearch';
import { groupOf } from '../../astrology/rules';
import { interpretations } from './interpretations';

export function ReadingNote() {
  return (
    <p>
      Benefits reflect traditional readings. Challenges and responses are prompts for reflection. A match
      describes a placement and cannot predict an outcome.
    </p>
  );
}

export function RuleMeaning({ result }: { result: Combination }) {
  const [name, , rule] = result;
  const { benefit, challenge } = interpretations[name];
  const group = groupOf(name);
  const source = referenceFor(name);
  const number = yogaNumber.get(name);
  return (
    <>
      <p className="rule-definition">{rule}</p>
      <p>
        <strong>{group === 'Dosha checks' ? 'Constructive response' : 'Potential benefit'}</strong> ·{' '}
        {benefit}
      </p>
      <p>
        <strong>Possible challenge</strong> · {challenge}
      </p>
      {source && (
        <small className="rule-source">
          {number && number + ' · '}
          {source}
        </small>
      )}
    </>
  );
}
