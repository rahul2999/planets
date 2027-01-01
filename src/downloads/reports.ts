import { chartHouses } from '../astrology/houses';
import { mansion, planets, type ChartPositions, type Sky } from '../astrology/sky';
import { chartFor } from '../astrology/varga';
import type { Period } from '../astrology/timing';

export function saveFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function positionsCSV(data: Sky, points: ChartPositions = data) {
  const cusps = chartHouses(data, points.longitudes);
  const header = 'Body,Sign,House,Longitude,Speed,Nakshatra,Pada,Ayanamsa,Nodes';
  const rows = chartFor(points, 'D1').bodies.map((body, i) => {
    const star = mansion(points.longitudes[i]);
    return [
      body.name,
      body.sign,
      cusps.find((h) => h.occupants.includes(i))?.number ?? '',
      points.longitudes[i].toFixed(6),
      points.speed[i].toFixed(6),
      star.name,
      star.pada,
      data.settings.zodiac,
      data.settings.trueNode ? 'True' : 'Mean',
    ].join(',');
  });
  return [header, ...rows, ''].join('\r\n');
}

export function calendarFile(period: Period, level: string) {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const start = stamp(period.start);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Planets//Vimshottari//EN',
    'BEGIN:VEVENT',
    'UID:' + start + '-' + level + '-' + period.lord + '@planets.local',
    'DTSTAMP:' + stamp(Date.now()),
    'DTSTART:' + start,
    'DTEND:' + stamp(period.end),
    'TRANSP:TRANSPARENT',
    'SUMMARY:' + planets[period.lord] + ' ' + level,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
