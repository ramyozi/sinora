# Tests

## Avant une PR

```bash
pnpm lint
pnpm check:typography   # aucun tiret cadratin
pnpm check:changelog    # la version de package.json a son entrée de changelog
pnpm test               # tests unitaires
pnpm build
pnpm test:e2e           # parcours sur le build, mobile et ordinateur
```

La CI lance exactement ces étapes, puis les budgets Lighthouse.

## Tests unitaires (Vitest)

Ils vivent à côté du code (`*.test.ts`). Les données ont leurs propres tests de qualité : liens entre villes, dates, photos, traductions, trajets. Un test qui échoue dans `src/data/` veut souvent dire qu'une donnée est incohérente, pas que le code est faux.

```bash
pnpm test                      # tout
pnpm test src/data/events      # un dossier
pnpm test:watch                # en continu
```

## Parcours de bout en bout (Playwright)

Les tests sont dans `e2e/`. Chaque test tourne deux fois : téléphone (Pixel 7) et ordinateur.

```bash
pnpm exec playwright install chromium   # la première fois
pnpm build
pnpm test:e2e                            # démarre pnpm start sur le port 3200
```

Variantes utiles :

```bash
pnpm exec playwright test e2e/events.spec.ts              # un fichier
pnpm exec playwright test -g "pistes"                     # par nom de test
pnpm exec playwright test --project=desktop               # ordinateur seulement
PW_CHROME=/usr/bin/google-chrome pnpm test:e2e            # Chrome déjà installé
pnpm exec playwright test --repeat-each=5 e2e/beta.spec.ts   # traquer un test instable
```

Si un test échoue, la trace est dans `test-results/` (`pnpm exec playwright show-trace <fichier>.zip`). En CI, elle est jointe à l'exécution sous le nom `playwright-traces`.

Quelques fichiers à connaître :

| Fichier                             | Rôle                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------ |
| `smoke.spec.ts`                     | Chaque page principale s'ouvre sans erreur, dans les trois langues                         |
| `responsive.spec.ts`                | Six largeurs d'écran de 320 à 1440 px, aucun débordement, accessibilité en clair et sombre |
| `a11y.spec.ts`                      | Contrôle axe des pages                                                                     |
| `beta.spec.ts`                      | Nouvelle interface, carnet, frise des étapes, ancienne interface sur demande               |
| `share.spec.ts`, `external.spec.ts` | Aperçus de partage et liens externes                                                       |

## Viser un site en ligne

`E2E_BASE_URL` fait tourner les tests contre un site déjà déployé, sans serveur local :

```bash
E2E_BASE_URL=https://sinora.ramzibenmansour.com pnpm exec playwright test e2e/smoke.spec.ts
```

Pour un déploiement de preview protégé par Vercel, il faut en plus un état Playwright avec le cookie d'accès (`E2E_STORAGE_STATE=etat.json`), voir [CONTRIBUTING](../../CONTRIBUTING.md#recette-dun-déploiement).

## Lighthouse

```bash
pnpm build
pnpm test:lighthouse
```

Mesure bureau puis mobile, médiane de trois passages par page. Les seuils sont dans `lighthouserc.json` et `lighthouserc.mobile.json`. Les photos sont bloquées pendant la mesure, pour ne mesurer que le code.
