import { project } from '../customVarga';
import { divide } from '../varga';
import { options, type Division } from '../divisions';
import type { Sky } from '../sky';

export const yogaCharts = options.filter((id) => id !== 'Sun' && id !== 'Moon');
export function yogaSky(data: Sky, id: Division) {
  return id === 'D1' ? data : project(data, (x) => divide(x, id));
}
