import { adminPage } from "./admin";
import { bearer, safeEqual, verifyStripeSignature } from "./crypto";
import { renderConfirmation, renderShipment } from "./emails";
import { normalizePostal, parseTracking } from "./mondial";
import { confirmKeys, shipKeys, type MailOrder } from "./order";
import { sendMail } from "./send";
import { loadOrder, rememberShipment, StripeError } from "./stripe";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" },
  });

const html = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" },
  });

function log(message: string, data: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ message, ...data }));
}

function ledger(env: Env) {
  return env.LEDGER.getByName("ledger");
}

export async function handleWebhook(request: Request, env: Env): Promise<Response> {
  const payload = await request.text();
  const ok = await verifyStripeSignature(payload, request.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET);
  if (!ok) return json({ ok: false, error: "signature" }, 400);

  let event: { type?: string; livemode?: boolean; data?: { object?: { id?: string; payment_status?: string } } };
  try {
    event = JSON.parse(payload) as typeof event;
  } catch {
    return json({ ok: false, error: "json" }, 400);
  }
  if (event.livemode === false) return json({ ok: true, ignored: "test" });
  const type = event.type ?? "";
  if (type !== "checkout.session.completed" && type !== "checkout.session.async_payment_succeeded") {
    return json({ ok: true, ignored: type || "autre" });
  }
  const sessionId = event.data?.object?.id;
  if (!sessionId?.startsWith("cs_")) return json({ ok: true, ignored: "sans_session" });

  let order: MailOrder | null;
  try {
    order = await loadOrder(env, sessionId);
  } catch (error) {
    if (error instanceof StripeError && error.status === 404) return json({ ok: true, ignored: "session_introuvable" });
    log("lecture stripe échouée", { sessionId, error: error instanceof Error ? error.message : String(error) });
    return json({ ok: false, error: "stripe" }, 500);
  }
  if (!order) return json({ ok: true, ignored: "session_introuvable" });
  const eventStatus = event.data?.object?.payment_status;
  const paid = type === "checkout.session.async_payment_succeeded" || eventStatus === "paid";
  if (!paid) return json({ ok: true, ignored: "impaye" });

  return deliver(env, order, confirmKeys(order), "confirmation", () => renderConfirmation(order));
}

export async function handleExpedition(request: Request, env: Env, secretFromBody = ""): Promise<Response> {
  if (!env.SHIP_SECRET) return json({ ok: false, error: "secret_manquant" }, 503);
  const provided = bearer(request) || secretFromBody;
  if (!(await safeEqual(provided, env.SHIP_SECRET))) return json({ ok: false, error: "secret" }, 401);

  let body: { id?: unknown; tracking?: unknown; codePostal?: unknown };
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return json({ ok: false, error: "json" }, 400);
    }
  } else {
    const form = await request.formData();
    body = {
      id: form.get("id"),
      tracking: form.get("tracking"),
      codePostal: form.get("codePostal"),
    };
  }
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const tracking = typeof body.tracking === "string" ? parseTracking(body.tracking) : null;
  if (!/^(cs|pi)_[A-Za-z0-9]+$/.test(id)) return json({ ok: false, error: "commande" }, 400);
  if (!tracking) return json({ ok: false, error: "suivi" }, 400);

  let order: MailOrder | null;
  try {
    order = await loadOrder(env, id);
  } catch (error) {
    log("lecture stripe échouée", { id, error: error instanceof Error ? error.message : String(error) });
    return json({ ok: false, error: "stripe" }, 502);
  }
  if (!order?.email) return json({ ok: false, error: "commande_introuvable" }, 404);
  const postal = normalizePostal(typeof body.codePostal === "string" ? body.codePostal : undefined) || normalizePostal(order.address?.postalCode);
  if (!postal) return json({ ok: false, error: "code_postal" }, 422);

  const sent = await deliver(env, order, shipKeys(order), tracking, () => renderShipment(order, tracking, postal));
  if (sent.ok && sent.status === 200) {
    const payload = (await sent.clone().json()) as { already?: boolean };
    if (!payload.already) await rememberShipment(env, order, tracking);
  }
  return sent;
}

async function deliver(
  env: Env,
  order: MailOrder,
  keys: string[],
  detail: string,
  render: () => { subject: string; html: string; text: string },
): Promise<Response> {
  if (keys.length === 0) return json({ ok: false, error: "cle" }, 400);
  if (!env.RESEND_API_KEY) return json({ ok: false, error: "envoi_non_configure" }, 503);
  const book = ledger(env);
  const claim = await book.claim(keys);
  if (claim.status === "sent") {
    return json({ ok: true, already: true, detail: claim.detail ?? null });
  }
  if (claim.status === "inflight") return json({ ok: false, error: "en_cours" }, 409);
  try {
    const mail = render();
    const result = await sendMail(env, mail, order.email);
    await book.markSent(keys, detail);
    log("mail envoyé", {
      kind: detail === "confirmation" ? "confirmation" : "expedition",
      sessionId: order.sessionId ?? null,
      paymentIntentId: order.paymentIntentId ?? null,
      sink: result.sink,
    });
    return json({ ok: true, to: result.to, sink: result.sink });
  } catch (error) {
    await book.release(keys);
    log("envoi échoué", { error: error instanceof Error ? error.message : String(error), sessionId: order.sessionId ?? null });
    return json({ ok: false, error: "envoi" }, 502);
  }
}

export async function handleAdmin(request: Request, env: Env): Promise<Response> {
  if (request.method === "GET") return html(adminPage({}));
  if (request.method !== "POST") return html(adminPage({ error: "Méthode refusée." }), 405);
  const form = await request.formData();
  const secret = String(form.get("secret") ?? "");
  const id = String(form.get("id") ?? "");
  const tracking = String(form.get("tracking") ?? "");
  const codePostal = String(form.get("codePostal") ?? "");
  const replay = new Request(request.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: secret ? `Bearer ${secret}` : "",
    },
    body: JSON.stringify({ id, tracking, codePostal }),
  });
  const response = await handleExpedition(replay, env);
  const payload = (await response.json()) as { ok?: boolean; error?: string; to?: string; sink?: boolean; already?: boolean; detail?: string };
  const kept = { id, tracking, codePostal };
  if (payload.already) {
    return html(adminPage({ ...kept, error: "Le mail de suivi a déjà été envoyé pour cette commande." }), 409);
  }
  if (!payload.ok) {
    return html(adminPage({ ...kept, error: adminError(payload.error) }), response.status);
  }
  const who = payload.sink ? `Essai envoyé à ${payload.to}, pas au client.` : `Mail envoyé à ${payload.to}.`;
  return html(adminPage({ ...kept, tracking: "", message: who }));
}

function adminError(code: string | undefined): string {
  switch (code) {
    case "secret":
      return "Secret incorrect.";
    case "secret_manquant":
      return "Le secret d'expédition n'est pas configuré.";
    case "commande":
      return "Indiquez l'identifiant Stripe de la commande, il commence par pi_ ou cs_.";
    case "suivi":
      return "Numéro de suivi illisible. Collez le numéro Mondial Relay, ou le lien complet.";
    case "commande_introuvable":
      return "Commande introuvable dans Stripe, ou sans adresse email.";
    case "code_postal":
      return "Code postal manquant. Ajoutez-le : Mondial Relay le demande pour le suivi.";
    case "en_cours":
      return "Un envoi est déjà en cours pour cette commande. Attendez deux minutes avant de réessayer.";
    case "envoi":
      return "L'envoi du mail a échoué. Rien n'est marqué comme envoyé : vous pouvez réessayer.";
    case "envoi_non_configure":
      return "La clé d'envoi des mails n'est pas configurée.";
    case "stripe":
      return "Stripe n'a pas répondu. Réessayez dans un instant.";
    default:
      return "Envoi impossible.";
  }
}

export async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  try {
    if (request.method === "POST" && url.pathname === "/stripe/webhook") return await handleWebhook(request, env);
    if (request.method === "POST" && url.pathname === "/expedition") return await handleExpedition(request, env);
    if (url.pathname === "/admin") return await handleAdmin(request, env);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "")) {
      return new Response("Evangelys", { headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });
    }
    return json({ ok: false, error: "introuvable" }, 404);
  } catch (error) {
    console.error(JSON.stringify({ message: "requête échouée", error: error instanceof Error ? error.message : String(error) }));
    return json({ ok: false, error: "serveur" }, 500);
  }
}
