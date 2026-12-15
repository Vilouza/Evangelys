import { claim, markSent, release } from "../src/ledger-logic";

export async function memoryBook(now = Date.now()) {
  const map = new Map<string, string>();
  const kv = {
    get: async (key: string) => map.get(key),
    put: async (key: string, value: string) => {
      map.set(key, value);
    },
    delete: async (key: string) => {
      map.delete(key);
    },
  };
  return {
    map,
    claim: (keys: string[]) => claim(kv, keys, now),
    markSent: (keys: string[], detail: string) => markSent(kv, keys, detail),
    release: (keys: string[]) => release(kv, keys),
  };
}
