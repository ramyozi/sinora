# Contribuer à Sinora

## Cycle de travail

1. Chaque changement part d'une issue. Elle décrit l'objectif, le périmètre et les critères d'acceptation, et elle est rattachée au milestone de la version visée.
2. Une branche par issue, créée depuis `main` :
   - `feat/<issue>-<slug>` pour une fonctionnalité
   - `fix/<issue>-<slug>` pour un correctif
   - `chore/<issue>-<slug>`, `docs/<issue>-<slug>`, `refactor/<issue>-<slug>`
3. Commits au format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `type(scope): sujet`.
4. Pull request vers `main` avec `Closes #<issue>` dans la description. La CI doit être verte et le déploiement de preview Vercel `READY` avant le merge.
5. Un commit par PR, intégré sur `main` en avance rapide (fast-forward) : l'historique reste linéaire et la PR est marquée fusionnée.

`main` est toujours déployable : chaque merge part en production sur Vercel.

## Vérifications locales

```bash
pnpm lint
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

1. Ouvrir une PR `chore(release): vX.Y.Z` qui :
   - passe `version` à `X.Y.Z` dans `package.json` ;
   - renomme `## [Unreleased]` en `## [X.Y.Z] - AAAA-MM-JJ` et rouvre une section `Unreleased` vide ;
   - met à jour les liens de comparaison en bas du changelog.
2. Merger une fois la CI verte.
3. Sur `main`, le job `release` de la CI crée le tag `vX.Y.Z` et la release GitHub à partir de la section du changelog. Aucune release n'est publiée sans entrée de changelog.
4. Vérifier que le déploiement de production Vercel est `READY`.

En cas de régression en production : rollback Vercel immédiat sur le déploiement précédent, puis correctif en `fix/` et version patch.

## Données du carnet

Le carnet est stocké dans le `localStorage` du navigateur. Toute modification de la forme des données persistées impose :

- d'incrémenter `JOURNAL_SCHEMA_VERSION` ;
- d'écrire la migration correspondante dans `migrations.ts` ;
- de la couvrir par un test.

## Typographie

Pas de tiret cadratin (U+2014) dans le dépôt : utiliser `:` ou `-`. La CI le vérifie.
