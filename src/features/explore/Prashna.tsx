import { useState } from 'react';
import { cautions, dehaInputs } from '../../astrology/prashna';
import { points, sphutas } from '../../astrology/points';
import { mansion, position, stars, type Sky } from '../../astrology/sky';
import { Grid } from '../reports/ReportSections';
import { Choice } from './Controls';

type Deha = (typeof dehaInputs)[number];

export function PrashnaChecks({
  values,
  deha,
  set,
}: {
  values: Record<string, number>;
  deha: Deha;
  set: (v: Deha) => void;
}) {
  const [birth, choose] = useState('Unknown');
  return (
    <>
      <h3>Prashna Marga · chapter 6</h3>
      <p>
        These traditional comparisons do not predict health or lifespan. Choose the questioner’s birth star
        only if known.
      </p>
      <div className="fields">
        <Choice buttons label="Deha input" value={deha} items={dehaInputs} set={set} />
        <Choice label="Questioner’s birth star" value={birth} items={['Unknown', ...stars]} set={choose} />
      </div>
      <p>
        Deha uses eight times the Moon plus {deha}. Verse 46 names Mandi. Gulika keeps the shared-point
        convention.
      </p>
      <Grid
        title="Prashna cautions"
        headers={['Check', 'Result', 'Condition', 'Evidence or missing inputs']}
        rows={cautions(values, deha, birth === 'Unknown' ? undefined : stars.indexOf(birth))}
      />
    </>
  );
}

export function QuestionPoints({ data, asc }: { data: Sky; asc: number }) {
  const [deha, set] = useState<Deha>('Mandi');
  const timed = points(data);
  const values =
    timed.Gulika === undefined
      ? {}
      : sphutas(asc, data.longitudes[0], data.longitudes[1], timed.Gulika, timed[deha]);
  return (
    <>
      <p>
        This comparison uses the question midpoint as Lagna. Gulika and Mandi use the start and middle of
        Saturn’s portion at the chart time.
      </p>
      {timed.Gulika === undefined ? (
        <p>No usable solar day for the timed points.</p>
      ) : (
        <Grid
          title="Question Sphutas"
          headers={['Point', 'Position', 'Star']}
          rows={Object.entries({ Gulika: timed.Gulika, Mandi: timed.Mandi, ...values }).map(([name, v]) => [
            name,
            position(v),
            mansion(v).name,
          ])}
        />
      )}
      <PrashnaChecks values={values} deha={deha} set={set} />
    </>
  );
}
