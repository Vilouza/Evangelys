import { orderFromPaymentIntent, orderFromSession, type MailOrder, type StripePaymentIntent, type StripeSession } from "./order";

export class StripeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function stripeGet<T>(env: Env, path: string): Promise<T | null> {
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    const body = await response.text();
    throw new StripeError(`stripe ${response.status}: ${body.slice(0, 180)}`, response.status);
  }
  return (await response.json()) as T;
}

export async function getSession(env: Env, id: string): Promise<StripeSession | null> {
  return stripeGet<StripeSession>(env, `/checkout/sessions/${encodeURIComponent(id)}?expand[]=line_items`);
}

export async function sessionForPaymentIntent(env: Env, paymentIntentId: string): Promise<StripeSession | null> {
  const list = await stripeGet<{ data?: { id?: string }[] }>(
    env,
    `/checkout/sessions?payment_intent=${encodeURIComponent(paymentIntentId)}&limit=1`,
  );
  const id = list?.data?.[0]?.id;
  if (!id) return null;
  return getSession(env, id);
}

export async function getPaymentIntent(env: Env, id: string): Promise<StripePaymentIntent | null> {
  return stripeGet<StripePaymentIntent>(env, `/payment_intents/${encodeURIComponent(id)}`);
}

export async function loadOrder(env: Env, id: string): Promise<MailOrder | null> {
  if (id.startsWith("cs_")) {
    const session = await getSession(env, id);
    return session ? orderFromSession(session) : null;
  }
  if (id.startsWith("pi_")) {
    const session = await sessionForPaymentIntent(env, id);
    if (session) {
      const order = orderFromSession(session);
      if (order && !order.paymentIntentId) order.paymentIntentId = id;
      return order;
    }
    const intent = await getPaymentIntent(env, id);
    return intent ? orderFromPaymentIntent(intent) : null;
  }
  return null;
}

export async function rememberShipment(env: Env, order: MailOrder, tracking: string): Promise<void> {
  if (!order.paymentIntentId) return;
  const body = new URLSearchParams();
  body.set("metadata[evangelys_shipment]", tracking);
  const response = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(order.paymentIntentId)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!response.ok) {
    console.error(JSON.stringify({ message: "metadata stripe non écrite", status: response.status, paymentIntentId: order.paymentIntentId }));
  }
}
