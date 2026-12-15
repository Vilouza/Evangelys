# Mails de commande

Le site evangelys.fr reste sur GitHub Pages. Ce dossier est un Worker Cloudflare à part : il envoie deux mails, au nom d'Evangelys, depuis contact@evangelys.fr.

1. **Confirmation**, dès qu'un paiement Stripe est réussi (`checkout.session.completed`, et `checkout.session.async_payment_succeeded` pour Klarna et les autres paiements qui se terminent plus tard).
2. **Expédition**, quand on saisit le numéro de suivi Mondial Relay d'une commande.

Les pages, les prix et les liens Stripe ne sont pas modifiés. Rien n'est déployé tant que Louis ne le décide pas.

## Pourquoi ce découpage

Le DNS d'evangelys.fr est chez OVH (`ns103.ovh.net`), avec la boîte mail OVH (`mx.ovh.com`) et le site en GitHub Pages. Le compte Cloudflare de Louis n'a pas cette zone.

Cloudflare Email Sending ne peut pas envoyer tant que le domaine n'utilise pas les DNS Cloudflare. Déplacer la zone ferait bouger la boîte mail et le site. On ne le fait pas.

Le webhook tient donc sur un Worker (`*.workers.dev`), sans enregistrement DNS. L'envoi passe par [Resend](https://resend.com) : les preuves SPF et DKIM s'ajoutent chez OVH, à côté de la boîte existante, sans remplacer son SPF.

## DNS à ajouter chez OVH

Ne pas modifier l'enregistrement actuel :

```txt
evangelys.fr   TXT   v=spf1 include:mx.ovh.com -all
```

Il autorise seulement la boîte OVH. Le remplacer couperait les mails envoyés depuis contact@evangelys.fr dans la messagerie.

Dans Resend, ajouter le domaine `evangelys.fr`, région `eu-west-1` (les clients sont en France). Resend affiche les enregistrements exacts : les copier tels quels. Selon la date de création du domaine, ce sera l'un de ces deux jeux.

Jeu habituel (TXT et MX) :

| Type | Nom | Valeur |
| --- | --- | --- |
| TXT | `resend._domainkey` | la clé DKIM affichée par Resend, elle commence par `p=` |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` |
| MX | `send` | `feedback-smtp.eu-west-1.amazonses.com`, priorité `10` |

Jeu récent (après août 2026) : deux CNAME, en général `send` et `rsend`, vers les hôtes indiqués par Resend. Pas de proxy. Copier les cibles, ne pas les deviner.

DMARC, il n'y en a pas aujourd'hui. Ajouter, sans quarantaine au début, pour ne pas gêner la boîte OVH :

```txt
_dmarc.evangelys.fr   TXT   v=DMARC1; p=none; rua=mailto:contact@evangelys.fr
```

Attendre que Resend marque le domaine comme vérifié avant le premier envoi. Compter quelques minutes, parfois plus.

## Secrets

Aucun secret dans le code. Quatre valeurs, posées sur le Worker :

```bash
cd mail
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put SHIP_SECRET
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

Wrangler demande la valeur dans le terminal. Ne pas la coller dans une conversation.

| Nom | Où la trouver |
| --- | --- |
| `STRIPE_SECRET_KEY` | Stripe, Développeurs, Clés API, clé secrète du mode live (`sk_live_…`) |
| `RESEND_API_KEY` | Resend, API Keys, une clé autorisée à envoyer |
| `SHIP_SECRET` | Déjà créé dans la carte Secrets de la conversation. Il protège la page d'expédition et l'adresse `/expedition`. Le copier depuis la carte, pas depuis le chat |
| `STRIPE_WEBHOOK_SECRET` | Stripe, après la création du webhook (`whsec_…`). Cette étape vient après le premier déploiement, parce qu'il faut l'adresse du Worker |

La carte Secrets garde les valeurs hors du code et hors du chat. Le Worker, lui, tourne chez Cloudflare : au déploiement, recopier chaque valeur dans `wrangler secret put` (le terminal la masque).

`MAIL_SINK` est une variable, vide par défaut. Tant qu'elle est vide, le mail part au client. Pour un essai, la mettre à `contact@evangelys.fr` dans les variables du Worker, faire l'essai, puis la vider. Un déploiement depuis ce dossier la remet à vide. Un essai marque quand même la commande comme déjà envoyée : ne pas le faire sur la commande d'un client à qui l'on veut écrire pour de vrai.

## Déployer

```bash
cd mail
npm install
npx wrangler deploy
```

Wrangler affiche une adresse du type `https://evangelys-mails.<sous-domaine>.workers.dev`. C'est l'adresse à donner à Stripe. Le site GitHub Pages ne change pas.

## Webhook Stripe

Dans Stripe, mode live, Développeurs, Webhooks, ajouter une destination :

- Adresse : `https://evangelys-mails.<sous-domaine>.workers.dev/stripe/webhook`
- Événements : `checkout.session.completed` et `checkout.session.async_payment_succeeded`

Copier le secret de signature dans `STRIPE_WEBHOOK_SECRET`.

Le bouton « envoyer un événement test » de Stripe est ignoré : ces événements sont marqués hors live, et aucun mail ne part.

## Mail de suivi

Page, à ouvrir une fois le Worker déployé :

`https://evangelys-mails.<sous-domaine>.workers.dev/admin`

Renseigner le secret, l'identifiant Stripe de la commande (`pi_…` ou `cs_…`, c'est la référence en bas du mail de confirmation) et le numéro de suivi Mondial Relay. Le code postal est lu sur la commande. Le remplir seulement s'il manque.

La même action en ligne de commande :

```bash
curl -X POST "https://evangelys-mails.<sous-domaine>.workers.dev/expedition" \
  -H "Authorization: Bearer LE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"id":"pi_…","tracking":"12345678"}'
```

Le lien envoyé au client est celui du suivi public :

`https://www.mondialrelay.fr/suivi-de-colis/?NumeroExpedition=NUMERO&CodePostal=CODEPOSTAL`

Ce sont les noms des champs du formulaire Mondial Relay. Un second envoi pour la même commande est refusé. Si l'envoi échoue, rien n'est marqué : on peut réessayer. Si une tentative reste coincée, elle se libère au bout de deux minutes.

## Essai local

```bash
cd mail
cp .dev.vars.example .dev.vars
npm test
```

`.dev.vars` reste sur la machine. Les tests n'envoient aucun mail : ils parlent à Stripe et à Resend fictifs, et le seul destinataire d'essai prévu est contact@evangelys.fr.
