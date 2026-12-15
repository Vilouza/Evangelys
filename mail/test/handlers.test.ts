import { afterEach, describe, expect, it, vi } from "vitest";
import { handleExpedition, handleWebhook, route } from "../src/handlers";
import { adminPage } from "../src/admin";
import { lourdesSession } from "./fixture";
import { memoryBook } from "./book";

const SECRET = "whsec_test";
const SHIP = "secret-essai";

async function sign(payload: string, secret = SECRET) {
  const timestamp = Math.floor(Date.now() / 1000);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `t=${timestamp},v1=${hex}`;
}

function envWith(book: Awaited<ReturnType<typeof memoryBook>>, extra: Record<string, string> = {}) {
  return {
    STRIPE_SECRET_KEY: "sk_test",
    STRIPE_WEBHOOK_SECRET: SECRET,
    RESEND_API_KEY: "re_test",
    SHIP_SECRET: SHIP,
    FROM_EMAIL: "contact@evangelys.fr",
    FROM_NAME: "Evangelys",
    MAIL_SINK: "",
    LEDGER: { getByName: () => book },
    ...extra,
  } as unknown as Env;
}

function installFetch() {
  const resend: { body: string }[] = [];
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("api.stripe.com/v1/checkout/sessions?")) {
      return Response.json({ data: [{ id: "cs_test_camille" }] });
    }
    if (url.includes("api.stripe.com/v1/checkout/sessions/")) {
      return Response.json(lourdesSession());
    }
    if (url.includes("api.stripe.com/v1/payment_intents/")) {
      return Response.json({ id: "pi_test_camille" });
    }
    if (url.includes("api.resend.com/emails")) {
      resend.push({ body: String(init?.body ?? "") });
      return Response.json({ id: "email_1" });
    }
    return new Response("inattendu", { status: 500 });
  });
  return resend;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("webhook", () => {
  it("refuse une signature fausse et n'écrit à personne", async () => {
    const resend = installFetch();
    const env = envWith(await memoryBook());
    const payload = JSON.stringify({ type: "checkout.session.completed", livemode: true, data: { object: { id: "cs_test_camille", payment_status: "paid" } } });
    const response = await handleWebhook(new Request("https://mails.test/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": "t=1,v1=non" } }), env);
    expect(response.status).toBe(400);
    expect(resend).toHaveLength(0);
  });

  it("ignore un événement de test Stripe", async () => {
    const resend = installFetch();
    const env = envWith(await memoryBook());
    const payload = JSON.stringify({ type: "checkout.session.completed", livemode: false, data: { object: { id: "cs_test_camille", payment_status: "paid" } } });
    const response = await handleWebhook(
      new Request("https://mails.test/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": await sign(payload) } }),
      env,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ignored: "test" });
    expect(resend).toHaveLength(0);
  });

  it("envoie la confirmation une seule fois, au client", async () => {
    const resend = installFetch();
    const env = envWith(await memoryBook());
    const payload = JSON.stringify({
      type: "checkout.session.completed",
      livemode: true,
      data: { object: { id: "cs_test_camille", payment_status: "paid" } },
    });
    const header = await sign(payload);
    const first = await handleWebhook(
      new Request("https://mails.test/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header } }),
      env,
    );
    const second = await handleWebhook(
      new Request("https://mails.test/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header } }),
      env,
    );
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ ok: true, to: "camille.martin@example.com", sink: false });
    expect(second.status).toBe(200);
    expect(await second.json()).toMatchObject({ already: true });
    expect(resend).toHaveLength(1);
    const sent = JSON.parse(resend[0].body) as { to: string[]; subject: string; html: string };
    expect(sent.to).toEqual(["camille.martin@example.com"]);
    expect(sent.subject).toBe("Votre commande Evangelys");
    expect(sent.html).toContain("Blanc");
    expect(sent.html).not.toMatch(/[—–]/);
  });

  it("n'écrit pas tant que le paiement n'est pas passé", async () => {
    const resend = installFetch();
    const env = envWith(await memoryBook());
    const payload = JSON.stringify({
      type: "checkout.session.completed",
      livemode: true,
      data: { object: { id: "cs_test_camille", payment_status: "unpaid" } },
    });
    const response = await handleWebhook(
      new Request("https://mails.test/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": await sign(payload) } }),
      env,
    );
    expect(await response.json()).toMatchObject({ ignored: "impaye" });
    expect(resend).toHaveLength(0);
  });
});

describe("expédition", () => {
  it("retrouve la commande par pi_, envoie le suivi, puis refuse le doublon", async () => {
    const resend = installFetch();
    const env = envWith(await memoryBook());
    const call = (tracking = "12345678") =>
      handleExpedition(
        new Request("https://mails.test/expedition", {
          method: "POST",
          headers: { authorization: `Bearer ${SHIP}`, "content-type": "application/json" },
          body: JSON.stringify({ id: "pi_abc123", tracking }),
        }),
        env,
      );
    const first = await call();
    const second = await call();
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ ok: true, to: "camille.martin@example.com" });
    expect(second.status).toBe(200);
    expect(await second.json()).toMatchObject({ already: true });
    expect(resend).toHaveLength(1);
    const sent = JSON.parse(resend[0].body) as { html: string; text: string };
    expect(sent.html).toContain("NumeroExpedition=12345678");
    expect(sent.html).toContain("CodePostal=69001");
    expect(sent.text).toContain("69001");
  });

  it("refuse un secret incorrect", async () => {
    installFetch();
    const env = envWith(await memoryBook());
    const response = await handleExpedition(
      new Request("https://mails.test/expedition", {
        method: "POST",
        headers: { authorization: "Bearer autre", "content-type": "application/json" },
        body: JSON.stringify({ id: "pi_abc123", tracking: "12345678" }),
      }),
      env,
    );
    expect(response.status).toBe(401);
  });

  it("peut forcer le destinataire vers la boutique pendant un essai", async () => {
    const resend = installFetch();
    const env = envWith(await memoryBook(), { MAIL_SINK: "contact@evangelys.fr" });
    const response = await handleExpedition(
      new Request("https://mails.test/expedition", {
        method: "POST",
        headers: { authorization: `Bearer ${SHIP}`, "content-type": "application/json" },
        body: JSON.stringify({ id: "cs_abc123", tracking: "12345678" }),
      }),
      env,
    );
    expect(await response.json()).toMatchObject({ sink: true, to: "contact@evangelys.fr" });
    const sent = JSON.parse(resend[0].body) as { to: string[]; subject: string };
    expect(sent.to).toEqual(["contact@evangelys.fr"]);
    expect(sent.subject.startsWith("[Essai]")).toBe(true);
    expect(JSON.stringify(sent)).not.toContain("camille.martin@example.com");
  });
});

describe("page admin", () => {
  it("affiche le formulaire et n'y met pas le secret", async () => {
    const page = adminPage({ id: "pi_test_camille", tracking: "12345678" });
    expect(page).toContain("Numéro de suivi Mondial Relay");
    expect(page).toContain('type="password"');
    expect(page).not.toContain(SHIP);
    const env = envWith(await memoryBook());
    const response = await route(new Request("https://mails.test/admin"), env);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("EVANG");
  });
});
