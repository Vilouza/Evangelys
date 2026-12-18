# Evangelys

Site vitrine d'Evangelys (evangelys.fr) : Vierges de Lourdes, Vierges Miraculeuses, Sainte Famille et crèche de Noël imprimées à la pièce.

Site statique publié avec GitHub Pages.

- `index.html` : la page, avec la liste des modèles, couleurs, tailles et prix dans le script en bas (`MODELS`, `STD`).
- `STRIPE` (en haut du script) : lien de paiement de chaque modèle. Vide = le bouton mène au formulaire de commande par e-mail. `STRIPE_COLOR`, dans `catalog.js`, donne un lien différent selon la couleur (ex-voto, Vierge à l'Enfant double couronne).
- `cut/` : photos détourées, toutes au même format (900 × 1200, fond transparent). Les photos d'ambiance (crèche, ex-voto, colombes, nouvelles statues) gardent leur cadre.
- `partage.jpg` : image d'aperçu quand le lien est partagé sur les réseaux.
- `CNAME` : relie le site au domaine evangelys.fr.

Pages produit (HTML statique, un dossier par fiche) :

- `creche-de-noel-9-pieces/`
- `statue-notre-dame-de-lourdes/`
- `statue-vierge-miraculeuse/`
- `statue-sainte-famille/`
- `ex-voto-coeur-sacre/`
- `lot-de-3-colombes-murales/`
- `creche-de-noel-doree/`
- `statue-vierge-a-l-enfant/`
- `statue-vierge-a-l-enfant-double-couronne/`
- `statue-sacre-coeur/`
- `statue-lourdes-phosphorescente/`
- `statue-vierge-marie-22-cm/`
- `grande-vierge-de-lourdes/`
- `buste-personnalise/`

`catalog.js` : liste des modèles, couleurs, tailles, prix et liens Stripe, et le script qui enrichit les fiches (couleur, taille, lots). `site.css` : styles partagés.

`mail/` : Worker Cloudflare qui envoie le mail de confirmation (webhook Stripe) et le mail de suivi Mondial Relay. Le site statique ne change pas. Les étapes de mise en service sont dans `mail/README.md`.
