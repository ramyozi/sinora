# Photos

Toutes les photos viennent de Wikimedia Commons, sous licence libre (CC BY, CC BY-SA, CC0 ou domaine public). Le site les relaie par son propre domaine (`/media`) pour qu'elles s'affichent aussi depuis la Chine.

## Où sont les photos

| Pour                    | Fichier                                                                                       | Source                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Une ville               | `wikiTitle` de la ville                                                                       | image en tête de l'article Wikipédia                     |
| Un lieu                 | `coverImageUrl` ou `coverWikiTitle` dans les données, sinon `src/data/activities/photos.json` | saisie, ou mode `photos` et `more` de l'action           |
| Un lieu sans photo      | `src/data/activities/illustrations.json`                                                      | photo d'illustration de sa famille, signalée comme telle |
| Un événement            | `imageUrl` dans les données, sinon `src/data/events/photos.json`                              | saisie, ou mode `events` de l'action                     |
| Un événement sans photo |                                                                                               | photo de sa ville                                        |

Une photo choisie à la main s'écrit `https://commons.wikimedia.org/wiki/Special:FilePath/<Nom_du_fichier.jpg>`. Les tests refusent tout autre format, ainsi que les cartes, logos et SVG.

## Chercher des photos

Tout passe par l'action « Photos des lieux » ([workflows](../automatisation/workflows.md#photos-des-lieux-activity-photosyml)), qui produit des planches contact numérotées.

### Lieux

1. Mode `photos`, puis `more` pour ceux qui restent.
2. Les correspondances sont strictes (le nom du fichier reprend celui du lieu) : le fichier `photos.json` produit peut être recopié après un coup d'œil.
3. Fusionner dans `src/data/activities/photos.json`.

### Illustrations par famille

1. Mode `candidates`, champ **slugs** avec la ou les familles (`shopping barbecue`).
2. Ouvrir `sheets/<famille>.jpg`, noter les numéros à garder.
3. Reporter les entrées choisies de `candidates.json` (`url`, `page`, `license`, `artist`) dans la famille de `src/data/activities/illustrations.json`.

Les sources de chaque famille sont en tête de `scripts/photos/illustration-candidates.mts` :

- une catégorie Commons, écrite telle quelle (`Chuanr`) ;
- `search:` pour une recherche plein texte dans les fichiers Commons, quand aucune catégorie n'est bien remplie. `search:intitle:烤串` ne cherche que dans les titres ;
- `openverse:` pour une recherche sur [Openverse](https://openverse.org), l'index des images sous licence libre (Commons, Flickr, musées). Il retrouve souvent des fichiers Commons que la recherche de Commons rate. Ses résultats passent en tête de planche.

Le script écarte les photos déjà retenues. Je vise au moins huit photos par famille, pour que deux lieux voisins n'aient pas la même.

#### Photos hors de Commons

Une photo Flickr ne peut pas être affichée depuis Flickr : le site est bloqué en Chine, et le relais `/media/` ne couvre que Wikimedia. Le site la sert donc lui-même :

1. Ajouter l'entrée à `scripts/photos/to-import.json` : `key` (la famille), `file` (nom du fichier, sans extension), `url`, `page`, `license`, `artist`, repris de `candidates.json`.
2. Lancer le mode `import`. Le script `scripts/photos/import-illustrations.py` réduit chaque photo à 1600 px de large et la réenregistre en JPEG.
3. Copier `import/public/photos/illustrations/` dans `public/photos/illustrations/`, et les entrées de `import/entries.json` dans `illustrations.json`.
4. Vider `to-import.json`.

### Événements

1. Mode `events`. Il traite les événements encore sans photo propre qui prennent la photo de leur ville, et ceux listés dans `scripts/photos/event-photo-subjects.json`. Ce fichier sert quand la photo actuelle (Wikipédia, jeu de données ou ville) montre le lieu sans le sujet, ou à la mauvaise saison : chaque événement y reçoit des recherches qui décrivent ce qu'on veut voir (`黄山 雪景`, « Songhua River ice floes », « Harbin marathon »...). Elles passent avant les autres, sur Commons comme sur Openverse. On peut relancer sans risque.
2. Ouvrir les planches `sheets/lot-NN.jpg` : une ligne par événement, six photos au plus. La correspondance ligne et événement est dans `event-photos-sheets.json`.
3. Garder une photo si elle montre l'événement lui-même, ou son sujet à la bonne saison (la montagne enneigée pour le givre, les arbres en fleurs pour une floraison, des coureurs pour un marathon). Le lieu seul ne suffit que pour une fête qui n'a pas d'image propre à elle. Écarter une autre ville, une autre fête, une mauvaise saison, des gros plans de personnes, une marque en avant.
4. Ajouter l'entrée dans `src/data/events/photos.json` : `url` au format `Special:FilePath`, `page`, `license`, `artist`.
5. Quand je reprends la photo d'un lieu du catalogue, je laisse `license` et `artist` vides, je relance le mode `events` avec `none` dans **slugs**, et je reporte `event-photos-credits.json`.

#### Photos d'illustration

Quand aucune photo libre ne montre l'événement, une photo du même sujet prise ailleurs vaut mieux qu'une vue de la ville ou du lieu à la mauvaise saison : des coureurs pour un marathon, des pêchers en fleurs pour une floraison, des lanternes pour une fête des lanternes.

- Les photos par thème sont dans `src/data/events/illustrations.json` (`course`, `lanternes`, `glace`, `neige`, `pechers`, `feuilles-rouges`, `bateaux-dragons`...), le thème de chaque événement dans `src/data/events/illustrations.ts`.
- Une photo propre de `photos.json` passe toujours avant.
- La fiche affiche « Photo d'illustration : elle montre ce type de fête, pas cet événement ».
- Pour une nouvelle photo de thème, laisser `license` et `artist` vides, lancer le mode `events` avec `none` dans **slugs**, et reporter les clés `illustration:<thème>:<rang>` de `event-photos-credits.json`.

`photos.test.ts` vérifie que chaque photo vise un événement existant et porte un crédit. La fiche de l'événement affiche l'auteur et la licence sur la photo.

## Vérifier les titres Wikipédia

Une photo de ville ou de lieu qui ne s'affiche pas vient souvent d'un titre Wikipédia faux ou d'une page d'homonymie. L'action « Titres Wikipédia » le vérifie chaque semaine, en local : `pnpm data:wiki`.
