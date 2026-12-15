import type { StripeSession } from "../src/order";
import { orderFromSession } from "../src/order";

/** Commande fictive : aucune de ces données n'est un client d'Evangelys. */
export function lourdesSession(): StripeSession {
  return {
    id: "cs_test_camille",
    payment_status: "paid",
    payment_intent: "pi_test_camille",
    customer_details: {
      email: "camille.martin@example.com",
      name: "Camille Martin",
      address: { line1: null, postal_code: "69001", city: "Lyon", country: "FR" },
    },
    collected_information: {
      shipping_details: {
        name: "Camille Martin",
        address: {
          line1: "12 rue des Lilas",
          line2: null,
          postal_code: "69001",
          city: "Lyon",
          country: "FR",
        },
      },
    },
    custom_fields: [
      { key: "couleur", label: { custom: "Couleur" }, type: "dropdown", dropdown: { value: "blanc" } },
    ],
    metadata: { model: "lourdes", size: "12" },
    line_items: { data: [{ description: "Notre-Dame de Lourdes", quantity: 1 }] },
    amount_subtotal: 900,
    amount_total: 1290,
    currency: "eur",
    total_details: { amount_shipping: 390, amount_discount: 0 },
  };
}

export function lourdes() {
  const order = orderFromSession(lourdesSession());
  if (!order) throw new Error("commande fictive illisible");
  return order;
}
