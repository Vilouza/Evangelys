/** Lien public de suivi Mondial Relay : numéro d'expédition et code postal. */
const TRACKING_PAGE = "https://www.mondialrelay.fr/suivi-de-colis/";

export function parseTracking(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const fromUrl = /(?:numeroExpedition|NumeroExpedition)=([0-9A-Za-z]+)/.exec(raw);
  const candidate = (fromUrl?.[1] ?? raw).replace(/[\s-]/g, "");
  if (!/^[0-9A-Za-z]{6,30}$/.test(candidate)) return null;
  return candidate;
}

export function normalizePostal(input: string | undefined): string | null {
  if (!input) return null;
  const compact = input.replace(/\s/g, "").toUpperCase();
  if (!/^[0-9A-Z]{4,10}$/.test(compact)) return null;
  return compact;
}

/**
 * La page de suivi lit les champs du formulaire, nommés NumeroExpedition et CodePostal.
 * Les deux voyagent dans l'adresse pour que le colis s'ouvre sans une seconde saisie.
 */
export function trackingUrl(tracking: string, postalCode: string): string {
  const url = new URL(TRACKING_PAGE);
  url.searchParams.set("NumeroExpedition", tracking);
  url.searchParams.set("CodePostal", postalCode);
  return url.toString();
}
