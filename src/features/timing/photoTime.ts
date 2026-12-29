// Inspect only the JPEG APP1 Exif directory. No decoding, GPS or file-system dates.
export function photoTime(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] !== 255 || bytes[1] !== 216) return;
  let p = 2;
  while (p + 4 <= bytes.length && bytes[p] === 255) {
    if (bytes[p + 1] === 255) {
      p++;
      continue;
    }
    const marker = bytes[p + 1];
    if (marker === 218 || marker === 217) return;
    const length = bytes[p + 2] * 256 + bytes[p + 3];
    if (length < 2 || p + 2 + length > bytes.length) return;
    if (marker === 225 && length >= 16 && [69, 120, 105, 102, 0, 0].every((n, i) => bytes[p + 4 + i] === n)) {
      return exif(new DataView(buffer, p + 10, length - 8));
    }
    p += length + 2;
  }
}
function exif(view: DataView) {
  const little = view.getUint16(0) === 0x4949;
  if (!little && view.getUint16(0) !== 0x4d4d) return;
  const u16 = (n: number) => view.getUint16(n, little);
  const u32 = (n: number) => view.getUint32(n, little);
  if (u16(2) !== 42) return;
  function entry(dir: number, tag: number, type: number, count: number) {
    if (dir < 8 || dir + 2 > view.byteLength) return;
    const end = dir + 2 + u16(dir) * 12;
    if (end > view.byteLength) return;
    for (let k = dir + 2; k < end; k += 12) {
      if (u16(k) === tag && u16(k + 2) === type && u32(k + 4) === count) return u32(k + 8);
    }
  }
  const dir = entry(u32(4), 0x8769, 4, 1);
  if (!dir) return;
  function ascii(tag: number, count: number) {
    const start = entry(dir ?? 0, tag, 2, count);
    if (!start || start + count > view.byteLength || view.getUint8(start + count - 1) !== 0) return '';
    return new TextDecoder().decode(new Uint8Array(view.buffer, view.byteOffset + start, count - 1));
  }
  const match = /^(\d{4}):(\d\d):(\d\d) ((?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)$/.exec(ascii(0x9003, 20));
  if (!match) return;
  const date = match.slice(1, 4).join('-');
  if (
    !Number.isFinite(Date.parse(date)) ||
    date < '1900-01-01' ||
    date > '2100-12-31' ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    return;
  const offset = ascii(0x9011, 7);
  return {
    date,
    time: match[4],
    offset: /^[+-](?:[01]\d|2[0-3]):[0-5]\d$/.test(offset) ? offset : undefined,
  };
}
