# Événements

## Où sont les données

| Fichier                                                                                                | Contenu                                                                                          |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `src/data/events/dataset.ts`                                                                           | Noyau initial                                                                                    |
| `src/data/events/dataset-additions.ts`, `dataset-seasonal.ts`, `dataset-wave2.ts` à `dataset-wave4.ts` | Vagues suivantes, par ville ou par saison                                                        |
| `src/data/events/festivals.ts`                                                                         | Grandes fêtes déclinées dans chaque ville (Nouvel An, Lanternes, Bateaux-dragons, mi-automne...) |
| `src/data/events/photos.json`                                                                          | Photos relues des événements, avec crédits                                                       |
| `src/data/events/redirects.ts`                                                                         | Anciens slugs renommés ou retirés                                                                |

Un événement a un slug, une ville, une catégorie, un titre et un résumé en trois langues, et une ou plusieurs dates (`occurrences`). Le reste est facultatif : lieu, adresse, affluence, durée conseillée, priorité, liens officiels.

Les fêtes de `festivals.ts` n'apparaissent que quand une ville est choisie (page ville, filtre ville, voyage) : la vue nationale n'en garde qu'une ligne.

## Ajouter un événement

1. L'ajouter dans le fichier de la vague qui correspond, avec ses trois langues.
2. Dates connues : `on("2027-04-03", "2027-04-05")`. Dates pas encore publiées : `est(...)`, qui ajoute le badge « Dates estimées ».
3. Une source fiable : organisateur, office du tourisme, gouvernement local ou grand média chinois.
4. `pnpm test` : `dataset.test.ts` vérifie les slugs, les dates, les villes et le format des photos.

## Renommer ou retirer un événement

Ne jamais supprimer un slug publié sans le déclarer dans `redirects.ts` : un slug renommé pointe vers le nouveau, un slug retiré vaut `null`. `next.config.ts` en fait des redirections permanentes.

## Dates estimées

L'action « Dates à confirmer » ouvre chaque 1er du mois une issue avec les dates estimées des 90 jours suivants. Pour confirmer une date :

1. trouver l'annonce officielle ;
2. remplacer `est(...)` par `on(...)` avec les vraies dates, et corriger la fin si elle a changé ;
3. mettre à jour `lastUpdated` quand le fichier le porte ;
4. citer la source dans le message de commit, et cocher la case dans l'issue.

En local :

```bash
pnpm data:estimated 120              # liste dans le terminal
pnpm data:estimated 90 --markdown    # même format que l'issue
```

Une saison naturelle (floraisons, feuillages, oiseaux migrateurs) reste estimée : je vérifie seulement qu'elle est toujours plausible.

## Prolonger le séjour

Un événement à priorité haute (`eventPriority: "high"`) avec `recommendedStayExtensionDays` au moins égal à 1 fait apparaître « Rester un jour de plus pour… » sur la page d'un voyage, quand il continue après la fin de l'étape dans sa ville.

## Flux d'abonnement

`/api/calendar/<ville>?lang=fr|en|zh` (ou `all` pour toute la Chine) sert les occurrences des douze prochains mois au format iCalendar, avec un cache d'un jour (`src/app/api/calendar/[city]/route.ts`, `src/lib/calendar-feed.ts`). L'UID d'une occurrence dépend du slug et de l'année, pas des dates : confirmer une date estimée met à jour l'événement chez les abonnés. Renommer un slug crée en revanche un nouvel événement dans leur agenda.

Pour vérifier un flux : `curl -s "http://localhost:3000/api/calendar/pekin?lang=fr"`, puis le passer au validateur d'icalendar.org.
