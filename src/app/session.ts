import { createContext, useContext } from 'react';
export type StorageAccess = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export const persistent: StorageAccess = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
  removeItem: (k) => localStorage.removeItem(k),
};
export function inMemory(): StorageAccess {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
export const Session = createContext(persistent);
export function useSession() {
  const storage = useContext(Session);
  return { storage, privateMode: storage !== persistent };
}
