import { ButtonRow } from '../../components/ButtonRow';
import { sections } from './destinations';
export function JumpRow({ tab, count }: { tab: keyof typeof sections; count?: number }) {
  const entries = sections[tab];
  const title = (id: string) => entries.find((row) => row[0] === id)?.[1] ?? id;
  return (
    <ButtonRow
      className="no-print jump-row"
      label={'Jump to ' + tab.toLowerCase()}
      items={entries.map(([id]) => id)}
      display={(id) => (id === 'yoga-title' ? title(id) + ' · ' + count : title(id))}
      accessible={(id) =>
        id === 'yoga-title'
          ? title(id) + ' · ' + count + (count === 1 ? ' match' : ' matches')
          : 'Go to ' + title(id)
      }
      set={(id) => {
        const el = document.getElementById(id);
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: 'start' });
      }}
    />
  );
}
