import { useState } from 'react';
import { useViewOption } from '../../app/chartReload';
import { categories, fingers, references, zones } from '../../astrology/reference';
import type { Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';

const sources = {
  Karakas:
    'Chara roles ranked by natal arc · Brihat Parashara Hora Shastra, Karakas. Eight bodies include Rahu in reverse.',
  'Nara Chakra':
    'Fixed star map from Krittika · Nakshatra Mandala, British Association of Vedic Astrology (2009). A symbolic image only, with natal occupants shown.',
  Fingers:
    'Finger mounts · What You Should Know About Palmistry. Apollo represents the Sun in this palmistry convention.',
  Deities: 'Presiding deities of the seven classical planets · Brihat Parashara Hora Shastra 3.18.',
  Rulers:
    'Amsa names for natal placements in sixteen divisions · Brihat Parashara Hora Shastra, chapter 6. D1 shows sign lords.',
};
function Diagram({ hand, selected }: { hand: boolean; selected: string }) {
  const labels = hand ? fingers : zones;
  return (
    <svg
      viewBox="0 0 264 186"
      role="img"
      aria-label={
        hand ? 'Planetary finger mounts from index to little finger' : 'Nara Chakra regions from head to feet'
      }
    >
      <g stroke="currentColor" fill="var(--wash)" strokeWidth="1.5" strokeLinejoin="round">
        {hand ? (
          <path d="M52 173 Q22 142 6 106 Q5 91 18 98 L37 116 L35 51 Q35 32 49 38 Q54 40 54 51 L56 87 L57 29 Q59 10 73 20 L76 30 L76 86 L80 45 Q84 30 96 41 L96 90 L101 67 Q108 53 116 68 L115 126 Q112 147 98 173 Z" />
        ) : (
          <>
            <circle cx="68" cy="21" r="15" />
            <path d="M61 36 L60 41 L43 45 L22 99 L30 103 L49 68 L52 98 L48 111 L54 169 L47 178 H62 L68 117 L74 178 H89 L82 169 L88 111 L84 98 L87 68 L106 103 L114 99 L93 45 L76 41 L75 36 Z" />
          </>
        )}
      </g>
      {labels.map((label, i) => {
        const [x, y] = hand
          ? [
              [44, 48],
              [66, 30],
              [88, 46],
              [108, 72],
            ][i]
          : [
              [68, 20],
              [110, 98],
              [68, 64],
              [68, 105],
              [78, 153],
            ][i];
        const end = hand ? [92, 15, 43, 70][i] : 20 + i * 36;
        return (
          <g key={label} fill={selected === label ? 'var(--accent)' : 'currentColor'}>
            <path
              d={'M' + x + ' ' + y + ' L137 ' + end + ' H164'}
              stroke="currentColor"
              opacity=".5"
              fill="none"
            />
            <circle cx={x} cy={y} r={selected === label ? 6 : 3} />
            <text x="170" y={end + 5} fontSize="14" fontWeight={selected === label ? 700 : 500}>
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function References({ data }: { data: Sky }) {
  const [eight, setEight] = useViewOption('eightKarakas', false);
  const [section, set] = useState<(typeof categories)[number]>('All');
  const [query, search] = useState('');
  const [zone, focus] = useState('Whole body');
  const index = references(data, eight);
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = index.filter(
    (r) =>
      (section === 'All' || r.category === section) &&
      (section !== 'Nara Chakra' || zone === 'Whole body' || r.zone === zone) &&
      words.every((w) => [r.name, r.description, r.category, r.zone].join(' ').toLowerCase().includes(w)),
  );
  return (
    <section className="panel report reference">
      <h2>Visual references</h2>
      <label>
        Search references
        <input
          type="search"
          placeholder="Try Swati, Jupiter or D30"
          value={query}
          onChange={(e) => search(e.currentTarget.value)}
        />
      </label>
      <ButtonRow
        label="Reference topic"
        items={categories}
        value={section}
        set={(v) => {
          set(v);
          focus('Whole body');
        }}
      />
      {!matches.length && (
        <p>
          No matches.{' '}
          <button
            type="button"
            onClick={() => {
              set('All');
              search('');
              focus('Whole body');
            }}
          >
            Clear filters
          </button>
        </p>
      )}
      {Object.entries(sources).map(([name, source]) => {
        const rows = matches.filter((r) => r.category === name);
        if (!rows.length && name !== section) return null;
        return (
          <section key={name} aria-label={name}>
            <h3>{name}</h3>
            <p>{source}</p>
            {name === 'Karakas' && (
              <ButtonRow
                label="Karaka scheme"
                items={['7 bodies', '8 bodies']}
                value={eight ? '8 bodies' : '7 bodies'}
                set={(v) => setEight(v === '8 bodies')}
              />
            )}
            {name === 'Nara Chakra' && (
              <>
                <Diagram hand={false} selected={zone} />
                <ButtonRow
                  label="Nara region"
                  items={['Whole body', ...zones]}
                  value={zone}
                  set={(v) => {
                    set('Nara Chakra');
                    focus(v);
                  }}
                />
              </>
            )}
            {name === 'Fingers' && <Diagram hand selected="" />}
            <dl>
              {rows.map((r) => (
                <div key={r.name}>
                  <dt>{r.name}</dt>
                  <dd>{r.description}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </section>
  );
}
