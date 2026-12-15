export interface MailColor {
  label: string;
  value: string;
}

export interface MailItem {
  description: string;
  quantity: number;
}

export interface MailAddress {
  name?: string;
  line1?: string;
  line2?: string;
  postalCode?: string;
  city?: string;
  country?: string;
}

export interface MailOrder {
  sessionId?: string;
  paymentIntentId?: string;
  email: string;
  customerName?: string;
  items: MailItem[];
  colors: MailColor[];
  sizeLabel?: string;
  amountTotal: number;
  amountSubtotal: number;
  amountShipping: number;
  amountDiscount: number;
  currency: string;
  address?: MailAddress;
}

interface StripeAddress {
  line1?: string | null;
  line2?: string | null;
  postal_code?: string | null;
  city?: string | null;
  country?: string | null;
}

interface StripeShip {
  name?: string | null;
  address?: StripeAddress | null;
}

export interface StripeSession {
  id?: string;
  payment_status?: string | null;
  payment_intent?: string | { id?: string } | null;
  customer_details?: {
    email?: string | null;
    name?: string | null;
    phone?: string | null;
    address?: StripeAddress | null;
  } | null;
  customer_email?: string | null;
  collected_information?: { shipping_details?: StripeShip | null } | null;
  shipping_details?: StripeShip | null;
  custom_fields?: StripeField[] | null;
  metadata?: Record<string, string> | null;
  line_items?: { data?: StripeLine[] | null } | null;
  amount_total?: number | null;
  amount_subtotal?: number | null;
  currency?: string | null;
  total_details?: {
    amount_shipping?: number | null;
    amount_discount?: number | null;
  } | null;
}

interface StripeField {
  key?: string;
  type?: string;
  label?: { custom?: string | null } | null;
  dropdown?: { value?: string | null } | null;
  text?: { value?: string | null } | null;
  numeric?: { value?: string | number | null } | null;
}

interface StripeLine {
  description?: string | null;
  quantity?: number | null;
}

export interface StripePaymentIntent {
  id?: string;
  receipt_email?: string | null;
  description?: string | null;
  amount?: number | null;
  currency?: string | null;
  metadata?: Record<string, string> | null;
  shipping?: StripeShip | null;
}

const COLORS: Record<string, string> = {
  or: "Or",
  blanc: "Blanc",
  anthracite: "Anthracite",
  noir: "Noir",
  ormat: "Or mat",
  orsatine: "Or satiné",
  gris: "Gris",
  bleuciel: "Bleu ciel",
};

export function cleanLabel(value: string): string {
  return value.replace(/\u2014/g, ", ").replace(/\u2013/g, ", ").replace(/\s+/g, " ").trim();
}

export function formatSize(size: string | undefined): string | undefined {
  if (!size) return undefined;
  if (/^\d+$/.test(size)) return `${size} cm`;
  return undefined;
}

function colorValue(raw: string): string {
  const key = raw.trim().toLowerCase();
  return COLORS[key] ?? cleanLabel(raw);
}

function fieldValue(field: StripeField): string | undefined {
  if (field.type === "dropdown") return field.dropdown?.value ?? undefined;
  if (field.type === "text") return field.text?.value ?? undefined;
  if (field.type === "numeric" && field.numeric?.value != null) return String(field.numeric.value);
  return field.dropdown?.value ?? field.text?.value ?? undefined;
}

export function colorsFrom(fields: StripeField[] | null | undefined): MailColor[] {
  const colors: MailColor[] = [];
  for (const field of fields ?? []) {
    const raw = fieldValue(field);
    if (!raw?.trim()) continue;
    const label = cleanLabel(field.label?.custom || "Couleur");
    colors.push({ label, value: colorValue(raw) });
  }
  return colors;
}

function filledAddress(ship: StripeShip | null | undefined): MailAddress | undefined {
  const address = ship?.address;
  if (!address?.line1 && !address?.postal_code) return undefined;
  return {
    name: ship?.name?.trim() || undefined,
    line1: address.line1?.trim() || undefined,
    line2: address.line2?.trim() || undefined,
    postalCode: address.postal_code?.trim() || undefined,
    city: address.city?.trim() || undefined,
    country: address.country?.trim() || undefined,
  };
}

function paymentIntentId(session: StripeSession): string | undefined {
  const pi = session.payment_intent;
  if (typeof pi === "string") return pi;
  if (pi && typeof pi.id === "string") return pi.id;
  return undefined;
}

export function orderFromSession(session: StripeSession): MailOrder | null {
  const email = (session.customer_details?.email || session.customer_email || "").trim();
  if (!email) return null;
  const address =
    filledAddress(session.collected_information?.shipping_details) ||
    filledAddress(session.shipping_details) ||
    filledAddress({ name: session.customer_details?.name, address: session.customer_details?.address });
  const items = (session.line_items?.data ?? [])
    .map((line) => ({
      description: cleanLabel(line.description || "Statue"),
      quantity: line.quantity && line.quantity > 0 ? line.quantity : 1,
    }))
    .filter((line) => line.description);
  return {
    sessionId: session.id,
    paymentIntentId: paymentIntentId(session),
    email,
    customerName: address?.name || session.customer_details?.name?.trim() || undefined,
    items: items.length ? items : [{ description: "Votre commande", quantity: 1 }],
    colors: colorsFrom(session.custom_fields),
    sizeLabel: formatSize(session.metadata?.size),
    amountTotal: session.amount_total ?? 0,
    amountSubtotal: session.amount_subtotal ?? session.amount_total ?? 0,
    amountShipping: session.total_details?.amount_shipping ?? 0,
    amountDiscount: session.total_details?.amount_discount ?? 0,
    currency: session.currency || "eur",
    address,
  };
}

export function orderFromPaymentIntent(intent: StripePaymentIntent): MailOrder | null {
  const email = intent.receipt_email?.trim() || "";
  if (!email) return null;
  const address = filledAddress(intent.shipping);
  return {
    paymentIntentId: intent.id,
    email,
    customerName: address?.name,
    items: [{ description: cleanLabel(intent.description || "Votre commande"), quantity: 1 }],
    colors: [],
    sizeLabel: formatSize(intent.metadata?.size),
    amountTotal: intent.amount ?? 0,
    amountSubtotal: intent.amount ?? 0,
    amountShipping: 0,
    amountDiscount: 0,
    currency: intent.currency || "eur",
    address,
  };
}

export function shipKeys(order: MailOrder): string[] {
  const keys: string[] = [];
  if (order.paymentIntentId) keys.push(`ship:${order.paymentIntentId}`);
  if (order.sessionId) keys.push(`ship:${order.sessionId}`);
  return keys;
}

export function confirmKeys(order: MailOrder): string[] {
  return order.sessionId ? [`confirm:${order.sessionId}`] : [];
}

export function greetingName(full: string | undefined): string | undefined {
  if (!full?.trim()) return undefined;
  const parts = full.trim().replace(/\s+/g, " ").split(" ");
  const first = parts[0];
  if (!first) return undefined;
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    const given = parts.slice(0, -1).join(" ");
    if (last === last.toUpperCase() && given !== given.toUpperCase()) return given;
  }
  return present(first);
}

function present(word: string): string {
  if (word !== word.toUpperCase() && word !== word.toLowerCase()) return word;
  return word
    .split("-")
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : part))
    .join("-");
}

export function euros(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  const grouped = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  if (frac === 0) return `${sign}${grouped} €`;
  return `${sign}${grouped},${frac.toString().padStart(2, "0")} €`;
}

export function addressLines(address: MailAddress | undefined): string[] {
  if (!address) return [];
  const lines: string[] = [];
  if (address.name) lines.push(address.name);
  if (address.line1) lines.push(address.line1);
  if (address.line2) lines.push(address.line2);
  const city = [address.postalCode, address.city].filter(Boolean).join(" ");
  if (city) lines.push(city);
  if (address.country === "FR") lines.push("France");
  else if (address.country) lines.push(address.country);
  return lines;
}

export function referenceOf(order: MailOrder): string | undefined {
  return order.paymentIntentId || order.sessionId;
}
