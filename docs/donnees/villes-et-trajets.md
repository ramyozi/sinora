# Villes et trajets

## Villes

| Fichier                                | Contenu                                                    |
| -------------------------------------- | ---------------------------------------------------------- |
| `src/data/cities/dataset.ts`           | Villes du noyau initial, avec identité et points d'intérêt |
| `src/data/cities/dataset-additions.ts` | Villes ajoutées ensuite                                    |
| `src/data/cities/climate.json`         | Normales mensuelles (températures, pluie), générées        |
| `src/data/cities/search-terms.ts`      | Autres noms et graphies pour la recherche                  |

Le slug d'une ville (`pekin`, `xian`, `lhassa`...) sert partout : adresses, lieux, événements, trajets. Il ne change jamais une fois publié.

### Ajouter une ville

1. Ajouter la ville dans `dataset-additions.ts` (nom en trois langues, région, coordonnées, saisons, budget, titre Wikipédia pour la photo).
2. Lui donner au moins deux liaisons (voir plus bas).
3. Lancer les actions qui dépendent des villes, puis reporter leurs fichiers :
   - « Normales climatiques » pour `climate.json` ;
   - « Activités générées » avec le slug de la ville ;
   - « Adresses OpenStreetMap » et « Pages Wikivoyage » avec le slug.
4. `pnpm test` : les tests signalent ce qui manque (climat, liaisons, traductions).

## Liaisons entre villes

| Fichier                                    | Contenu                                |
| ------------------------------------------ | -------------------------------------- |
| `src/data/routes/connections.ts`           | Liaisons du premier graphe             |
| `src/data/routes/connections-additions.ts` | Liaisons des villes ajoutées ensuite   |
| `src/data/routes/pathfinding.ts`           | Trajet le plus court entre deux villes |
| `src/data/routes/booking.ts`               | Plateformes de réservation par mode    |

Une liaison vaut dans les deux sens. Elle donne le mode (`hsr` pour le train à grande vitesse, `train`, `flight`, `bus`), la durée en heures, la distance, une fourchette de prix en yuans et, au besoin, une note en trois langues, les périodes de foule et la fatigue ou l'intérêt du paysage.

Durées et prix sont indicatifs : je les prends sur les horaires de 12306 pour le train et sur les vols directs courants. `connections.test.ts` vérifie que chaque ville a au moins deux liaisons, qu'aucune paire n'est déclarée deux fois, que la vitesse moyenne est plausible pour le mode, et qu'un trajet existe entre n'importe quelles deux villes.

La page d'un voyage affiche le trajet entre deux étapes à partir de ces liaisons, avec les correspondances quand il n'y a pas de liaison directe.

## Périodes de foule

`src/data/routes/calendar.ts` liste les périodes de forte affluence : Nouvel An, Chunyun, Nouvel An lunaire, Qingming, 1er mai, Bateaux-dragons, été, mi-automne, Golden Week.

Les dates des congés viennent de l'avis annuel du Conseil des affaires de l'État (国务院办公厅关于部分节假日安排的通知), publié début novembre pour l'année suivante. **Chaque mois de novembre**, j'ajoute l'année suivante en reprenant l'avis officiel. Le Chunyun couvre 40 jours à partir de 15 jours avant le Nouvel An lunaire ; ses dates officielles sont annoncées en janvier par le ministère des Transports.

`calendar.test.ts` vérifie que les fenêtres sont valides et que les congés du Nouvel An tombent dans le Chunyun.
