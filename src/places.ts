// Starter list of approximate city centres. Keep free text available for other birthplaces.
export interface Place {
  name: string;
  zone: string;
  lat: number;
  lon: number;
}

const centres: [string, string, number, number][] = [
  ['New Delhi, India', 'Asia/Kolkata', 28.61, 77.21],
  ['Mumbai, India', 'Asia/Kolkata', 19.08, 72.88],
  ['Bengaluru, India', 'Asia/Kolkata', 12.97, 77.59],
  ['Chennai, India', 'Asia/Kolkata', 13.08, 80.27],
  ['Kolkata, India', 'Asia/Kolkata', 22.57, 88.36],
  ['Hyderabad, India', 'Asia/Kolkata', 17.39, 78.49],
  ['Ahmedabad, India', 'Asia/Kolkata', 23.02, 72.57],
  ['Jaipur, India', 'Asia/Kolkata', 26.91, 75.79],
  ['Pune, India', 'Asia/Kolkata', 18.52, 73.86],
  ['Lucknow, India', 'Asia/Kolkata', 26.85, 80.95],
  ['Chandigarh, India', 'Asia/Kolkata', 30.73, 76.78],
  ['Patna, India', 'Asia/Kolkata', 25.61, 85.14],
  ['Varanasi, India', 'Asia/Kolkata', 25.32, 82.97],
  ['Kochi, India', 'Asia/Kolkata', 9.93, 76.27],
  ['Gurugram, India', 'Asia/Kolkata', 28.46, 77.03],
  ['Kathmandu, Nepal', 'Asia/Kathmandu', 27.72, 85.32],
  ['Karachi, Pakistan', 'Asia/Karachi', 24.86, 67.01],
  ['Colombo, Sri Lanka', 'Asia/Colombo', 6.93, 79.86],
  ['Dhaka, Bangladesh', 'Asia/Dhaka', 23.81, 90.41],
  ['Dubai, UAE', 'Asia/Dubai', 25.2, 55.27],
  ['Singapore', 'Asia/Singapore', 1.35, 103.82],
  ['Hong Kong', 'Asia/Hong_Kong', 22.32, 114.17],
  ['Tokyo, Japan', 'Asia/Tokyo', 35.68, 139.69],
  ['Beijing, China', 'Asia/Shanghai', 39.9, 116.41],
  ['Bangkok, Thailand', 'Asia/Bangkok', 13.76, 100.5],
  ['London, UK', 'Europe/London', 51.51, -0.13],
  ['Paris, France', 'Europe/Paris', 48.86, 2.35],
  ['Berlin, Germany', 'Europe/Berlin', 52.52, 13.4],
  ['Madrid, Spain', 'Europe/Madrid', 40.42, -3.7],
  ['Nairobi, Kenya', 'Africa/Nairobi', -1.29, 36.82],
  ['Cape Town, South Africa', 'Africa/Johannesburg', -33.92, 18.42],
  ['Cairo, Egypt', 'Africa/Cairo', 30.04, 31.24],
  ['New York, USA', 'America/New_York', 40.71, -74.01],
  ['San Francisco, USA', 'America/Los_Angeles', 37.77, -122.42],
  ['Los Angeles, USA', 'America/Los_Angeles', 34.05, -118.24],
  ['Chicago, USA', 'America/Chicago', 41.88, -87.63],
  ['Houston, USA', 'America/Chicago', 29.76, -95.37],
  ['Seattle, USA', 'America/Los_Angeles', 47.61, -122.33],
  ['Toronto, Canada', 'America/Toronto', 43.65, -79.38],
  ['Vancouver, Canada', 'America/Vancouver', 49.28, -123.12],
  ['Mexico City, Mexico', 'America/Mexico_City', 19.43, -99.13],
  ['São Paulo, Brazil', 'America/Sao_Paulo', -23.55, -46.63],
  ['Sydney, Australia', 'Australia/Sydney', -33.87, 151.21],
  ['Melbourne, Australia', 'Australia/Melbourne', -37.81, 144.96],
  ['Auckland, New Zealand', 'Pacific/Auckland', -36.85, 174.76],
];

export const places: Place[] = centres.map(([name, zone, lat, lon]) => ({ name, zone, lat, lon }));

export function findPlaces(query: string) {
  const clean = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const term = clean(query.trim()).replace('bangalore', 'bengaluru').replace('bombay', 'mumbai')
    .replace('calcutta', 'kolkata').replace('gurgaon', 'gurugram');
  return places.filter(place => clean(place.name).includes(term));
}

export function localDate(at: Date, zone: string) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(at);
  const part = (key: string) => Number(parts.find(p => p.type === key)?.value);
  return Date.UTC(part('year'), part('month') - 1, part('day'));
}

// Approximate solar events for the selected civil day. Coordinates use east-positive longitude.
export function daylight(at: Date, { zone, lat, lon }: Place) {
  const day = localDate(at, zone);
  const year = new Date(day).getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  const angle = 2 * Math.PI * (day - start) / (Date.UTC(year + 1, 0, 1) - start);
  const { sin, cos, tan, acos, PI } = Math;
  const equation = 229.18 * (0.000075 + 0.001868 * cos(angle) - 0.032077 * sin(angle)
    - 0.014615 * cos(2 * angle) - 0.040849 * sin(2 * angle));
  const declination = 0.006918 - 0.399912 * cos(angle) + 0.070257 * sin(angle)
    - 0.006758 * cos(2 * angle) + 0.000907 * sin(2 * angle)
    - 0.002697 * cos(3 * angle) + 0.00148 * sin(3 * angle);
  const rad = PI / 180;
  const limit = cos(90.833 * rad) / (cos(lat * rad) * cos(declination)) - tan(lat * rad) * tan(declination);
  if (Math.abs(limit) > 1) return null;
  const noon = 720 - 4 * lon - equation;
  const half = 4 * acos(limit) / rad;
  const event = (minutes: number) => new Date(day + Math.round(minutes) * 60000);
  return { sunrise: event(noon - half), sunset: event(noon + half) };
}
