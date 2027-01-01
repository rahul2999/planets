import { useChartDisplay } from '../charts/names';
import { OverviewReport, HouseReport, SpecialReport, SahamReport } from './DetailReports';
import { YogaDivision } from '../reading/YogaDivision';
import { BinaryChoice } from '../../components/BinaryChoice';
import { ButtonRow } from '../../components/ButtonRow';
import { useState } from 'react';
import { dateISO } from '../../astrology/calendar';
import { options } from '../../astrology/divisions';
import { useViewOption } from '../../app/chartReload';
import { sections, presets } from './presets';
import { chartBodies } from '../../astrology/chart';
import { displayPositions, position, sky, type Sky } from '../../astrology/sky';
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

export function Reports({
  fixedPair = false,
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
  fixedPair?: boolean;
  hidden: boolean;
}) {
  const [yogaDivision] = useViewOption('yogaDivision', 'D1');
  const [preset, pick] = useViewOption('report', fixedPair ? 'Matching' : 'One-page chart');
  const [included, include] = useViewOption('sections', presets[preset] ?? []);
  const [chosen, choose] = useViewOption('divisions', ['D1', 'D9']);
  const [style, draw] = useViewOption('format', 'North Indian');
  const [view, read] = useViewOption('reportSection', 'All');
  const [names, name] = useState(false);
  const [notes, note] = useState(false);
  const [details, show] = useState(false);
  const [paper, size] = useViewOption('paper', 'A4');
  const [horizontal, orient] = useViewOption('landscape', false);
  const [date, when] = useViewOption('reportDate', dateISO(localDate(new Date(), data.site.zone)));
  const [selected, pair] = useViewOption('partnerId', partnerId);
  const [swap, reverse] = useViewOption('reverseReport', false);
  const others = [...(manual ? [{ id: '', birth: manual }] : []), ...entries];
  const secondBirth = others.find((entry) => entry.id === selected)?.birth;
  const second = secondBirth && calculate(secondBirth, data);
  const at = resolveWall(date, '12:00', data.site.zone)[0];
  const transit = Number.isFinite(at) ? sky(at, data.site, data.settings) : undefined;
  const onePage = preset === 'One-page chart';
  const has = (value: string) => included.includes(value);
  const { outer } = useChartDisplay();
  const live = has('Transits') && transit && displayPositions(transit, outer);
  const valid =
    included.length > 0 &&
    (!has('Matching') || !!second) &&
    (!has('Transits') || !!transit) &&
    (!has('Charts') || chosen.length > 0);
  const setSection = (s: string, enabled: boolean) => {
    read('All');
    pick('Custom');
    include(enabled ? [...included, s] : included.filter((k) => k !== s));
  };
  const page = paper.toLowerCase() + (horizontal ? '-wide' : '-tall');
  const labels = [birth, ...(has('Matching') && secondBirth ? [secondBirth] : [])];
  const order = sections.filter(has);
  const focus = order.includes(view) && order.length > 1 && !onePage ? view : 'All';
  const content: Record<string, React.ReactNode> = {
    Overview: <OverviewReport data={data} />,
    Charts: (
      <div className="report-figures">
        {chosen.map((id) => (
          <Diagram key={id} data={data} style={style} id={id} />
        ))}
      </div>
    ),
    Positions: <PositionsReport data={data} />,
    Houses: <HouseReport data={data} />,
    'Special points': <SpecialReport data={data} />,
    Sahams: <SahamReport data={data} />,
    Panchang: <CalendarReport data={data} />,
    Strengths: <StrengthReport data={data} />,
    'Yogas and Doshas': <YogaReport data={data} division={yogaDivision} />,
    Dashas: <PeriodReport data={data} />,
    Transits: live && (
      <Grid
        title={'Transits · ' + date + ' · local noon'}
        headers={['Planet', 'Natal', 'Transit']}
        rows={live.longitudes.map((v, i) => [
          chartBodies[i].name,
          position(displayPositions(data, outer).longitudes[i]),
          position(v),
        ])}
      />
    ),
    Matching: second && <MatchingReport first={swap ? second : data} second={swap ? data : second} />,
  };
  return (
    <div className="reports">
      <section className="panel report no-print">
        <div className="row">
          <h2>Report preview</h2>
          <button type="button" className="text-btn" disabled={!valid} onClick={() => window.print()}>
            Print or save PDF
          </button>
        </div>
        <ButtonRow
          caption
          label="Report type"
          value={preset}
          set={(k) => {
            read('All');
            pick(k);
            if (presets[k]) {
              include(presets[k]);
              if (!chosen.length && presets[k].includes('Charts')) choose(['D1', 'D9']);
            }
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
        <details>
          <summary>
            Options ·{' '}
            {hidden || !(names || details || notes) ? 'Personal details hidden' : 'Personal details included'}
          </summary>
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
          {has('Yogas and Doshas') && preset !== 'Yogas and Doshas' && focus !== 'Yogas and Doshas' && (
            <>
              <p>Yoga chart · {yogaDivision}</p>
              <YogaDivision />
            </>
          )}
          <div className="fields">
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
          <p>Confirm the paper size in the print dialog. Chart positions and dates can be identifying.</p>
        </details>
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
        {has('Yogas and Doshas') && (preset === 'Yogas and Doshas' || focus === 'Yogas and Doshas') && (
          <YogaDivision />
        )}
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
              {!fixedPair && (
                <label>
                  Second chart
                  <select value={selected} onChange={(e) => pair(e.target.value)}>
                    {!secondBirth && (
                      <option value={selected} disabled>
                        Choose a chart
                      </option>
                    )}
                    {others.map(({ id, birth: b }, i) => (
                      <option key={id} value={id}>
                        {hidden ? 'Chart ' + (i + 1) : b.name || describeBirth(b)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <BinaryChoice value={swap} set={reverse}>
                Reverse scoring order
              </BinaryChoice>
            </>
          ) : (
            <p>Enter another birth in Compare or save a second chart.</p>
          ))}
        {valid && !onePage && order.length > 1 && (
          <>
            <ButtonRow
              label="Read section"
              items={['All', ...order]}
              value={focus}
              set={read}
              accessible={(s) => 'Read ' + s}
            />
            {focus !== 'All' && <p>PDF includes all selected sections.</p>}
          </>
        )}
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
                        {e.date} · {e.time ?? 'Approximate noon'} {e.zone ?? e.site?.zone} · {e.note}
                      </p>
                    ))}
                  </>
                )}
              </div>
            ))}
          {order.map((key) => (
            <div
              key={key}
              className={focus === 'All' || focus === key ? 'report-part' : 'report-part print-only-row'}
            >
              {content[key]}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
