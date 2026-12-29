import { amsa } from './amsa';
import { house, signOf } from './placements';
import { gandanta } from './sensitive';
import { day, mansion, planets, sky, type Sky } from './sky';
import { starGuide } from './starStudy';
import { children, current, dasha } from './timing';
import { eclipsePeaks } from './transits';

export function runningPeriods(s: Sky, now: number) {
  if (now < s.at || now >= s.at + 120 * (s.settings.year ?? 365.25) * day) return;
  const major = current(now, dasha(s.at, s.longitudes[1], s.settings.year));
  if (!major) return;
  const minor = current(now, children(major));
  return minor ? { major, minor } : undefined;
}
export const traditions = ['Nakshatras', 'Doshas', 'D30', 'Vimshottari', 'Eclipses', 'Transits'] as const;

export function practiceNote(s: Sky, topic: (typeof traditions)[number], now: number) {
  const moon = s.longitudes[1];
  switch (topic) {
    case 'Nakshatras': {
      const star = mansion(moon);
      return {
        fact: star.name + ' · Pada ' + star.pada + ' · ' + starGuide[star.index].deity,
        text: 'The Nakshatra Sukta pairs stars with divine figures in ritual invocations. The deity shown comes from the birth Moon’s star in the 27-star guide. For reflection, look up that figure’s role in the invocation. A star deity and a period lord have different roles.',
        source: 'Taittiriya Brahmana 3.1 · Nakshatra rites',
      };
    }
    case 'Doshas':
      return {
        fact: 'Natal Moon · ' + (gandanta(moon) ? 'Inside' : 'Outside') + ' the Gandanta band',
        text: 'Gandanta means a junction. The tradition describes shanti, a rite for peace, around particular birth transitions. This example uses the chart’s 0°48′ window on each side of the water to fire boundaries. The text uses time units, so this angular screen is only one convention. A match implies no harm or obligation.',
        source: 'Brihat Parashara Hora Shastra 92 · Gandanta and rites for peace',
      };
    case 'D30':
      return {
        fact: 'Trimshamsha · Lagna ' + amsa(s.asc, 'D30') + ' · Moon ' + amsa(moon, 'D30'),
        text: 'These are the figures associated with the unequal portions containing the natal Lagna and Moon. The tradition uses D30 to consider difficulties and D20 to study worship. A modern reflection prompt is to name a resource you can draw on when something feels hard.',
        source: 'Brihat Parashara Hora Shastra 6–7 · Divisions and their uses',
      };
    case 'Vimshottari': {
      const pair = runningPeriods(s, now);
      return {
        fact: pair
          ? 'Current major and sub-period · ' + planets[pair.major.lord] + ' / ' + planets[pair.minor.lord]
          : 'Outside the birth chart’s 120-year cycle',
        text: 'Some period readings mention reciting sacred names. For example, the chapter on Jupiter’s major period mentions the Vishnu Sahasranama under particular conditions in Saturn’s sub-period. This example illustrates a textual tradition, independent of your current pair. It refers to the full hymn of a thousand names. No individual verse or mantra is assigned by star or Pada.',
        source:
          'Brihat Parashara Hora Shastra 56 · Jupiter sub-periods. Mahabharata, Anushasana Parva 149 · Vishnu Sahasranama',
      };
    }
    case 'Eclipses': {
      const [kind, event] = [...eclipsePeaks(now)].sort((a, b) => +a[1].peak.date - +b[1].peak.date)[0];
      return {
        fact:
          'Next global peak · ' +
          kind +
          ' · ' +
          event.peak.date.toLocaleString('en-GB', {
            timeZone: s.site.zone,
            dateStyle: 'medium',
            timeStyle: 'short',
          }) +
          ' ' +
          s.site.zone,
        text: 'The account of an eclipse gathering at Kurukshetra describes ritual bathing and gifts. A contemporary reflection could focus on generosity. The global peak is shown in the chart’s time zone. Local visibility varies.',
        source: 'Bhagavata Purana 10.82 · Gathering at Kurukshetra',
      };
    }
    case 'Transits': {
      const jupiter = sky(now, s.site, s.settings).longitudes[4];
      return {
        fact: 'Jupiter now · H' + house(signOf(jupiter), signOf(moon)) + ' from the birth Moon',
        text: 'Varahamihira counts transits from the natal Moon. His discussion of offerings associates Jupiter with yellow flowers and also describes generosity and study. Jupiter is a fixed example here. Its changing house provides context only.',
        source: 'Brihat Samhita · Graha Gocara, verses 1–3 and 47–48',
      };
    }
  }
}
