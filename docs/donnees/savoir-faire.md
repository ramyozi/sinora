# Spécialités

La rubrique « Spécialités », titrée « Une ville, une spécialité » (adresse `/savoir-faire`), met en avant ce qu'une ville fait mieux qu'ailleurs : le thé de Hangzhou, la broderie de Suzhou, la glace de Harbin, les nouilles de Lanzhou.

## Où sont les données

`src/data/savoir-faire/dataset.ts` (première série) et `dataset-villes.ts` (villes aux thèmes plus pointus), une entrée par savoir-faire, saisie à la main. Chaque entrée porte :

| Champ                  | Rôle                                                                          |
| ---------------------- | ----------------------------------------------------------------------------- |
| `citySlug`             | la ville, qui donne la position sur la carte                                  |
| `family`               | `the`, `artisanat`, `cuisine`, `fete` ou `nature` : couleur et pictogramme    |
| `name`, `short`        | nom complet, et étiquette courte affichée sur la pastille choisie             |
| `hanzi`, `pinyin`      | le nom en caractères, repris en grand sur la fiche                            |
| `tagline`, `gesture`   | la phrase d'accroche, puis comment c'est fait                                 |
| `months`, `seasonNote` | les mois conseillés (1 à 12) et une précision sur la saison                   |
| `places`               | slugs de lieux de l'appli liés au savoir-faire, affichés dans « Où le vivre » |
| `day`                  | une journée type, heures croissantes                                          |
| `words`, `souvenirs`   | quelques mots utiles, et quoi rapporter                                       |
| `wikiTitles`           | articles Wikipedia (anglais) : la première photo trouvée sert d'en-tête       |

Les textes sont en trois langues, comme le reste des données. Pour les souvenirs, éviter la viande et les produits laitiers, interdits à l'entrée dans l'Union européenne.

## Vérifications

`src/data/savoir-faire/index.test.ts` vérifie que chaque ville et chaque lieu lié existent (et que le lieu est bien dans la ville), que les trois langues sont remplies, que les mois et les heures sont valides et qu'aucun tiret cadratin ne traîne.

## Affichage

- La carte (`src/components/v2/savoir-faire/sf-map.tsx`) pose une pastille par ville. Les pastilles trop proches à l'écran se regroupent derrière un « +n » qui zoome sur le groupe. Sur mobile, la carte prend l'écran, avec une seule barre de recherche ; les filtres et la liste s'ouvrent à la demande.
- Le filtre « De saison » ne garde que ce qui est de saison ce mois-ci, et la liste met ces savoir-faire en tête. Le mois est lu dans le navigateur, la page étant servie depuis le cache.
- La fiche (`craft-page.tsx`) indique si c'est la saison ou à partir de quel mois elle revient, et reprend la couleur de la famille pour les titres, le calendrier et la journée type.
- Une page ville qui a un savoir-faire le met en avant avant ses lieux incontournables.

La section ne vise que la nouvelle interface : avec l'ancienne, ses pages répondent 404.
