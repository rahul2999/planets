export const leads = { None: 0, '15 min': 15, '1 hour': 60, '1 day': 1440, '1 week': 10080 };
export type Reminder = { uid: string; title: string; at: number; end?: number };

function utc(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
}

// RFC 5545 counts bytes, including the space starting each continuation.
function fold(line: string) {
  const encoder = new TextEncoder();
  let result = '',
    bytes = 0;
  for (const point of line) {
    const size = encoder.encode(point).length;
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += point;
    bytes += size;
  }
  return result;
}

export function remindersFile(items: Reminder[], lead: keyof typeof leads, now = Date.now()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planets//Reminders//EN'];
  for (const { uid, title, at, end } of items) {
    const text = title
      .replace(/[\\,;]/g, '\\$&')
      .replace(/\r\n?|\n/g, '\\n')
      .replace(/\p{Cc}/gu, ' ');
    lines.push('BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + utc(now), 'DTSTART:' + utc(at));
    if (end !== undefined) lines.push('DTEND:' + utc(end));
    lines.push('TRANSP:TRANSPARENT', 'SUMMARY:' + text);
    if (leads[lead]) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + text,
        'TRIGGER:-PT' + leads[lead] + 'M',
        'END:VALARM',
      );
    }
    lines.push('END:VEVENT');
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
