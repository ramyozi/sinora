# Développement local

## Installer et lancer

Il faut Node 24 et pnpm 9.

```bash
pnpm install
pnpm dev          # http://localhost:3000, la racine redirige vers /fr, /en ou /zh
```

`pnpm dev` et `pnpm build` copient d'abord le worker de MapLibre dans `public/maplibre/` (`scripts/copy-maplibre-worker.mjs`). Ce dossier suit la version installée : inutile d'y toucher.

Pour tester comme en production :

```bash
pnpm build
pnpm start        # http://localhost:3000
```

Aucune variable d'environnement n'est obligatoire. `NEXT_PUBLIC_SITE_URL` fixe l'adresse utilisée pour les liens absolus (sitemap, aperçus de partage) ; par défaut c'est `https://sinora.ramzibenmansour.com`.

### TypeScript

Deux versions sont installées. TypeScript 7 (paquet `typescript-7`, commande `tsc`) vérifie les types : `pnpm typecheck` génère les types des routes avec `next typegen`, puis lance `tsc --noEmit`, en une seconde environ contre une dizaine en 6. Le paquet `typescript` reste en 6 (commande `tsc6`) parce qu'ESLint et ses règles TypeScript n'acceptent pas encore la 7.

Comme la CI lance `pnpm typecheck` avant le build, `next build` ne revérifie pas les types (`typescript.ignoreBuildErrors` dans `next.config.ts`). En local, penser à lancer `pnpm typecheck` : `pnpm build` seul laisse passer une erreur de type.

Quand typescript-eslint acceptera TypeScript 7, il suffira de passer `typescript` en 7, de retirer `typescript-7` et de remettre la vérification dans le build.

Le build réécrit parfois `AGENTS.md` : si `git status` le montre modifié sans raison, `git checkout AGENTS.md`.

## Structure

```
src/
  app/[mode]/[locale]/ pages par langue (fr, en, zh), mode posé par le proxy
  app/api/            routes d'API (bascule d'interface, etc.)
  app/media/          relais des images Wikimedia (accès depuis la Chine)
  components/v2/      nouvelle interface
  components/…        composants partagés et ancienne interface (figée)
  data/               villes, événements, lieux, trajets, phrases, avec leurs tests
  features/           carnet de voyage (store, migrations), hors ligne, préparation
  services/           API externes et pipeline des lieux
  i18n/dictionaries/  textes fr.json, en.json, zh.json
  lib/                utilitaires (cartes, navigation, formats, vues de liste)
  proxy.ts            choix de l'interface selon le cookie ou ?ui=
public/sw.js          service worker (consultation hors ligne)
scripts/              scripts de données et de vérification
e2e/                  parcours Playwright
.github/workflows/    actions GitHub (voir docs/automatisation)
```

## Les deux interfaces

Depuis la 3.0.0, la nouvelle interface (v2) est servie à tous. L'ancienne (v1) reste accessible pour montrer le point de départ du projet :

- dans le menu, rubrique des réglages, lien vers l'ancienne interface ;
- ou avec `?ui=v1` dans l'adresse (`?ui=v2` pour revenir) ;
- le choix est gardé dans le cookie `sinora-ui` (valeur `v1`, sinon nouvelle interface).

L'ancienne interface est figée : on n'y touche plus (règles détaillées dans [CONTRIBUTING](../../CONTRIBUTING.md#ancienne-interface)).

## Vues de liste

Les villes, l'agenda et les lieux s'affichent de plusieurs façons (liste, grille, compacte, carte ou calendrier). Le dernier choix est gardé dans un cookie `sinora-view-<liste>`. Par défaut : carte pour les villes, liste pour le reste. La définition est dans `src/lib/list-view/views.ts`.

## Textes et langues

Chaque texte affiché existe en trois langues dans `src/i18n/dictionaries/{fr,en,zh}.json`, avec les mêmes clés. Quand j'ajoute un texte, je l'ajoute dans les trois fichiers. Les données (villes, événements, lieux) portent leurs propres traductions sous la forme `{ fr, en, zh }`.

## Carnet de voyage

Le carnet vit dans le `localStorage` du navigateur, sans compte ni serveur. Toute modification de la forme des données stockées demande une migration (voir [CONTRIBUTING](../../CONTRIBUTING.md#données-du-carnet)).

Un voyage se partage par lien (`/journal/partage#…`) : étapes, dates et programme sont compressés dans le fragment de l'adresse, que le navigateur n'envoie jamais au serveur (`src/features/travel-journal/lib/share.ts`). Le lien suit la même validation et les mêmes migrations qu'un import : changer la forme des données garde les anciens liens lisibles tant que la migration existe.

## Typographie

Pas de tiret cadratin dans le dépôt. `pnpm check:typography` le vérifie, la CI aussi. `node scripts/purge-em-dashes.mjs` les remplace partout si besoin.

## Mesure d'audience

Vercel Web Analytics compte les pages vues et quelques actions, sans cookie ni donnée personnelle (`src/lib/analytics.ts`, `src/components/site-analytics.tsx`). Il ne se charge que si deux conditions sont réunies : `VERCEL_ENV=production` (posée par Vercel) et `SINORA_ANALYTICS=1` (à poser dans les variables d'environnement de production du projet, une fois Web Analytics activé dans l'onglet Analytics). En local, en preview et pendant les tests, rien n'est chargé.

Rien n'est envoyé quand le navigateur demande Do Not Track ou est piloté par des tests (`navigator.webdriver`). Les adresses envoyées perdent leur fragment (voyage partagé) et l'identifiant des voyages du carnet.

Événements suivis : `view_change`, `trip_created`, `trip_offline_ready`, `trip_shared`, `show_chinese`, `calendar_subscribe`, `ui_switch`. Pour en ajouter un, l'ajouter au type `AnalyticsEvent` puis appeler `trackEvent`, sans jamais y mettre de texte saisi par le visiteur. La page de confidentialité liste les actions comptées : la tenir à jour.
