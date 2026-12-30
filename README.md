# The 2027 Take Over : précommande de champagne

Page simple pour la soirée « The 2027 Take Over » (Xperience), le 1er janvier 2027 au Guvnor Lounge, Ottawa.
Elle pousse les invités à précommander un verre ou une bouteille de champagne avec un code promo.

**Technique :** Next.js 16, sans base de données, hébergé sur Vercel.
La version complète (billets Eventbrite, codes promo en base, espace admin) est gardée sur la branche `version-complete`.

## Ce que fait la page

- **Accueil :** titre, date, lieu, compte à rebours, bouton vers la carte (et vers Eventbrite si le lien est renseigné).
- **Musique :** une boucle originale de 10 secondes, jouée par le navigateur (aucun fichier audio, aucun droit à payer). Elle démarre avec le bouton « Play » en haut à droite, car les navigateurs bloquent le son au chargement. Elle se coupe si on change d'onglet.
- **Carte du champagne :** prix au verre et à la bouteille. Le code promo s'applique à toute la carte et affiche l'ancien et le nouveau prix.
- **Paiement :** pas encore branché. Les boutons affichent « Coming soon » (`PAYMENT_ENABLED` dans `src/content/event.ts`).
- **Retrait à la soirée :** les 4 étapes expliquées sur la page (voir plus bas).
- **Lien partageable** qui préremplit le code : `https://LE-SITE/?code=TAKEOVER2027#champagne`.

## À modifier

- **Carte et prix** (exemples pour l'instant), textes, contact, réseaux : `src/content/event.ts`.
- **Codes promo :** variable `PROMO_CODES`, par exemple `TAKEOVER2027:10%,BANZZ:5$` (`%` = pourcentage, `$` = montant fixe). Sans cette variable, seul `TAKEOVER2027` à 10 % fonctionne. Les codes sont vérifiés côté serveur, ils n'apparaissent pas dans le code de la page.
- **Lien billets :** variable `NEXT_PUBLIC_EVENTBRITE_URL` (facultative).

## Retrait des commandes à la soirée

Quand le paiement sera branché, la confirmation envoyée par e-mail contiendra un numéro de commande et un QR code.
À la soirée, un comptoir « Pre-order » au bar : l'invité montre son QR code et une pièce d'identité au même nom (19 ans minimum en Ontario).
Le barman vérifie la commande sur la liste des paiements, la coche et sert. Les bouteilles arrivent avec seau et verres. Retrait possible jusqu'à 1 h.

## Lancer en local

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm test           # tests des codes promo
```

## Mettre en ligne sur Vercel

1. Vercel > Add New > Project > importer le dépôt GitHub (Next.js est détecté).
2. Settings > Environment Variables : `NEXT_PUBLIC_SITE_URL`, `PROMO_CODES`, et si besoin `NEXT_PUBLIC_EVENTBRITE_URL`.
3. Deploy. Puis Settings > Domains pour brancher le nom de domaine, et mettre à jour `NEXT_PUBLIC_SITE_URL`.
