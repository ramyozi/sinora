# Données

Tout le contenu du site est dans le dépôt, sous `src/data/`. Aucune base de données, aucun appel réseau pour l'afficher : les sources externes sont interrogées par des scripts, une fois, et le résultat est committé.

| Page                                      | Contenu                                                                 |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| [Villes et trajets](villes-et-trajets.md) | Villes, climat, liaisons entre villes, périodes de foule                |
| [Lieux](lieux.md)                         | Lieux à faire : saisie à la main, génération, OpenStreetMap, Wikivoyage |
| [Événements](evenements.md)               | Agenda, fêtes déclinées par ville, dates estimées                       |
| [Photos](photos.md)                       | Photos des lieux et des événements, illustrations, crédits              |
| [Savoir-faire](savoir-faire.md)           | Un savoir-faire par ville : geste, saison, lieux, mots, souvenirs       |

## Le principe

1. Les sources publiques (Wikimedia, OpenStreetMap, Open-Meteo) limitent les appels par adresse IP. Les scripts qui les interrogent tournent donc dans une action GitHub ([workflows](../automatisation/workflows.md)).
2. L'action joint ses fichiers à l'exécution, sans toucher au dépôt.
3. Je relis le résultat, je recopie ce que je garde au bon endroit de `src/data/`, et je passe par une PR.
4. Les tests de `src/data/` vérifient la cohérence (slugs, dates, traductions, liens, photos). Ils doivent passer avant l'intégration.

Pour récupérer les fichiers d'une exécution :

```bash
gh run list --workflow "<nom de l'action>" --limit 3
gh run download <id> -D /tmp/resultat
```

## Traductions

Chaque donnée affichée porte ses trois langues : `{ fr: "...", en: "...", zh: "..." }`. Le chinois est en caractères simplifiés. Les tests vérifient qu'aucune langue ne manque.
