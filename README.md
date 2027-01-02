# The 2027 Take Over : précommande de champagne

Page simple pour la soirée « The 2027 Take Over » (Xperience), le 1er janvier 2027 au Guvnor Lounge, Ottawa.
Elle pousse les invités à précommander un verre ou une bouteille de champagne avec un code promo.

**Technique :** Next.js 16, sans base de données, hébergé sur Vercel.
La version complète (billets Eventbrite, codes promo en base, espace admin) se retrouve dans l'historique, au commit `47715e5`.

## Ce que fait la page

- **Accueil :** titre, date, lieu, compte à rebours, bouton vers la carte (et vers Eventbrite si le lien est renseigné).
- **Musique :** un extrait de « Business » (Vybz Kartel), dans `public/music.m4a`, joué en boucle dès l'ouverture. Si le navigateur bloque le son, il part au premier clic, toucher ou appui sur une touche. Le bouton en haut à droite le coupe, et ce choix est retenu pour les visites suivantes. La musique se met en pause si on change d'onglet. Pour changer d'extrait, remplacer le fichier et ajuster `LOOP` et `PAD` dans `src/components/MusicPlayer.tsx`.
- **Carte du champagne :** prix au verre et à la bouteille. Le code promo s'applique à toute la carte et affiche l'ancien et le nouveau prix. Un code en `$` retire ce montant sur chaque verre ou bouteille.
- **Paiement :** pas encore branché. Le bouton affiche « Checkout opens soon » (`PAYMENT_ENABLED` dans `src/content/event.ts`). Si `CONTACT.whatsapp` ou `CONTACT.email` est rempli, le panier propose d'envoyer la demande de réservation par ce canal.
- **Retrait à la soirée :** les 4 étapes expliquées sur la page (voir plus bas).
- **Lien partageable** qui applique le code automatiquement : `https://LE-SITE/?code=TAKEOVER2027#champagne`.

## Thème de l'affiche

Le titre, le logo XP, la photo des artistes et le papier déchiré viennent de l'affiche officielle et sont dans `src/assets/event/`.
Les vagues sur le rouge (`waves.svg`) reprennent le fond de l'affiche. `fade-x.webp` (ordinateur) et `fade-y.webp` (mobile) fondent le rouge dans la photo de champagne.
Les couleurs (rouge, bleu nuit, vert) sont en haut de `src/app/globals.css`. Le vert ne sert que sur le bleu nuit : il est illisible sur blanc.
Les prix des billets sont dans `TICKETS` (`src/content/event.ts`).
L'image de partage est `src/app/opengraph-image.jpg`, à remplacer si la date ou le lieu change.

## Photos

Les photos sont de vraies photos sous licence libre (Wikimedia Commons), détourées quand il faut, dans `src/assets/bottles/`.
Les auteurs doivent rester cités : la liste est dans `src/content/bottles.ts` et s'affiche sur la page « Legal notice ».
Pour changer une photo, modifier `PHOTOS` dans ce même fichier. Un champagne sans photo s'affiche sans image.

## À modifier

- **Carte et prix** (exemples pour l'instant), textes, contact, réseaux : `src/content/event.ts`.
- **Codes promo :** variable `PROMO_CODES`, par exemple `TAKEOVER2027:10%,BANZZ:5$` (`%` = pourcentage, `$` = montant fixe). Sans cette variable, seul `TAKEOVER2027` à 10 % fonctionne. Les codes sont vérifiés côté serveur, ils n'apparaissent pas dans le code de la page.
- **Lien billets :** variable `NEXT_PUBLIC_EVENTBRITE_URL` (facultative).

## Avant d'ouvrir les précommandes

À vérifier avant de partager le lien du site :

- [ ] **Carte :** remplacer les prix d'exemple de `MENU` (`src/content/event.ts`) par la vraie carte du Guvnor Lounge.
- [ ] **Contact de réservation :** remplir `CONTACT.whatsapp` (chiffres seulement, format international) ou `CONTACT.email`, pour faire apparaître les boutons de réservation.
- [ ] **Billets :** renseigner `NEXT_PUBLIC_EVENTBRITE_URL` dans Vercel.
- [ ] **Codes promo :** renseigner `PROMO_CODES` dans Vercel avec les codes des promoteurs.
- [ ] **Musique :** vérifier que l'organisateur a le droit de diffuser l'extrait sur un site public, ou le remplacer par une musique libre de droits.
- [ ] **Mentions légales :** compléter le nom légal de l'organisateur et un contact (`LEGAL` dans `src/content/event.ts`).

## Retrait des commandes à la soirée

Quand le paiement sera branché, la confirmation envoyée par e-mail contiendra un numéro de commande et un QR code.
À la soirée, un comptoir « Pre-order » au bar : l'invité montre son QR code et une pièce d'identité au même nom (19 ans minimum en Ontario).
Le barman vérifie la commande sur la liste des paiements, la coche et sert. Les bouteilles arrivent avec seau et verres. Retrait possible jusqu'à 1 h.

## Référencement et partage

- **Titre et description :** définis dans `src/app/layout.tsx`, à partir des infos de `src/content/event.ts`. Ils servent à Google et aux aperçus de lien.
- **Aperçu sur WhatsApp, Facebook et Instagram :** l'image est `src/app/opengraph-image.jpg` et son texte alternatif `src/app/opengraph-image.alt.txt`. Les remplacer ensemble si la date ou le lieu change.
- **Données structurées « Event » :** générées dans `src/app/page.tsx` (date, lieu, organisateur), pour que Google reconnaisse la soirée.
- **robots.txt et sitemap.xml :** créés par `src/app/robots.ts` et `src/app/sitemap.ts`. La route `/api` est exclue des moteurs de recherche.
- **Adresse du site :** tout part de `NEXT_PUBLIC_SITE_URL`. Sans cette variable, le site prend le domaine de production fourni par Vercel. La mettre à jour quand le nom de domaine est branché.
- **Vérifier un aperçu :** coller le lien du site dans le débogueur de partage de Facebook, qui affiche l'image et le texte que verront les invités.

## Structure du projet

| Fichier ou dossier | Rôle |
|---|---|
| `src/app/page.tsx` | La page d'accueil : titre, compte à rebours, carte du champagne, retrait, lieu |
| `src/app/api/promo/route.ts` | Vérifie un code promo côté serveur (codes lus dans `PROMO_CODES`) |
| `src/app/legal`, `src/app/privacy` | Mentions légales et confidentialité |
| `src/components/Menu.tsx` | Carte, panier, code promo et boutons de réservation |
| `src/components/MusicPlayer.tsx` | Musique en boucle et bouton pour la couper |
| `src/components/Countdown.tsx` | Compte à rebours jusqu'au 1er janvier 20 h (heure d'Ottawa) |
| `src/components/Bubbles.tsx`, `ScrollReveal.tsx`, `PageFade.tsx` | Animations (bulles, apparition au défilement, fondu d'entrée) |
| `src/content/event.ts` | Tous les textes, la carte, les prix, le contact et les réglages |
| `src/content/bottles.ts` | Photos des bouteilles et crédits des auteurs |
| `src/lib/promo.ts` | Calcul des réductions, testé dans `tests/promo.test.ts` |
| `src/assets/` | Images de l'affiche et des bouteilles |
| `public/music.m4a` | L'extrait musical |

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
