# Contribuer à Sinora

## Branches

Quatre niveaux, du plus instable au plus stable :

| Branche | Rôle | Déploiement Vercel |
| --- | --- | --- |
| `feat/…`, `fix/…`, `chore/…` | une issue | preview de la PR |
| `hotfix/…` | correctif urgent, depuis `main` | preview de la PR |
| `dev` | intégration des PR | preview de branche `dev` |
| `main` | recette, versions taguées | preview de branche `main` |
| `prod` | production | production (sinora.ramzibenmansour.com) |

Les changements ne remontent que dans ce sens, toujours en avance rapide (fast-forward) : l'historique reste linéaire et identique d'une branche à l'autre. On ne pousse jamais directement sur `main` ni sur `prod`. Seule exception : une PR `hotfix/` vers `main`, décrite plus bas.

## Cycle de travail

1. Chaque changement part d'une issue. Elle décrit l'objectif, le périmètre et les critères d'acceptation, et elle est rattachée au milestone de la version visée.
2. Une branche par issue, créée depuis `dev` :
   - `feat/<issue>-<slug>` pour une fonctionnalité
   - `fix/<issue>-<slug>` pour un correctif
   - `chore/<issue>-<slug>`, `docs/<issue>-<slug>`, `refactor/<issue>-<slug>`
3. Commits au format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `type(scope): sujet`.
4. Pull request vers `dev` avec `Closes #<issue>` dans la description. La CI doit être verte et le déploiement de preview Vercel `READY` avant le merge.
5. Un commit par PR, intégré sur `dev` en avance rapide.
6. Quand un lot est stable sur `dev`, il passe sur `main` pour la recette (PR `dev` vers `main`, avance rapide).

## Vérifications locales

```bash
pnpm lint
pnpm typecheck  # types des routes (next typegen) puis TypeScript 7
pnpm check:typography
pnpm check:changelog
pnpm test
pnpm build
pnpm test:e2e   # parcours Playwright sur le build (pnpm exec playwright install chromium la première fois)
```

Rendu à vérifier pour toute PR d'interface : trois langues (fr, en, zh), mode clair et sombre, mobile.

## Versions

Le projet suit SemVer, en phase `0.x` :

- **mineure** (`0.2.0`) : un milestone livré, nouvelles fonctionnalités ;
- **patch** (`0.2.1`) : correctifs uniquement.

Chaque PR alimente la section `## [Unreleased]` du `CHANGELOG.md`.

## Publier une version

1. Sur `dev`, ouvrir une PR `chore(release): vX.Y.Z` qui :
   - passe `version` à `X.Y.Z` dans `package.json` ;
   - renomme `## [Unreleased]` en `## [X.Y.Z] - AAAA-MM-JJ` et rouvre une section `Unreleased` vide ;
   - met à jour les liens de comparaison en bas du changelog.
2. Après la recette, faire passer `dev` sur `main`.
3. Sur `main`, le job `release` de la CI crée le tag `vX.Y.Z` et la release GitHub à partir de la section du changelog. Aucune release n'est publiée sans entrée de changelog.
4. Mise en production :
   - **version mineure** (`X.Y.0`) : le même job pousse automatiquement le commit tagué sur `prod`, que Vercel déploie en production ;
   - **correctif** (`X.Y.Z`) : il reste sur `main` et part en production avec la mineure suivante, sauf correctif urgent (voir plus bas). Le workflow manuel « Mise en production » reste disponible en secours.
5. Vérifier que le déploiement de production Vercel est `READY`.

`prod` ne reçoit que des commits tagués : le job `prod-guard` de la CI échoue sinon.

## Recette d'un déploiement

Les tests de bout en bout peuvent viser un déploiement déjà en ligne, par exemple celui de `main` :

```bash
E2E_BASE_URL=https://<deploiement>.vercel.app E2E_STORAGE_STATE=etat.json pnpm test:e2e
```

Les déploiements hors production sont protégés : `etat.json` est un état Playwright contenant le cookie `_vercel_jwt` obtenu en ouvrant un lien de partage Vercel. L'en-tête `x-vercel-skip-toolbar` est ajouté automatiquement pour retirer la barre d'outils des previews.

## Correctif urgent

Chaque version apporte son lot de bugs. Un bug est **urgent** s'il casse un parcours principal en production (page en erreur, carnet illisible, recherche ou planificateur inutilisable, données fausses qui peuvent faire rater un événement). Il n'attend pas la mineure suivante.

La détection est automatique : le workflow « Surveillance de la production » lance les tests de fumée contre le site toutes les six heures et ouvre une issue `bug` + `surveillance` en cas d'échec (ou la complète si elle est déjà ouverte). Pour lancer ces tests à la main : `E2E_BASE_URL=https://sinora.ramzibenmansour.com pnpm exec playwright test e2e/smoke.spec.ts`.

1. **Contenir** : si la production est cassée, rollback Vercel immédiat sur le déploiement précédent.
2. **Issue** avec le label `bug`, rattachée au milestone de correctifs de la version en cours (`vX.Y.x - Correctifs`).
3. **Branche `hotfix/<issue>-<slug>` créée depuis `main`**, un seul commit `fix(...)`, test de non-régression inclus.
4. **PR vers `main`** (et non vers `dev`). CI verte et preview `READY` exigées comme pour toute PR.
5. **Release correctif** sur la même branche : version `X.Y.Z+1`, section du changelog, et trailer `Production: urgent` dans le message du commit de release. Après intégration sur `main`, la CI crée le tag et pousse le correctif sur `prod`.
6. **Report sur `dev`** : `dev` est rebasée sur `main` (`git rebase origin/main` puis `git push --force-with-lease origin dev`). Les commits en attente sur `dev` sont rejoués après le correctif, et l'avance rapide de `dev` vers `main` reste possible à la release suivante.
7. **Vérifier** le déploiement de production et les erreurs d'exécution, puis fermer l'issue.

Si `main` est en recette d'une mineure au moment du bug, le correctif part avec cette mineure au lieu d'une release correctif.

Un bug non urgent suit le cycle normal (`fix/` vers `dev`) et part avec la mineure suivante.


## Ancienne interface

Depuis la version 3.0.0, la nouvelle interface est servie à tous. L'ancienne reste accessible depuis les réglages (cookie `sinora-ui=v1`, lien `?ui=v1`) pour montrer le point de départ du projet. Elle est figée :

- on ne la modifie plus, sauf faille de sécurité ou casse du build ;
- on n'y ajoute rien, et les nouvelles fonctionnalités ne visent que la nouvelle interface ;
- aucun test ne la vise, à part le test fumée de `e2e/beta.spec.ts` qui vérifie qu'elle s'ouvre avec son bandeau ;
- l'accessibilité, la responsivité et la typographie ne sont vérifiées que sur la nouvelle interface.

Son rendu est la branche « v1 » des pages qui testent `getUi()` (`src/lib/ui-version.server.ts`). Sont figés les composants rendus seulement dans cette branche, en particulier :

- `src/components/home/` ;
- `src/components/layout/`, sauf `legacy-notice`, `nav-progress`, `theme-script`, `theme-toggle`, `locale-switcher` et `ui-switch-link`, que la nouvelle interface utilise aussi ;
- `src/components/destinations/`, sauf `exploration-map.tsx` ;
- les explorateurs d'événements et de lieux de `src/components/events/` et `src/components/activities/` que la bêta a remplacés.

Un composant rendu aussi par la nouvelle interface reste maintenu : vue voyage (`src/components/trip/`), planificateur (`src/components/route-planner/`), pages Préparer (`src/components/pretrip/`), page de confidentialité, store du carnet (`src/features/travel-journal/`). En cas de doute, chercher où le composant est importé et si ce rendu passe par la branche « v2 ».

## Données du carnet

Le carnet est stocké dans le `localStorage` du navigateur. Toute modification de la forme des données persistées impose :

- d'incrémenter `JOURNAL_SCHEMA_VERSION` ;
- d'écrire la migration correspondante dans `migrations.ts` ;
- d'ajouter l'instantané de la nouvelle version dans `migrations.fixtures.ts`, sans jamais modifier les anciens (les tests de `migrations.test.ts` échouent sinon).

## Dates d'événements

Une date pas encore publiée par l'organisateur porte `estimated: true` (helper `est(...)` dans les fichiers de données) et s'affiche avec le badge « Dates estimées ». Pour lister celles qui approchent : `pnpm data:estimated [jours]`. Le workflow « Dates à confirmer » tient à jour, le 1er de chaque mois, une issue unique (label `dates-a-confirmer`) avec une case par date des 90 jours suivants ; elle se ferme seule quand la liste est vide.

Pour confirmer une date :

1. trouver l'annonce officielle : organisateur, office du tourisme, gouvernement local ou grand média chinois ;
2. remplacer `est(...)` par `on(...)` (ou retirer `estimated: true`) avec les vraies dates, et corriger la fin si elle a changé ;
3. mettre à jour `lastUpdated` quand le fichier le porte par événement ;
4. citer la source dans le message de commit.

Une saison naturelle (floraisons, feuillages, oiseaux migrateurs) reste estimée : on vérifie seulement qu'elle est toujours plausible.

## Typographie

Pas de tiret cadratin (U+2014) dans le dépôt : utiliser `:` ou `-`. La CI le vérifie.
