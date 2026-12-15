import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { adminPage } from "../src/admin";
import { renderConfirmation, renderShipment } from "../src/emails";
import { lourdes } from "./fixture";

describe("aperçus", () => {
  it("écrit les deux mails pour les captures", () => {
    const dir = new URL("../preview-out/", import.meta.url);
    mkdirSync(dir, { recursive: true });
    const order = lourdes();
    order.paymentIntentId = "pi_3Exemple";
    const confirmation = renderConfirmation(order);
    const shipment = renderShipment(order, "12345678", "69001");
    writeFileSync(new URL("confirmation.html", dir), confirmation.html);
    writeFileSync(new URL("expedition.html", dir), shipment.html);
    writeFileSync(new URL("admin.html", dir), adminPage({}));
    expect(confirmation.html.length).toBeGreaterThan(500);
    expect(shipment.html).toContain("Suivre le colis");
  });
});
