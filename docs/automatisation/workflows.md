# Workflows GitHub

Les actions sont dans `.github/workflows/`. Certaines tournent seules (push, PR, horaire), d'autres se lancent à la main. Celles qui interrogent des API publiques (Wikimedia, Overpass, Open-Meteo) tournent sur GitHub plutôt qu'en local : ces services limitent les appels par adresse IP et répondent souvent 429 depuis une machine perso.

## Lancer une action à la main

Depuis GitHub :

1. onglet **Actions**, choisir l'action dans la colonne de gauche ;
2. bouton **Run workflow** ;
3. **Use workflow from** : la branche à utiliser (`dev` en général, ou une branche de travail si le script y a changé) ;
4. remplir les champs, puis **Run workflow**.

Depuis le terminal, avec `gh` :

```bash
gh workflow run "Photos des lieux" --ref dev -f mode=events -f slugs=""
gh run list --workflow "Photos des lieux" --limit 3
gh run watch <id>
```

Si `gh workflow run` répond 403, c'est le jeton qui n'a pas le droit `workflow` : passer par l'interface.

## Récupérer le résultat

Les actions de données ne modifient jamais le dépôt : elles joignent leurs fichiers à l'exécution (artefacts, gardés 90 jours). Sur la page de l'exécution, section **Artifacts**, ou :

```bash
gh run download <id> -D /tmp/resultat
```

Je relis le résultat, je copie ce que je garde au bon endroit du dépôt, et ça part dans une PR comme n'importe quel changement. Le détail par type de données est dans [Données](../donnees/README.md).

## Vue d'ensemble

| Action                           | Fichier                | Déclenchement                               | Rôle                                                                       |
| -------------------------------- | ---------------------- | ------------------------------------------- | -------------------------------------------------------------------------- |
| CI                               | `ci.yml`               | push sur `dev`, `main`, `prod`, chaque PR   | Vérifie, teste, publie les versions, met en production                     |
| Mise en production               | `production.yml`       | manuel                                      | Secours : pousse un tag déjà publié sur `prod`                             |
| Surveillance de la production    | `monitoring.yml`       | toutes les 6 h, manuel                      | Tests de fumée sur le site en ligne, issue en cas de panne                 |
| Dates à confirmer                | `estimated-dates.yml`  | le 1er du mois, manuel                      | Issue des dates d'événements estimées des 90 jours à venir                 |
| Titres Wikipédia                 | `wiki-titles.yml`      | PR touchant `src/data/`, lundi, manuel      | Vérifie que chaque titre Wikipédia mène à une vraie page                   |
| Nettoyage des descriptions       | `strip-footer.yml`     | issues, PR, commentaires, toutes les heures | Retire les pieds de page de signature ajoutés par des outils               |
| Photos des lieux                 | `activity-photos.yml`  | manuel, et chaque matin (mode `events`)     | Cherche des photos Commons et Openverse (lieux, illustrations, événements) |
| Photos candidates des événements | `image-candidates.yml` | manuel, PR touchant `scripts/curation/`     | Planches de photos candidates par événement                                |
| Activités générées               | `activities.yml`       | manuel, PR touchant le pipeline             | Génère les lieux depuis OpenStreetMap, Wikidata, Wikipédia                 |
| Adresses OpenStreetMap           | `osm-places.yml`       | manuel, PR touchant `scripts/osm/`          | Restaurants, cafés, bars et marchés autour des villes                      |
| Pages Wikivoyage                 | `wikivoyage.yml`       | manuel, PR touchant `scripts/wikivoyage/`   | Fiches et lieux tirés de Wikivoyage                                        |
| Normales climatiques             | `climate.yml`          | manuel                                      | Recalcule le climat mensuel des villes                                     |

## CI (`ci.yml`)

Trois jobs.

**build**, à chaque push sur `dev`, `main`, `prod` et à chaque PR :

1. `pnpm lint`, `pnpm check:typography`, `pnpm check:changelog`, `pnpm test`, `pnpm build` ;
2. parcours Playwright sur le build (`pnpm test:e2e`), bloquants. En cas d'échec, les traces sont jointes (`playwright-traces`) ;
3. budgets Lighthouse bureau et mobile (rapport joint, `lighthouse`).

Une PR ne se fusionne que si ce job est vert.

**release**, seulement sur un push sur `main`, après build :

1. lit la version de `package.json` ;
2. si le tag `vX.Y.Z` n'existe pas encore, crée le tag et la release GitHub avec la section du changelog (`scripts/release-notes.mjs`) ;
3. si c'est une mineure (`X.Y.0`), pousse le commit sur `prod`, que Vercel déploie en production. Un correctif (`X.Y.Z`) reste sur `main`, sauf si le commit de release porte le trailer `Production: urgent`.

**prod-guard**, sur un push sur `prod` : échoue si le commit ne porte pas de tag de version. C'est le garde-fou contre un push manuel.

## Mise en production (`production.yml`)

Secours, rarement utile. Champ **tag** : le tag à mettre en production (`v3.1.1` par exemple). L'action vérifie que le tag est sur `main` et que `prod` ne l'a pas déjà dépassé, puis pousse le commit sur `prod`.

Cas typique : un correctif publié sans le trailer `Production: urgent` qui finalement ne peut pas attendre.

## Surveillance de la production (`monitoring.yml`)

Toutes les six heures, lance `smoke.spec.ts`, `external.spec.ts` et `share.spec.ts` contre https://sinora.ramzibenmansour.com. En cas d'échec, ouvre une issue avec les labels `bug` et `surveillance`, ou ajoute un commentaire si elle est déjà ouverte. C'est le point de départ d'un correctif urgent ([publication.md](../guides/publication.md#correctif-urgent)).

Pour la même vérification en local :

```bash
E2E_BASE_URL=https://sinora.ramzibenmansour.com pnpm exec playwright test e2e/smoke.spec.ts --project=desktop
```

## Dates à confirmer (`estimated-dates.yml`)

Le 1er de chaque mois, liste les dates d'événements encore estimées qui commencent dans les 90 jours (`pnpm data:estimated 90 --markdown`). Une issue unique (label `dates-a-confirmer`) est tenue à jour, avec une case par date et le lien vers la page de l'événement. L'issue se ferme seule quand plus rien n'est à confirmer.

En local : `pnpm data:estimated 120` (le nombre de jours est libre). La marche à suivre pour confirmer une date est dans [Événements](../donnees/evenements.md#dates-estimées).

## Titres Wikipédia (`wiki-titles.yml`)

Vérifie que chaque titre Wikipédia cité dans les données (`wikiTitle`) mène à une vraie page avec une image libre. Sans ça, une faute de frappe ou une page d'homonymie laisse une carte sans photo, sans aucune erreur visible. Tourne sur les PR qui touchent `src/data/`, chaque lundi, et à la demande. En local : `pnpm data:wiki` (peut se faire limiter par Wikipédia).

## Nettoyage des descriptions (`strip-footer.yml`)

Certains outils de publication ajoutent un pied de page de signature (`---` puis `_Generated by [...]_`) en fin d'issue, de PR ou de commentaire. Cette action le retire à la création ou à la modification, et fait un balayage complet toutes les heures et à chaque push sur `main`. Rien à faire de mon côté.

## Photos des lieux (`activity-photos.yml`)

Champs :

- **mode** :
  - `photos` (par défaut) : lieux sans photo, fichiers Commons géolocalisés autour du lieu et dont le nom reprend celui du lieu ;
  - `more` : deuxième passe pour les lieux restés sans photo (étiquettes OpenStreetMap, image Wikidata, article Wikipédia voisin) ;
  - `candidates` : photos d'illustration par famille (cuisine, thé, temple, shopping, barbecue...) prises sur Commons et sur Openverse, avec planches contact ;
  - `import` : copie dans le site les illustrations choisies hors de Commons, listées dans `scripts/photos/to-import.json` ;
  - `events` : photos des événements qui reprennent celle de leur ville, avec planches contact, et crédits Commons des photos déjà retenues ;
- **slugs** : selon le mode, des slugs de lieux ou d'événements, ou des familles d'illustration, séparés par des espaces. Vide : tout.

Artefact `activity-photos-<mode>` :

| Mode             | Fichiers                                                                                          | À reporter dans                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `photos`, `more` | `photos.json`                                                                                     | `src/data/activities/photos.json`                                        |
| `candidates`     | `candidates.json`, `sheets/<famille>.jpg`                                                         | `src/data/activities/illustrations.json`                                 |
| `import`         | `import/public/photos/illustrations/*.jpg`, `import/entries.json`                                 | `public/photos/illustrations/`, `src/data/activities/illustrations.json` |
| `events`         | `event-photos.json`, `event-photos-sheets.json`, `event-photos-credits.json`, `sheets/lot-NN.jpg` | `src/data/events/photos.json`                                            |

Les planches sont numérotées : je les ouvre, je note les numéros des photos qui montrent vraiment le sujet, et je ne garde que celles-là. Détail dans [Photos](../donnees/photos.md).

### Exécution du matin et quota d'Openverse

Chaque jour vers 5 h 20 (heure de Paris), l'action se lance seule en mode `events`. Le résumé de l'exécution liste les événements pour lesquels Openverse a trouvé quelque chose : c'est là que je regarde avant d'ouvrir les planches.

Sans compte, Openverse accepte 20 appels par minute et 200 par jour. Pour ne pas les gaspiller :

- chaque réponse est gardée 30 jours dans le cache de l'action (`.cache/openverse.json`) : une recherche déjà faite ne fait aucun appel ;
- une exécution s'arrête à 150 appels (`OPENVERSE_BUDGET`) ;
- pour un événement, le lieu n'est cherché que si le titre ne donne rien ;
- à la première limite atteinte, Openverse est laissé de côté jusqu'à la fin, sans nouvel essai.

Le quota anonyme est compté par adresse, et les machines de GitHub partagent les leurs : en pratique, il tombe parfois après quelques appels. Le projet a donc un accès Openverse enregistré, dont les identifiants sont les secrets `OPENVERSE_CLIENT_ID` et `OPENVERSE_CLIENT_SECRET` de l'action. Avec eux, le script demande un jeton, le quota est propre au projet et le budget monte à 1000 appels par exécution. Sans eux, il repasse en anonyme.

En pratique, une fois le cache rempli, l'exécution du matin ne coûte presque rien : seuls les nouveaux événements et les réponses de plus de 30 jours sont redemandés.

## Photos candidates des événements (`image-candidates.yml`)

Ancien outil de choix des photos d'événements, toujours utilisable. Exporte les événements (`scripts/curation/dump-events.mts`), cherche sur Commons (`scripts/curation/image-candidates.py`) et produit des planches numérotées. Champ **slugs** pour cibler des événements. Des requêtes en plus peuvent être données dans `scripts/curation/queries.txt` (format `slug | requête | requête`). Pour les nouvelles recherches, le mode `events` de « Photos des lieux » est plus complet.

## Activités générées (`activities.yml`)

Lance `pnpm generate:activities` : pipeline Overpass, Wikidata, Wikipédia, puis normalisation, filtrage et enrichissement. Champ **cities** : slugs séparés par des espaces, ou `--all` pour tout régénérer. Vide : seulement les villes qui n'ont pas encore de fichier. Peut durer près de trois heures avec `--all`.

Artefact `activities` : le contenu de `src/data/activities/generated/`, à recopier tel quel dans le dépôt.

## Adresses OpenStreetMap (`osm-places.yml`)

Récupère les restaurants, cafés, maisons de thé, bars, aires de restauration et marchés nommés autour du centre de chaque ville (`scripts/osm/fetch.mts`), puis les transforme (`scripts/osm/build.mts`). Champ **cities** : slugs, vide pour toutes.

Artefact `osm-places` : les éléments bruts (`osm/`) et les fichiers prêts (`src/data/activities/osm/<ville>.json`), à recopier dans le dépôt. Données © les contributeurs d'OpenStreetMap, licence ODbL.

## Pages Wikivoyage (`wikivoyage.yml`)

Récupère le wikitext des pages Wikivoyage fr et en de chaque ville et de leurs sous-pages de quartier (`scripts/wikivoyage/fetch.mts`), puis en tire des fiches et des lieux (`scripts/wikivoyage/build.mts`). Champ **cities** : slugs, vide pour toutes.

Artefact `wikivoyage` : le wikitext brut et `src/data/activities/voyage/<ville>.json`, à recopier dans le dépôt.

## Normales climatiques (`climate.yml`)

Recalcule les normales mensuelles 2016-2025 de chaque ville depuis l'archive Open-Meteo (`pnpm data:climate`). À lancer après l'ajout d'une ville, ou une fois par an. Artefact `climate` : `climate.json`, à copier dans `src/data/cities/climate.json`.
