# Lieux

Les lieux de la page « À faire » viennent de cinq sources, assemblées dans `src/data/activities/index.ts`.

| Source                                            | Fichiers                                       | Préfixe de slug       | Mise à jour                                       |
| ------------------------------------------------- | ---------------------------------------------- | --------------------- | ------------------------------------------------- |
| Saisie à la main                                  | `src/data/activities/dataset/<ville>.ts`       | aucun                 | à la main                                         |
| Génération Wikidata et Wikipédia                  | `src/data/activities/generated/<ville>.json`   | `gen-`                | action « Activités générées »                     |
| OpenStreetMap (restaurants, cafés, bars, marchés) | `src/data/activities/osm/<ville>.json`         | `osm-`                | action « Adresses OpenStreetMap »                 |
| Wikivoyage (fiches et nouveaux lieux)             | `src/data/activities/voyage/<ville>.json`      | `wv-`                 | action « Pages Wikivoyage »                       |
| OpenStreetMap (karting, luges, parcs aquatiques)  | `src/data/activities/osm-loisirs/<ville>.json` | `osm-<ville>-loisir-` | action « Adresses OpenStreetMap », mode `loisirs` |

Les fiches Wikivoyage enrichissent un lieu existant quand c'est le même endroit, sinon elles en créent un.

## Régénérer une source

1. Lancer l'action correspondante avec les slugs des villes visées, ou sans rien pour toutes ([workflows](../automatisation/workflows.md)).
2. Télécharger l'artefact : `gh run download <id> -D /tmp/resultat`.
3. Recopier les fichiers dans le dossier de la source, par exemple :

```bash
cp /tmp/resultat/osm-places/src/data/activities/osm/*.json src/data/activities/osm/
```

4. `pnpm test`, puis vérifier quelques pages de lieux en local avant la PR.

## Sensations et loisirs

La catégorie `thrill` regroupe les loisirs que les familles et les jeunes Chinois pratiquent beaucoup : luges sur rail, ponts et passerelles de verre, glissades de glace, karting, rafting, tyroliennes, parcs d'attractions et aquatiques, ski, jeux d'enquête (剧本杀) et salles d'évasion (密室逃脱).

- Les grands classiques sont écrits à la main dans `src/data/activities/dataset/loisirs.ts`. Les jeux d'enquête n'ont pas d'adresse unique : une fiche par grande ville, placée au centre.
- Les fiches générées (Wikidata, Wikivoyage, OpenStreetMap) passent par `src/data/activities/leisure.ts`, qui reconnaît ces lieux à leur nom et les range dans la catégorie. Un faux ami (un « Water Park » qui est un jardin public) s'ajoute à `NOT_LEISURE`.
- Le mode `loisirs` de l'action OpenStreetMap cherche dans un rayon de 40 km, parce que les luges et les tyroliennes sont souvent en montagne. On recopie ensuite tout le dossier :

```bash
cp /tmp/resultat/osm-places/src/data/activities/osm-loisirs/* src/data/activities/osm-loisirs/
```

## Écarter un lieu

Un lieu généré qui n'en est pas un (une personne, une plante, un bâtiment intérieur à un site déjà présent) va dans `src/data/activities/excluded.ts`. Il est écarté à la génération comme à la lecture.

## Résumés

`scripts/tidy-summaries.mts` nettoie les résumés des lieux déjà générés sans relancer tout le pipeline :

```bash
pnpm exec tsx --tsconfig tsconfig.json scripts/tidy-summaries.mts
```

## Photos des lieux

Voir [Photos](photos.md).
