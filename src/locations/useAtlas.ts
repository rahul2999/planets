import { useEffect, useState } from 'react';

// Keep the city index off the initial network path. All search stays local.
export function useAtlas(requested: boolean) {
  const [atlas, setAtlas] = useState<typeof import('./atlas')>();
  useEffect(() => {
    if (requested && !atlas) {
      void import('./atlas')
        .then((module) => setAtlas(module))
        .catch(() => {
          // Built-in cities and manual coordinates remain available.
        });
    }
  }, [requested, atlas]);
  return atlas;
}
