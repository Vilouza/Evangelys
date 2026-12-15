/** Fenêtre pendant laquelle un envoi en cours bloque un second essai. */
export const LOCK_MS = 120_000;

export interface Kv {
  get(key: string): Promise<string | undefined>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<unknown>;
}

export type Claim =
  | { status: "ok" }
  | { status: "sent"; detail?: string }
  | { status: "inflight" };

export async function claim(kv: Kv, keys: string[], now: number): Promise<Claim> {
  if (keys.length === 0) throw new Error("aucune clé");
  for (const key of keys) {
    const cur = await kv.get(key);
    if (cur === "sent") {
      const detail = await kv.get(`${key}:detail`);
      return { status: "sent", detail };
    }
    if (cur?.startsWith("inflight:")) {
      const t = Number(cur.slice("inflight:".length));
      if (Number.isFinite(t) && now - t < LOCK_MS) return { status: "inflight" };
    }
  }
  for (const key of keys) await kv.put(key, `inflight:${now}`);
  return { status: "ok" };
}

export async function markSent(kv: Kv, keys: string[], detail: string): Promise<void> {
  for (const key of keys) {
    await kv.put(key, "sent");
    await kv.put(`${key}:detail`, detail);
  }
}

export async function release(kv: Kv, keys: string[]): Promise<void> {
  for (const key of keys) {
    const cur = await kv.get(key);
    if (cur?.startsWith("inflight:")) await kv.delete(key);
  }
}
