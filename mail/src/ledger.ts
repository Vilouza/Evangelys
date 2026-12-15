import { DurableObject } from "cloudflare:workers";
import { claim, markSent, release, type Claim } from "./ledger-logic";

/**
 * Un seul objet pour toute la boutique : les envois sont rares,
 * et les requêtes y sont traitées l'une après l'autre.
 */
export class MailLedger extends DurableObject<Env> {
  private kv() {
    const storage = this.ctx.storage;
    return {
      get: (key: string) => storage.get<string>(key),
      put: (key: string, value: string) => storage.put(key, value),
      delete: (key: string) => storage.delete(key),
    };
  }

  async claim(keys: string[]): Promise<Claim> {
    return claim(this.kv(), keys, Date.now());
  }

  async markSent(keys: string[], detail: string): Promise<void> {
    await markSent(this.kv(), keys, detail);
  }

  async release(keys: string[]): Promise<void> {
    await release(this.kv(), keys);
  }
}
