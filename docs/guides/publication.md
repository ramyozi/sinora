# Publication

Les règles complètes sont dans [CONTRIBUTING](../../CONTRIBUTING.md). Cette page est l'aide-mémoire pratique.

## Le chemin d'un changement

```
feat/… ──PR──▶ dev ──▶ main ──▶ prod
 (preview)    (preview) (recette, tag)  (production)
```

| Branche                                | Rôle                      | Vercel                             |
| -------------------------------------- | ------------------------- | ---------------------------------- |
| `feat/…`, `fix/…`, `chore/…`, `docs/…` | une issue                 | preview de la PR                   |
| `dev`                                  | intégration               | preview de la branche              |
| `main`                                 | recette, versions taguées | preview de la branche              |
| `prod`                                 | production                | https://sinora.ramzibenmansour.com |

Tout avance en fast-forward : l'historique est le même sur les quatre branches. Je ne pousse jamais à la main sur `main` ni sur `prod` hors procédure.

## Une PR

1. Une issue d'abord, rattachée au milestone de la version visée.
2. Une branche depuis `dev`, nommée `feat/<issue>-<slug>` (ou `fix/`, `chore/`, `docs/`).
3. Commits au format `type(scope): sujet`. `Closes #<issue>` dans la PR.
4. CI verte, preview Vercel prête, puis intégration sur `dev` en fast-forward :

```bash
git fetch origin
git merge-base --is-ancestor origin/dev <commit> && git push origin <commit>:dev
```

Le push marque la PR comme fusionnée.

## Choisir le numéro de version

- **mineure** (`3.2.0`) : de nouvelles fonctionnalités. Part en production automatiquement.
- **correctif** (`3.2.1`) : uniquement des corrections. Reste sur `main` jusqu'à la mineure suivante, sauf correctif urgent.
- **majeure** (`4.0.0`) : un changement qui casse l'existant pour l'utilisateur (comme le passage à la nouvelle interface en 3.0.0).

## Publier une version

1. Depuis `dev`, branche `chore/release-X.Y.Z` :
   - `version` à `X.Y.Z` dans `package.json` ;
   - dans `CHANGELOG.md`, nouvelle section `## [X.Y.Z] - AAAA-MM-JJ` sous `## [Unreleased]`, et lien de comparaison en bas du fichier ;
   - `node scripts/release-notes.mjs --check` doit répondre OK.
2. PR `chore(release): vX.Y.Z` vers `dev`, CI verte, intégration sur `dev`.
3. `dev` passe sur `main` en fast-forward : `git push origin <commit>:main`.
4. La CI de `main` crée le tag et la release GitHub. Pour une mineure, elle pousse aussi le commit sur `prod`.
5. Vérifier la production (voir plus bas).

Pour suivre l'avancement :

```bash
gh run list --limit 5
git ls-remote origin refs/tags/vX.Y.Z refs/heads/prod   # les deux doivent pointer sur le même commit
```

## Vérifier la production

- Le pied de page affiche « Version X.Y.Z ».
- Les tests de fumée passent contre le site :

```bash
E2E_BASE_URL=https://sinora.ramzibenmansour.com pnpm exec playwright test e2e/smoke.spec.ts
```

- Les nouveautés de la version s'ouvrent et fonctionnent, sur téléphone et ordinateur.
- Pas d'erreur d'exécution dans le tableau de bord Vercel.

## Correctif urgent

Un bug est urgent s'il casse un parcours principal en production. Résumé (détail dans [CONTRIBUTING](../../CONTRIBUTING.md#correctif-urgent)) :

1. Production cassée : rollback Vercel sur le déploiement précédent.
2. Issue `bug`, branche `hotfix/<issue>-<slug>` depuis `main`, un commit `fix(...)` avec son test.
3. PR vers `main`. Commit de release `X.Y.Z+1` avec la ligne `Production: urgent` en fin de message.
4. La CI crée le tag et pousse sur `prod`.
5. `dev` est rebasée sur `main` : `git rebase origin/main` puis `git push --force-with-lease origin dev`.

Si le correctif est déjà publié sans le trailer, l'action « Mise en production » pousse un tag existant sur `prod` ([workflows](../automatisation/workflows.md#mise-en-production-productionyml)).
