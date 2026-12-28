import { PrashnaChecks } from './Prashna';
import { badhaka } from '../../astrology/bhaga';
import { Sahams } from './Sahams';
import { useState } from 'react';
import {
  vyatipataMethods,
  type Vyatipata,
  points,
  specialStars,
  taraRows,
  timeParts,
  varnada,
  type Clock,
} from '../../astrology/points';
import { lords, mansion, planets, position, norm, type Sky } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { signOf } from '../../astrology/analysis';
import { limbs } from '../../astrology/calendar';
import { divide } from '../../astrology/varga';
import { mapping, variants } from '../../astrology/customVarga';
import type { Division } from '../../astrology/divisions';
import { Grid } from '../reports/ReportSections';
import { Choice, Varga } from './Controls';

const phases = ['Start', 'Middle', 'End'],
  slots = ['Saturn', 'Eighth'];
export function Points({ data: s }: { data: Sky }) {
  const [id, set] = useState<Division>('D9'),
    [clock, from] = useState<Clock>('Sunrise');
  const [gs, gSlot] = useState('Saturn'),
    [ms, mSlot] = useState('Saturn');
  const [g, gPhase] = useState('Start'),
    [m, mPhase] = useState('Middle'),
    [o, others] = useState('Start');
  const [mode, choose] = useState('Standard'),
    [seed, change] = useState('Moon');
  const [vyati, pickVyati] = useState<Vyatipata>('Reflection');
  const [deha, setDeha] = useState<'Gulika' | 'Mandi'>('Gulika');
  const x = points(
    s,
    clock,
    6 + slots.indexOf(gs),
    6 + slots.indexOf(ms),
    phases.indexOf(g) / 2,
    phases.indexOf(m) / 2,
    phases.indexOf(o) / 2,
    vyati,
    deha,
  );
  const [sun, moon] = s.longitudes,
    asc = s.asc,
    base = seed === 'Moon' ? moon : asc;
  const b = badhaka(s);
  const special = specialStars(base);
  const third = mapping('D3', mode);
  const lord = (v: number) => planets[lords[signOf(v)]];
  const names = [
    'Janma',
    'Dhana',
    'Bhratri',
    'Matri',
    'Putra',
    'Shatru',
    'Kalatra',
    'Ayush',
    'Dharma',
    'Karma',
    'Labha',
    'Vyaya',
  ];
  const hours: Clock[] = ['Sunrise', '06:00 mean solar', '06:00 civil'];
  return (
    <>
      <section className="panel report">
        <h2>Special points and Upagrahas</h2>
        <div className="fields">
          <Varga label="Point division" value={id} set={set} />
          <Choice label="Day begins" items={hours} value={clock} set={from} />
        </div>
        <Choice buttons label="Vyatipata method" items={vyatipataMethods} value={vyati} set={pickVyati} />
        <p>
          {vyati === 'Reflection'
            ? 'Reflect Dhuma across 0° Aries. Reflect Parivesha the same way for Indrachapa.'
            : 'Add 53°20′ to Dhuma. Subtract 53°20′ from Parivesha for Indrachapa.'}{' '}
          Parivesha is opposite Vyatipata.
        </p>
        <details>
          <summary>Time portion settings</summary>
          <div className="fields">
            <Choice label="Gulika portion" items={slots} value={gs} set={gSlot} />
            <Choice label="Gulika time" items={phases} value={g} set={gPhase} />
            <Choice label="Mandi portion" items={slots} value={ms} set={mSlot} />
            <Choice label="Mandi time" items={phases} value={m} set={mPhase} />
            <Choice label="Other portions" items={phases} value={o} set={others} />
          </div>
        </details>
        <p>
          Yogi · {mansion(x.Yogi).lord} · Sahayogi · {lord(x.Yogi)} · Avayogi · {mansion(x.Avayogi).lord}
        </p>
        <p>
          These are calculated positions. Traditional names such as Mrityu do not predict events. Indu Lagna
          retains the Moon’s degree.
        </p>
        {x.Gulika === undefined && <p>No usable solar day. Choose a fixed clock for timed points.</p>}
        <h3>
          Badhaka · house {b.target} in {signs[b.sign]}
        </h3>
        <p>
          {signs[b.origin]} is a {b.modality} Lagna. The traditional house of obstacles is the 11th for
          movable, 9th for fixed and 7th for dual signs. Its lord <strong>{planets[b.lord]}</strong>{' '}
          (Badhakesh) occupies house {b.occupied} in D1 by whole sign.
        </p>
        <Sahams data={s} />
        <Grid
          title="Special longitudes"
          headers={['Point', 'D1', id + ' result', 'Star']}
          rows={Object.entries(x).map(([name, v]) => [
            name,
            position(v),
            position(divide(v, id)),
            mansion(v).name,
          ])}
        />
        <PrashnaChecks values={x} deha={deha} set={setDeha} />
        <Grid
          title="Day and hour comparisons"
          headers={['Day begins', 'Day lord', 'Hora', 'Kaala', 'Twelfth of Hora']}
          rows={hours.map((h) => {
            const r = timeParts(s, h);
            return r
              ? [
                  h,
                  planets[r.weekday],
                  planets[r.hora],
                  r.kaala === undefined ? 'Lordless' : planets[r.kaala],
                  signs[r.part],
                ]
              : [h, '—', '—', '—', '—'];
          })}
        />
        <p>
          The 12 parts count from Aries. One part lasts five minutes in a 60-minute hour. Sunrise hours
          stretch with daylight and night.
        </p>
        {x['Hora Lagna'] !== undefined && (
          <Grid
            title="Varnadas and special Tithis"
            headers={['House', 'Varnada', 'Tithi', 'Lunar day']}
            rows={names.map((name, i) => [
              String(i + 1),
              signs[varnada((signOf(asc) + i) % 12, (signOf(x['Hora Lagna']) + i) % 12)],
              name,
              limbs(0, norm((moon - sun) * (i + 1))).Tithi,
            ])}
          />
        )}
      </section>
      <section className="panel report">
        <h2>Tara and Latta</h2>
        <Choice label="Tara origin" items={['Moon', 'Lagna']} value={seed} set={change} />
        <Grid
          title="Navatara"
          headers={['Planet', 'Nakshatra', 'Occupied', 'Owned', 'Latta', 'Aspects']}
          rows={taraRows(s, base)}
        />
        <p>
          Latta and aspects count inclusively in 27 stars. No aspects are assigned to the nodes. Special Taras
          below use the 28-star order with Abhijit.
        </p>
        <Grid
          title="Special Taras"
          headers={['Tara', 'Star']}
          rows={[
            'Janma',
            'Karma',
            'Sanghatika',
            'Samudayika',
            'Adhana',
            'Vainashika',
            'Jati',
            'Desa',
            'Abhisheka',
          ].map((k, i) => [k, special[i]])}
        />
        <Choice
          label="Drekkana method"
          display={(v) => (v === 'Cyclic' ? 'Cyclic · Parivritti' : v)}
          items={['Standard', ...(variants.D3 ?? [])]}
          value={mode}
          set={choose}
        />
        <Grid
          title="Division lords"
          headers={['Point', '22nd Drekkana', '64th Navamsha']}
          rows={[asc, ...s.longitudes].map((v, i) => [
            i ? planets[i - 1] : 'Lagna',
            lord(third(norm(v + 210))),
            lord(divide(norm(v + 210), 'D9')),
          ])}
        />
      </section>
    </>
  );
}
