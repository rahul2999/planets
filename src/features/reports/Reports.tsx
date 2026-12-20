import { BinaryChoice } from '../../components/BinaryChoice';
import { ButtonRow } from '../../components/ButtonRow';
import { useState } from 'react';
import { dateISO } from '../../astrology/calendar';
import { options, type Division } from '../../astrology/divisions';
import { planets, position, sky, type Sky } from '../../astrology/sky';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { type Birth, describeBirth } from '../birth/birth';
import { styles, title, type Style } from '../charts/layout';
import type { RecordEntry } from '../library/library';
import { calculate } from '../reading/Compare';
import {
  CalendarReport,
  Diagram,
  Grid,
  MatchingReport,
  PeriodReport,
  PositionsReport,
  StrengthReport,
  YogaReport,
} from './ReportSections';

const sections = [
  'Charts',
  'Positions',
  'Panchang',
  'Strengths',
  'Dashas',
  'Transits',
  'Matching',
  'Yogas and Doshas',
];
const presets: Record<string, string[]> = {
  'One-page chart': ['Charts', 'Positions'],
  'Detailed Kundli': sections.slice(0, 5),
  'Divisional charts': ['Charts'],
  Dashas: ['Dashas'],
  Transits: ['Transits'],
  Panchang: ['Panchang'],
  Matching: ['Matching'],
  'Yogas and Doshas': ['Yogas and Doshas'],
};

export function Reports({
  partnerId,
  data,
  birth,
  entries,
  manual,
  hidden,
}: {
  data: Sky;
  birth: Birth;
  entries: RecordEntry[];
  manual?: Birth;
  partnerId: string;
  hidden: boolean;
}) {
  const [preset, pick] = useState('One-page chart');
  const [included, include] = useState(presets[preset]);
  const [chosen, choose] = useState<Division[]>(['D1', 'D9']);
  const [style, draw] = useState<Style>('North Indian');
  const [names, name] = useState(false);
  const [notes, note] = useState(false);
  const [details, show] = useState(false);
  const [paper, size] = useState('A4');
  const [horizontal, orient] = useState(false);
  const [date, when] = useState(() => dateISO(localDate(new Date(), data.site.zone)));
  const [other, pair] = useState(() => {
    const index = entries.findIndex((entry) => entry.id === partnerId);
    return index < 0 ? 0 : index + Number(!!manual);
  });
  const [swap, reverse] = useState(false);
  const others = [...(manual ? [manual] : []), ...entries.map((e) => e.birth)];
  const secondBirth = others[other];
  const second = secondBirth && calculate(secondBirth, data);
  const at = resolveWall(date, '12:00', data.site.zone)[0];
  const transit = Number.isFinite(at) ? sky(at, data.site, data.settings) : undefined;
  const onePage = preset === 'One-page chart';
  const has = (value: string) => included.includes(value);
  const valid =
    included.length > 0 &&
    (!has('Matching') || !!second) &&
    (!has('Transits') || !!transit) &&
    (!has('Charts') || chosen.length > 0);
  const setSection = (s: string, enabled: boolean) => {
    pick('Custom');
    include(enabled ? [...included, s] : included.filter((k) => k !== s));
  };
  const page = paper.toLowerCase() + (horizontal ? '-wide' : '-tall');
  const labels = [birth, ...(has('Matching') && secondBirth ? [secondBirth] : [])];
  return (
    <div className="reports">
      <section className="panel report no-print">
        <div className="row">
          <h2>Report preview</h2>
          <button type="button" className="text-btn" disabled={!valid} onClick={() => window.print()}>
            Print or save PDF
          </button>
        </div>
        <div className="fields">
          <ButtonRow
            caption
            label="Report type"
            value={preset}
            set={(k) => {
              pick(k);
              if (presets[k]) include(presets[k]);
              if (k === 'One-page chart') {
                choose(['D1', 'D9']);
                note(false);
                show(false);
                name(false);
                draw('North Indian');
              }
            }}
            items={[...Object.keys(presets), 'Custom']}
          />
          <label>
            Chart format
            <select value={style} onChange={(e) => draw(e.target.value as Style)}>
              {styles.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Paper
            <select value={paper} onChange={(e) => size(e.target.value)}>
              <option>A4</option>
              <option>Letter</option>
            </select>
          </label>
          <label>
            Orientation
            <select
              value={horizontal ? 'Landscape' : 'Portrait'}
              onChange={(e) => orient(e.target.value === 'Landscape')}
            >
              <option>Portrait</option>
              <option>Landscape</option>
            </select>
          </label>
        </div>
        <details>
          <summary>Choose report sections and charts</summary>
          <div className="report-choices">
            {sections.map((k) => (
              <BinaryChoice key={k} value={has(k)} set={(enabled) => setSection(k, enabled)}>
                {k}
              </BinaryChoice>
            ))}
          </div>
          {has('Charts') && (
            <div className="report-choices">
              {options.map((id) => (
                <BinaryChoice
                  key={id}
                  value={chosen.includes(id)}
                  set={(enabled) => {
                    pick('Custom');
                    choose(enabled ? [...chosen, id] : chosen.filter((x) => x !== id));
                  }}
                >
                  {title(id)}
                </BinaryChoice>
              ))}
            </div>
          )}
        </details>
        {has('Transits') && (
          <label>
            Transit date
            <input
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={date}
              onChange={(e) => when(e.target.value)}
            />
          </label>
        )}
        {has('Matching') &&
          (others.length ? (
            <>
              <label>
                Second chart
                <select value={other} onChange={(e) => pair(+e.target.value)}>
                  {others.map((b, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: The active comparison can intentionally include duplicate records.
                    <option key={i} value={i}>
                      {hidden ? 'Chart ' + (i + 1) : b.name || describeBirth(b)}
                    </option>
                  ))}
                </select>
              </label>
              <BinaryChoice value={swap} set={reverse}>
                Reverse scoring order
              </BinaryChoice>
            </>
          ) : (
            <p>Enter another birth in Compare or save a second chart.</p>
          ))}
        {!hidden && (
          <div className="report-choices">
            <BinaryChoice value={names} set={name}>
              Include names
            </BinaryChoice>
            <BinaryChoice value={details} set={show}>
              Birth details
            </BinaryChoice>
            <BinaryChoice
              value={notes}
              set={(enabled) => {
                note(enabled);
                pick('Custom');
              }}
            >
              Notes and events
            </BinaryChoice>
          </div>
        )}
        <p>
          Review the preview before sharing. Chart positions and dates can be identifying. Confirm the paper
          choice in the print dialog.
        </p>
        {!valid && <p role="alert">Choose at least one section, valid dates and any required charts.</p>}
      </section>
      {valid && (
        <section
          className={'report-sheet panel ' + page + (onePage ? ' brief' : '')}
          aria-label="Printable report"
        >
          <h2>Planets · {preset === 'Custom' ? 'Vedic chart' : preset}</h2>
          <p>
            {data.settings.zodiac} {data.offset.toFixed(4)}° · {data.settings.trueNode ? 'True' : 'Mean'}{' '}
            nodes · {data.settings.houses ?? 'Whole sign'} · {data.settings.reference ?? 'Lagna'}{' '}
            {data.settings.anchor} · {data.settings.year ?? 365.25} days · {data.settings.month ?? 'Amanta'}
          </p>
          {birth.precision === 'Approximate' && (
            <p>Approximate time. House and divisional placements may change.</p>
          )}
          {!hidden &&
            labels.map((b, i) => (
              <div key={i === 0 ? 'Primary' : 'Other'}>
                {names && <strong>{b.name}</strong>}
                {details && (
                  <p>
                    {describeBirth(b)} · {b.site?.zone}
                  </p>
                )}
                {notes && (
                  <>
                    <p>{b.notes}</p>
                    {b.events?.map((e) => (
                      <p key={e.date + e.note}>
                        {e.date} · {e.note}
                      </p>
                    ))}
                  </>
                )}
              </div>
            ))}
          {has('Charts') && (
            <div className="report-figures">
              {chosen.map((id) => (
                <Diagram key={id} data={data} style={style} id={id} />
              ))}
            </div>
          )}
          {has('Positions') && <PositionsReport data={data} />}
          {has('Panchang') && <CalendarReport data={data} />}
          {has('Strengths') && <StrengthReport data={data} />}
          {has('Yogas and Doshas') && <YogaReport data={data} />}
          {has('Dashas') && <PeriodReport data={data} />}
          {has('Transits') && transit && (
            <Grid
              title={'Transits · ' + date + ' · local noon'}
              headers={['Planet', 'Natal', 'Transit']}
              rows={planets.map((p, i) => [p, position(data.longitudes[i]), position(transit.longitudes[i])])}
            />
          )}
          {has('Matching') && second && (
            <MatchingReport first={swap ? second : data} second={swap ? data : second} />
          )}
        </section>
      )}
    </div>
  );
}
