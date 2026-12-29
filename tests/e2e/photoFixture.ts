// Minimal synthetic JPEG metadata without any pixels or identifying information.
export function photoFixture(little = true) {
  const bytes = new Uint8Array(112);
  bytes.set([255, 216, 255, 225, 0, 108, 69, 120, 105, 102, 0, 0]);
  const v = new DataView(bytes.buffer, 12);
  const short = (i: number, n: number) => v.setUint16(i, n, little);
  const long = (i: number, n: number) => v.setUint32(i, n, little);
  function tag(i: number, id: number, type: number, count: number, value: number) {
    short(i, id);
    short(i + 2, type);
    long(i + 4, count);
    long(i + 8, value);
  }
  short(0, little ? 0x4949 : 0x4d4d);
  short(2, 42);
  long(4, 8);
  short(8, 1);
  tag(10, 0x8769, 4, 1, 26);
  short(26, 2);
  tag(28, 0x9003, 2, 20, 56);
  tag(40, 0x9011, 2, 7, 76);
  bytes.set(new TextEncoder().encode('2024:11:03 01:30:00\0-05:00\0'), 68);
  return bytes;
}
