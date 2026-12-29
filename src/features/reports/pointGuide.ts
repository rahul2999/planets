import { signs } from '../../astrology/chart';
import { house, signOf } from '../../astrology/placements';
import { points } from '../../astrology/points';
import { fortune, sahams } from '../../astrology/sahams';
import { degrees, difference, lords, mansion, planets, position, type Sky } from '../../astrology/sky';
import { divide } from '../../astrology/varga';

const groups = {
  'Special Lagnas': {
    'Sree Lagna': 'Lagna plus 27 times the Moon’s longitude.',
    'Indu Lagna': 'Combines the ninth lords from Lagna and the Moon and keeps the Moon’s degree.',
    'Bhava Lagna': 'From the sunrise Sun, advance one sign every two hours.',
    'Hora Lagna': 'From the sunrise Sun, advance one sign every hour.',
    'Ghati Lagna': 'From the sunrise Sun, advance one sign every 24 minutes.',
    'Vighati Lagna': 'From the sunrise Sun, advance one sign every two minutes.',
    'Pranapada Lagna': 'Uses the Sun, its sign modality and time since sunrise.',
  },
  'Lunar and rising points': {
    Kunda: 'Lagna longitude multiplied by 81.',
    'Bhrigu Bindu': 'Halfway along the forward arc from Rahu to the Moon.',
    Yogi: 'Sun plus Moon plus 93°20′. The sign ruler is the Sahayogi.',
    Avayogi: 'Count 186°40′ forward from Yogi.',
  },
  'Solar Upagrahas': {
    Dhuma: 'Sun plus 133°20′.',
    Vyatipata: 'Dhuma reflected across 0° Aries.',
    Parivesha: 'Opposite Vyatipata.',
    Indrachapa: 'Parivesha reflected across 0° Aries.',
    Upaketu: 'Indrachapa plus 16°40′.',
  },
  'Timed Upagrahas': {
    Gulika: 'Lagna at the start of Saturn’s portion.',
    Mandi: 'Lagna at the middle of Saturn’s portion.',
    Kala: 'Lagna at the start of the Sun’s portion.',
    Mrityu: 'Lagna at the start of the Mars portion.',
    Arthaprahara: 'Lagna at the start of the Mercury portion.',
    Yamaghantaka: 'Lagna at the start of the Jupiter portion.',
  },
  'Prashna Sphutas': {
    'Prana sphuta': 'Five times Lagna plus Gulika.',
    'Deha sphuta': 'Eight times the Moon plus Gulika.',
    'Mrityu sphuta': 'Seven times Gulika plus the Sun.',
    Trisphuta: 'Lagna plus Moon plus Gulika.',
  },
};

export function pointPlacement(data: Sky, angle: number) {
  const star = mansion(angle);
  const distances = data.longitudes.map((v) => Math.abs(difference(v, angle)));
  const distance = Math.min(...distances);
  const nearest = distances.flatMap((v, i) => (v === distance ? [planets[i]] : [])).join(' / ');
  return {
    longitude: position(angle),
    house: house(signOf(angle), signOf(data.asc)),
    lord: planets[lords[signOf(angle)]],
    star: star.name + ' · Pada ' + star.pada + ' · ' + star.lord,
    navamsha: signs[signOf(divide(angle, 'D9'))],
    nearest: nearest + ' · ' + degrees(distance),
  };
}

export function specialGuide(data: Sky) {
  const values = points(data);
  return Object.entries(groups).map(([title, definitions]) => ({
    title,
    rows: Object.entries(definitions).flatMap(([name, note]) =>
      Number.isFinite(values[name]) ? [{ name, note, ...pointPlacement(data, values[name]) }] : [],
    ),
  }));
}

export function sahamGuide(data: Sky) {
  const rows = sahams(data);
  if (!rows.length) return;
  const day = rows[0].daylight;
  return {
    day,
    fortuna: position(fortune(data, day).fortuna),
    rows: rows.map((r) => ({
      name: r.name,
      note: r.formula + (r.correction ? ' + 30°' : ''),
      ...pointPlacement(data, r.angle),
    })),
  };
}
