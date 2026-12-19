import { DeltaT_EspenakMeeus } from 'astronomy-engine';

// January TT−UT1 (seconds). USNO Earth Orientation Department, deltat.data
// 2000–2026, then the annual January estimates in deltat.preds to 2033.
const january = [
  63.8285, 64.0908, 64.2998, 64.4734, 64.5736, 64.6876, 64.8452, 65.1464, 65.4573, 65.7768, 66.0699, 66.3246,
  66.603, 66.9069, 67.281, 67.6439, 68.1024, 68.5927, 68.9676, 69.2202, 69.3612, 69.3594, 69.2945, 69.2039,
  69.1752, 69.1377, 69.1099, 69.14, 69.34, 69.63, 69.97, 70.32, 70.62, 70.98,
];

export function deltaT(ut: number) {
  // Astronomy Engine passes UT days from noon on the J2000 date.
  if (ut < -365.5) return DeltaT_EspenakMeeus(ut);
  const ms = Date.UTC(2000, 0, 1, 12) + ut * 86400000;
  const year = new Date(ms).getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  const fraction = (ms - start) / (Date.UTC(year + 1, 0, 1) - start);
  const i = year - 2000;
  const last = january.length - 1;
  if (i >= last) {
    // Extend the recent slope with secular curvature (32 seconds per
    // century squared). Actual future Earth rotation is unknown.
    const years = i - last + fraction;
    return january[last] + 0.33 * years + 0.0032 * years * years;
  }
  const a = i < 0 ? DeltaT_EspenakMeeus(-365.5) : january[i];
  return a + (january[i + 1] - a) * fraction;
}
