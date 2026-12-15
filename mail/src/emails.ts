import { addressLines, euros, greetingName, referenceOf, type MailOrder } from "./order";
import { trackingUrl } from "./mondial";

export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
}

const INK = "#1c2433";
const MUTED = "#5b6475";
const MARIAL = "#2a4a86";
const GILT = "#b48a3c";
const LINE = "#cfd5de";
const STONE = "#eef0f3";
const CARD = "#ffffff";

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function line(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function renderConfirmation(order: MailOrder): RenderedMail {
  const hello = helloLine(order);
  const items = itemBlocks(order);
  const money = moneyLines(order);
  const address = addressLines(order.address);
  const ref = referenceOf(order);
  const subject = "Votre commande Evangelys";
  const text = [
    hello,
    "",
    "Merci pour votre commande. Nous la préparons à la pièce, dans notre atelier.",
    "",
    "Votre commande",
    ...items.text,
    ...money.text,
    "",
    "Adresse de livraison",
    ...(address.length ? address : ["Adresse communiquée à Stripe"]),
    "",
    "Elle est fabriquée à la commande, et expédiée sous quelques jours, en Mondial Relay, livraison à domicile.",
    "",
    "Une question ? Écrivez-nous à contact@evangelys.fr. Nous vous répondons nous-mêmes.",
    "",
    "Louis et Elisabeth",
    "Evangelys",
    "https://evangelys.fr",
    ref ? `Référence : ${ref}` : "",
  ]
    .filter((row, i, all) => row !== "" || all[i - 1] !== "")
    .join("\n")
    .trim();

  const html = layout({
    preheader: "Merci. Votre commande est fabriquée à la pièce et part sous quelques jours.",
    body: `
      <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:${INK};">${esc(hello)}</p>
      <p style="margin:0 0 22px;font-size:16px;line-height:1.6;color:${INK};">Merci pour votre commande. Nous la préparons à la pièce, dans notre atelier.</p>
      ${sectionTitle("Votre commande")}
      ${items.html}
      ${money.html}
      ${sectionTitle("Adresse de livraison")}
      <p style="margin:0 0 22px;font-size:16px;line-height:1.6;color:${INK};">${
        address.length ? address.map((row) => esc(row)).join("<br>") : "Adresse communiquée à Stripe"
      }</p>
      <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:${INK};">Elle est fabriquée à la commande, et expédiée sous quelques jours, en Mondial Relay, livraison à domicile.</p>
      <p style="margin:0;font-size:16px;line-height:1.6;color:${INK};">Une question ? Écrivez-nous à <a href="mailto:contact@evangelys.fr" style="color:${MARIAL};">contact@evangelys.fr</a>. Nous vous répondons nous-mêmes.</p>
      ${sign(ref)}
    `,
  });
  return { subject, html, text };
}

export function renderShipment(order: MailOrder, tracking: string, postalCode: string): RenderedMail {
  const hello = helloLine(order);
  const url = trackingUrl(tracking, postalCode);
  const ref = referenceOf(order);
  const subject = "Votre commande Evangelys est en route";
  const text = [
    hello,
    "",
    "Votre commande vient de partir. Mondial Relay la livre à votre domicile.",
    "",
    `Numéro de suivi : ${tracking}`,
    `Code postal de livraison : ${postalCode}`,
    `Suivre le colis : ${url}`,
    "",
    "Le lien ouvre le suivi public de Mondial Relay. S'il redemande le code postal, indiquez celui de l'adresse de livraison.",
    "",
    "Si le colis tarde, écrivez-nous à contact@evangelys.fr en indiquant votre numéro de suivi. Nous vous répondons.",
    "",
    "Louis et Elisabeth",
    "Evangelys",
    "https://evangelys.fr",
    ref ? `Référence : ${ref}` : "",
  ]
    .join("\n")
    .trim();

  const html = layout({
    preheader: `Votre colis est parti. Suivi ${tracking}.`,
    body: `
      <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:${INK};">${esc(hello)}</p>
      <p style="margin:0 0 22px;font-size:16px;line-height:1.6;color:${INK};">Votre commande vient de partir. Mondial Relay la livre à votre domicile.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;background:${STONE};border-radius:2px;">
        <tr><td style="padding:16px 18px;">
          <p style="margin:0 0 6px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${MUTED};">Numéro de suivi</p>
          <p style="margin:0 0 14px;font-size:20px;letter-spacing:.04em;color:${INK};">${esc(tracking)}</p>
          <p style="margin:0;font-size:15px;line-height:1.5;color:${INK};">Code postal de livraison : ${esc(postalCode)}</p>
        </td></tr>
      </table>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px;">
        <tr><td style="background:${MARIAL};border-radius:2px;">
          <a href="${esc(url)}" style="display:inline-block;padding:12px 18px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">Suivre le colis</a>
        </td></tr>
      </table>
      <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:${MUTED};">Le lien ouvre le suivi public de Mondial Relay. S'il redemande le code postal, indiquez celui de l'adresse de livraison.</p>
      <p style="margin:0;font-size:16px;line-height:1.6;color:${INK};">Si le colis tarde, écrivez-nous à <a href="mailto:contact@evangelys.fr" style="color:${MARIAL};">contact@evangelys.fr</a> en indiquant votre numéro de suivi. Nous vous répondons.</p>
      ${sign(ref)}
    `,
  });
  return { subject, html, text };
}

function helloLine(order: MailOrder): string {
  const name = greetingName(order.customerName);
  return name ? `Bonjour ${line(name)},` : "Bonjour,";
}

function itemBlocks(order: MailOrder): { html: string; text: string[] } {
  const text: string[] = [];
  const rows: string[] = [];
  for (const item of order.items) {
    const qty = item.quantity > 1 ? ` × ${item.quantity}` : "";
    text.push(`${item.description}${qty}`);
    rows.push(
      `<p style="margin:0 0 8px;font-size:16px;line-height:1.5;color:${INK};">${esc(item.description)}${qty ? `<span style="color:${MUTED};">${esc(qty)}</span>` : ""}</p>`,
    );
  }
  if (order.sizeLabel) {
    text.push(`Taille : ${order.sizeLabel}`);
    rows.push(`<p style="margin:0 0 8px;font-size:15px;line-height:1.5;color:${MUTED};">Taille : ${esc(order.sizeLabel)}</p>`);
  }
  for (const color of order.colors) {
    text.push(`${color.label} : ${color.value}`);
    rows.push(
      `<p style="margin:0 0 8px;font-size:15px;line-height:1.5;color:${MUTED};">${esc(color.label)} : ${esc(color.value)}</p>`,
    );
  }
  return { text, html: `<div style="margin:0 0 8px;">${rows.join("")}</div>` };
}

function moneyLines(order: MailOrder): { html: string; text: string[] } {
  const shippingWaived =
    order.amountShipping > 0 &&
    order.amountDiscount >= order.amountShipping &&
    order.amountTotal === order.amountSubtotal;
  const shippingText =
    shippingWaived || order.amountShipping === 0 ? "Livraison : offerte" : `Livraison : ${euros(order.amountShipping)}`;
  const extraDiscount = shippingWaived
    ? order.amountDiscount - order.amountShipping
    : order.amountShipping > 0
      ? order.amountDiscount
      : order.amountDiscount;
  const lines = [
    `Articles : ${euros(order.amountSubtotal)}`,
    shippingText,
    ...(extraDiscount > 0 ? [`Réduction : ${euros(extraDiscount)}`] : []),
    `Total : ${euros(order.amountTotal)}`,
  ];
  const html = `<div style="margin:8px 0 22px;padding-top:12px;border-top:1px solid ${LINE};">
    ${lines
      .map((row, index) => {
        const last = index === lines.length - 1;
        return `<p style="margin:0 0 4px;font-size:${last ? "16px" : "15px"};line-height:1.5;color:${last ? INK : MUTED};${last ? "font-weight:600;" : ""}">${esc(row)}</p>`;
      })
      .join("")}
  </div>`;
  return { text: lines, html };
}

function sectionTitle(title: string): string {
  return `<p style="margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:${GILT};">${esc(title)}</p>`;
}

function sign(ref: string | undefined): string {
  return `
    <p style="margin:28px 0 0;font-size:16px;line-height:1.6;color:${INK};">Louis et Elisabeth<br>
      <a href="https://evangelys.fr" style="color:${MARIAL};text-decoration:none;">evangelys.fr</a>
    </p>
    ${ref ? `<p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:${MUTED};">Référence : ${esc(ref)}</p>` : ""}
  `;
}

function layout(parts: { preheader: string; body: string }): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Evangelys</title>
</head>
<body style="margin:0;padding:0;background:${STONE};color:${INK};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(parts.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${STONE};">
    <tr><td align="center" style="padding:28px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${CARD};border:1px solid ${LINE};">
        <tr><td style="padding:28px 28px 8px;border-bottom:1px solid ${LINE};">
          <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:.28em;color:${INK};">EVANG<span style="color:${GILT};">E</span>LYS</p>
        </td></tr>
        <tr><td style="padding:28px;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
          ${parts.body}
        </td></tr>
      </table>
      <p style="max-width:560px;margin:14px 0 0;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:1.5;color:${MUTED};">Evangelys, statues religieuses imprimées à la pièce.<br>contact@evangelys.fr</p>
    </td></tr>
  </table>
</body>
</html>`;
}
