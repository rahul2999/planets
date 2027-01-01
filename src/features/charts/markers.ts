// Reserve room for the sign label above the markers. D2 can put all
// twelve bodies in just two signs, including the small corner triangles.
export function markerPitch(count: number, triangle: boolean, side: boolean, east: boolean) {
  const rows = Math.ceil(count / 3);
  if (east && triangle) {
    if (count <= 2) return 25;
    return Math.min(21, Math.floor(48 / rows));
  }
  if (triangle) {
    if (count <= 2) return side ? 28 : 37;
    const width = side ? 22 : rows === 1 ? 30 : 24;
    return Math.min(width, Math.floor(54 / rows));
  }
  if (count <= 2) return 37;
  return Math.min(30, Math.floor(69 / rows));
}

// Cut the circle at its widest gap. Pool overlapping neighbours around their
// mean angle, leaving the true longitude of each tick untouched.
export function markerAngles(values: number[]) {
  const sorted = values
    .map((v, i) => ({ angle: ((v % 360) + 360) % 360, i }))
    .sort((a, b) => a.angle - b.angle);
  const gaps = sorted.map(
    (p, i) => p.angle - (i ? sorted[i - 1].angle : sorted[sorted.length - 1].angle - 360),
  );
  const start = gaps.indexOf(Math.max(...gaps));
  const ordered = [
    ...sorted.slice(start),
    ...sorted.slice(0, start).map((p) => ({ ...p, angle: p.angle + 360 })),
  ];
  const separation = 14;
  const groups: { center: number; size: number }[] = [];
  ordered.forEach((p, i) => {
    let center = p.angle - i * separation;
    let size = 1;
    while (groups.length && groups[groups.length - 1].center > center) {
      const last = groups.pop();
      if (!last) break;
      center = (center * size + last.center * last.size) / (size + last.size);
      size += last.size;
    }
    groups.push({ center, size });
  });
  const result = [...values];
  groups
    .flatMap((g) => Array(g.size).fill(g.center))
    .forEach((offset, i) => {
      result[ordered[i].i] = offset + i * separation;
    });
  return result;
}
