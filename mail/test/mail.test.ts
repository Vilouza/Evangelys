import { describe, expect, it } from "vitest";
import { claim, LOCK_MS } from "../src/ledger-logic";
import { normalizePostal, parseTracking, trackingUrl } from "../src/mondial";
import { addressLines, colorsFrom, euros, formatSize, greetingName, orderFromSession } from "../src/order";
import { renderConfirmation, renderShipment } from "../src/emails";
import { lourdes, lourdesSession } from "./fixture";
import { memoryBook } from "./book";

describe("suivi Mondial Relay", () => {
  it("construit l'adresse publique avec le numéro et le code postal", () => {
    expect(trackingUrl("12345678", "69001")).toBe(
      "https://www.mondialrelay.fr/suivi-de-colis/?NumeroExpedition=12345678&CodePostal=69001",
    );
  });

  it("accepte un numéro collé ou un lien déjà formé", () => {
    expect(parseTracking(" 1234 5678 ")).toBe("12345678");
    expect(parseTracking("https://www.mondialrelay.fr/suivi-de-colis/?NumeroExpedition=87654321&CodePostal=75001")).toBe(
      "87654321",
    );
    expect(parseTracking("12")).toBeNull();
  });

  it("normalise le code postal", () => {
    expect(normalizePostal("69 001")).toBe("69001");
    expect(normalizePostal("2a")).toBeNull();
    expect(normalizePostal("2A004")).toBe("2A004");
  });
});

describe("commande", () => {
  it("lit la taille, la couleur, le total et l'adresse de livraison", () => {
    const order = lourdes();
    expect(order.email).toBe("camille.martin@example.com");
    expect(order.sizeLabel).toBe("12 cm");
    expect(order.colors).toEqual([{ label: "Couleur", value: "Blanc" }]);
    expect(order.amountTotal).toBe(1290);
    expect(addressLines(order.address)).toEqual(["Camille Martin", "12 rue des Lilas", "69001 Lyon", "France"]);
    expect(order.paymentIntentId).toBe("pi_test_camille");
  });

  it("préfère la rue de livraison quand la facturation n'a que la ville", () => {
    const session = lourdesSession();
    session.customer_details = {
      email: "camille.martin@example.com",
      name: "Camille Martin",
      address: { line1: null, postal_code: "69001", city: "Lyon", country: "FR" },
    };
    const order = orderFromSession(session);
    expect(order?.address?.line1).toBe("12 rue des Lilas");
  });

  it("traduit les couleurs choisies sur la page Stripe", () => {
    expect(colorsFrom([{ type: "dropdown", label: { custom: "Couleur de la 1re Vierge" }, dropdown: { value: "orsatine" } }])).toEqual([
      { label: "Couleur de la 1re Vierge", value: "Or satiné" },
    ]);
    expect(formatSize("9p")).toBeUndefined();
    expect(formatSize("15")).toBe("15 cm");
  });

  it("salue par le prénom", () => {
    expect(greetingName("Camille Martin")).toBe("Camille");
    expect(greetingName("Sylvie MENSA")).toBe("Sylvie");
    expect(greetingName("Jean-Jacques BURLON")).toBe("Jean-Jacques");
  });

  it("écrit les montants comme sur le site", () => {
    expect(euros(1290)).toBe("12,90 €");
    expect(euros(3000)).toBe("30 €");
    expect(euros(100000)).toBe("1\u00a0000 €");
  });
});

describe("mails", () => {
  it("reste sobre, vouvoie, et n'utilise pas de tiret long", () => {
    const order = lourdes();
    const confirmation = renderConfirmation(order);
    const shipment = renderShipment(order, "12345678", "69001");
    for (const mail of [confirmation, shipment]) {
      expect(mail.html).not.toMatch(/[—–]/);
      expect(mail.text).not.toMatch(/[—–]/);
      expect(mail.text).toContain("vous");
      expect(mail.text).toContain("contact@evangelys.fr");
      expect(mail.text).toContain("Louis et Elisabeth");
    }
    expect(confirmation.subject).toBe("Votre commande Evangelys");
    expect(confirmation.text).toContain("Notre-Dame de Lourdes");
    expect(confirmation.text).toContain("Taille : 12 cm");
    expect(confirmation.text).toContain("Couleur : Blanc");
    expect(confirmation.text).toContain("Total : 12,90 €");
    expect(confirmation.text).toContain("12 rue des Lilas");
    expect(confirmation.text).toContain("fabriquée à la commande");
    expect(confirmation.text).toContain("sous quelques jours");
    expect(confirmation.text).not.toMatch(/\d+\s*à\s*\d+\s*jours/);
    expect(shipment.text).toContain("12345678");
    expect(shipment.text).toContain("NumeroExpedition=12345678");
    expect(shipment.text).toContain("CodePostal=69001");
  });

  it("échappe le nom affiché", () => {
    const order = lourdes();
    order.customerName = "<script>";
    order.items[0].description = "Vierge <b>";
    const mail = renderConfirmation(order);
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
    expect(mail.html).toContain("Vierge &lt;b&gt;");
  });
});

describe("un seul envoi", () => {
  it("bloque un second envoi et libère la place si l'envoi échoue", async () => {
    const book = await memoryBook(1_000);
    const keys = ["ship:pi_test_camille"];
    expect((await book.claim(keys)).status).toBe("ok");
    expect((await book.claim(keys)).status).toBe("inflight");
    await book.release(keys);
    expect((await book.claim(keys)).status).toBe("ok");
    await book.markSent(keys, "12345678");
    const again = await book.claim(keys);
    expect(again.status).toBe("sent");
    if (again.status === "sent") expect(again.detail).toBe("12345678");
  });

  it("laisse réessayer un envoi resté bloqué", async () => {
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
  const keys = ["confirm:cs_test_camille"];
  expect((await claim(kv, keys, 1_000)).status).toBe("ok");
  expect((await claim(kv, keys, 1_000 + LOCK_MS + 1)).status).toBe("ok");
});
});
