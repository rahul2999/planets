import { packSearch } from '../locations/packSearch';
let find: ReturnType<typeof packSearch> | undefined;
self.onmessage = async ({ data }) => {
  if (data.url) {
    try {
      const response = await fetch(data.url, { mode: 'same-origin', credentials: 'omit' });
      if (!response.ok || !response.body) throw Error('Unavailable');
      const source = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text();
      find = packSearch(source, data.country);
      self.postMessage({ ready: true });
    } catch {
      self.postMessage({ failed: true });
    }
  } else if (find) self.postMessage({ query: data.query, matches: find(data.query) });
};
