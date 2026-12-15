const INK = "#1c2433";
const MUTED = "#5b6475";
const MARIAL = "#2a4a86";
const GILT = "#b48a3c";
const LINE = "#cfd5de";
const STONE = "#eef0f3";

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function adminPage(state: {
  message?: string;
  error?: string;
  id?: string;
  tracking?: string;
  codePostal?: string;
  trackingUrl?: string;
}): string {
  const banner = state.error
    ? `<p class="banner bad">${esc(state.error)}</p>`
    : state.message
      ? `<p class="banner ok">${esc(state.message)}</p>`
      : "";
  const link = state.trackingUrl
    ? `<p class="link"><a href="${esc(state.trackingUrl)}">${esc(state.trackingUrl)}</a></p>`
    : "";
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Expédition Evangelys</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; background: ${STONE}; color: ${INK}; font: 400 16px/1.5 "Segoe UI", system-ui, sans-serif; padding: 28px 16px 48px; }
    main { max-width: 32rem; margin: 0 auto; }
    .mark { font-family: Georgia, "Times New Roman", serif; letter-spacing: .28em; font-size: 22px; margin: 0 0 8px; }
    .mark span { color: ${GILT}; }
    h1 { font: 400 1.7rem/1.2 Georgia, "Times New Roman", serif; margin: 0 0 8px; }
    p.lead { color: ${MUTED}; margin: 0 0 22px; }
    form, .card { background: #fff; border: 1px solid ${LINE}; padding: 22px; display: grid; gap: 14px; }
    label { display: grid; gap: 6px; font-size: 14px; color: ${MUTED}; }
    input { font: inherit; color: ${INK}; border: 1px solid ${LINE}; border-radius: 2px; padding: 10px 12px; width: 100%; background: #fff; }
    button { font: inherit; background: ${MARIAL}; color: #fff; border: 0; border-radius: 2px; padding: 12px 16px; cursor: pointer; }
    .banner { margin: 0 0 16px; padding: 12px 14px; background: #fff; border: 1px solid ${LINE}; }
    .bad { border-color: #8a3b3b; }
    .link { word-break: break-all; font-size: 14px; }
    a { color: ${MARIAL}; }
  </style>
</head>
<body>
  <main>
    <p class="mark">EVANG<span>E</span>LYS</p>
    <h1>Expédition</h1>
    <p class="lead">Envoie le mail de suivi au client de cette commande. Un seul envoi par commande.</p>
    ${banner}
    ${link}
    <form method="post" action="/admin" autocomplete="off">
      <label>Secret
        <input name="secret" type="password" required autocomplete="current-password">
      </label>
      <label>Commande Stripe (pi_ ou cs_)
        <input name="id" required value="${esc(state.id ?? "")}" inputmode="text" autocapitalize="off" spellcheck="false">
      </label>
      <label>Numéro de suivi Mondial Relay
        <input name="tracking" required value="${esc(state.tracking ?? "")}" inputmode="numeric" autocapitalize="off" spellcheck="false">
      </label>
      <label>Code postal, seulement s'il manque sur la commande
        <input name="codePostal" value="${esc(state.codePostal ?? "")}" inputmode="text" autocapitalize="characters">
      </label>
      <button type="submit">Envoyer le mail de suivi</button>
    </form>
  </main>
</body>
</html>`;
}
