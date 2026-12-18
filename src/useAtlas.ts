import { useEffect, useState } from 'react';

export function useAtlas() {
  const [atlas, setAtlas] = useState<typeof import('./atlas')>();
  useEffect(() => { void import('./atlas').then(module => setAtlas(module)).catch(() => {}); }, []);
  return atlas;
}
