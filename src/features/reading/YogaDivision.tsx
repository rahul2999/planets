import { useViewOption } from '../../app/chartReload';
import { ButtonRow } from '../../components/ButtonRow';
import { yogaCharts } from '../../astrology/yogas/division';
import { useNames } from '../charts/names';

export function YogaDivision() {
  const [id, pick] = useViewOption('yogaDivision', 'D1');
  const names = useNames();
  return (
    <ButtonRow
      className="no-print"
      label="Yoga chart"
      items={yogaCharts}
      value={id}
      set={pick}
      accessible={names.title}
    />
  );
}
