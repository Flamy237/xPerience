# The 2027 Take Over

Site de la soirée « The 2027 Take Over » (Xperience), le 1er janvier 2027 au Guvnor Lounge, Ottawa.
Une page en anglais, des codes promo vérifiés côté serveur puis transmis à Eventbrite, et un espace d'administration.

**Technique :** Next.js 16 (App Router) + PostgreSQL (Neon), hébergé sur Vercel. Aucune donnée bancaire sur le site : le paiement se fait sur Eventbrite.

## Ce qui est fait

- **Page publique** (`/`) : accueil avec compte à rebours, la soirée, les artistes, les billets, le lieu (carte + itinéraire), les infos pratiques, le pied de page. Bouton « Get tickets » toujours visible sur mobile. Après la soirée, les boutons d'achat laissent place à un message de remerciement.
- **Codes promo** : le visiteur choisit son tarif, saisit son code, voit l'ancien prix, la réduction et le nouveau prix. « Get tickets » passe par `/go`, qui compte le clic et redirige vers Eventbrite avec `?discount=CODE`.
  - Code insensible à la casse, pourcentage ou montant fixe (jamais sous 0 $), un ou plusieurs tarifs, dates de début et de fin en heure d'Ottawa, partenaire, actif ou désactivé.
  - Messages distincts : code inconnu, expiré, pas encore actif, désactivé, non valable pour ce tarif.
  - 10 essais max par visiteur toutes les 10 minutes (anti-devinette).
  - Lien partageable qui préremplit le code : `https://LE-SITE/?code=BANZZ10#tickets`.
- **Administration** (`/admin`) : connexion par e-mail et mot de passe (hash bcrypt, 5 essais / 15 min), création, modification, désactivation et suppression des codes, compteurs de validations et de clics par code, statut et prix de chaque tarif, lien Eventbrite.
- **Référencement et partage** : titre, description, données structurées « Event », image d'aperçu générée (`/opengraph-image`), `robots.txt`, `sitemap.xml`.

## Contenus provisoires à remplacer

Tous les textes sont dans **`src/content/event.ts`** (lignes marquées `PROVISOIRE`) :

- Affiche ou logo : déposer le fichier dans `public/` et renseigner `POSTER_IMAGE`.
- Photos des artistes (détourées, noir et blanc) : `public/artists/` puis le champ `image` de chaque artiste.
- Textes de présentation, questions fréquentes (âge, tenue, remboursement), contact, réseaux sociaux, mentions légales.

Les prix, le tarif en vente et le lien Eventbrite se changent dans l'admin, pas dans le code.

## Lancer en local

```bash
npm install
cp .env.example .env.local     # puis remplir les valeurs
npm run hash-password -- "UnMotDePasseLong"   # copier la ligne obtenue dans .env.local
npm run db:setup               # crée les tables
npm run dev                    # http://localhost:3000
npm test                       # tests de la logique des codes promo
```

## Mettre en ligne (Vercel + Neon)

1. Importer le dépôt GitHub dans Vercel (« Add New… > Project »).
2. Dans le projet Vercel, onglet **Storage** : créer une base **Neon** et la relier au projet. Vercel ajoute `DATABASE_URL` tout seul.
3. Dans **Settings > Environment Variables**, ajouter `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` et `SESSION_SECRET` (voir `.env.example`).
4. Créer les tables une fois : en local, mettre la `DATABASE_URL` de Neon dans `.env.local` puis `npm run db:setup`.
5. Redéployer, puis brancher le nom de domaine dans **Settings > Domains**.

## Avant la mise en ligne

- Créer chaque code promo **à l'identique** dans Eventbrite (le site vérifie, Eventbrite applique et encaisse). Le nombre maximal d'utilisations se règle dans Eventbrite.
- Tester un vrai lien `/go` avec un code : il doit arriver appliqué sur Eventbrite.
- Vérifier l'aperçu de partage avec le débogueur de partage de Facebook.
