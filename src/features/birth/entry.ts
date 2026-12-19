export function coordinate(input: string, axis: 'lat' | 'lon') {
  const m =
    /^([+-]?)(\d{1,3}(?:\.\d+)?)(?:[°\s]+(\d{1,2}(?:\.\d+)?)(?:[′'\s]+(\d{1,2}(?:\.\d+)?))?)?[°′'"″\s]*([NSEW]?)$/i.exec(
      input.trim(),
    );
  if (!m) return NaN;
  const [, prefix, d, min = '0', sec = '0', suffix] = m;
  const direction = suffix.toUpperCase();
  if (
    (prefix && direction) ||
    !(axis === 'lat' ? 'NS' : 'EW').includes(direction) ||
    +min >= 60 ||
    +sec >= 60 ||
    (d.includes('.') && m[3]) ||
    (min.includes('.') && m[4])
  )
    return NaN;
  const n = +d + +min / 60 + +sec / 3600;
  return prefix === '-' || direction === 'S' || direction === 'W' ? -n : n;
}
export function clockValue(input: string) {
  const m = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?\s*(am|pm)?$/i.exec(input.trim());
  if (!m) return '';
  const h = +m[1];
  if (m[4] ? h < 1 || h > 12 : h > 23) return '';
  const hour = m[4] ? (h % 12) + (m[4].toLowerCase() === 'pm' ? 12 : 0) : h;
  return String(hour).padStart(2, '0') + ':' + m[2] + (m[3] ? ':' + m[3] : '');
}
