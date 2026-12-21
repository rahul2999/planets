self.onmessage = async (event: MessageEvent<string>) => {
  try {
    const result = await fetch(event.data, { mode: 'same-origin', credentials: 'omit' });
    if (!result.ok) throw Error('Unavailable');
    const bytes = await result.arrayBuffer();
    self.postMessage(bytes, { transfer: [bytes] });
  } catch {
    self.postMessage(null);
  }
};
export {};
