# Documentation

```
docs/
  guides/          faire tourner, tester et publier le projet
  automatisation/  les actions GitHub
  donnees/         d'où vient le contenu et comment le mettre à jour
  architecture/    comment le code est organisé, décisions (ADR)
  recherche/       veille technique et audits
  projet/          feuille de route
```

## Guides

| Page                                           | Contenu                                                                     |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| [Développement local](guides/developpement.md) | Installer, lancer, structure du code, interfaces, langues                   |
| [Tests](guides/tests.md)                       | Tests unitaires, parcours Playwright, Lighthouse, viser la production       |
| [Publication](guides/publication.md)           | Branches, numéros de version, release, mise en production, correctif urgent |

## Automatisation

| Page                                            | Contenu                                                                      |
| ----------------------------------------------- | ---------------------------------------------------------------------------- |
| [Workflows GitHub](automatisation/workflows.md) | Chaque action : quand elle tourne, comment la lancer, quoi faire du résultat |

## Données

| Page                                              | Contenu                                                    |
| ------------------------------------------------- | ---------------------------------------------------------- |
| [Vue d'ensemble](donnees/README.md)               | Le principe : scripts dans les actions, relecture, PR      |
| [Villes et trajets](donnees/villes-et-trajets.md) | Villes, climat, liaisons, périodes de foule                |
| [Lieux](donnees/lieux.md)                         | Les quatre sources des lieux et leur mise à jour           |
| [Événements](donnees/evenements.md)               | Agenda, fêtes par ville, dates estimées, slugs             |
| [Photos](donnees/photos.md)                       | Photos des lieux et des événements, illustrations, crédits |

## Architecture

| Page                                         | Contenu                            |
| -------------------------------------------- | ---------------------------------- |
| [Architecture](architecture/architecture.md) | Vue d'ensemble de l'application    |
| [Couche API](architecture/couche-api.md)     | Accès aux services externes, cache |
| [Décisions (ADR)](architecture/adr)          | Choix techniques et leurs raisons  |

## Recherche

| Page                                                       | Contenu                                       |
| ---------------------------------------------------------- | --------------------------------------------- |
| [Veille technique](recherche/veille-technique.md)          | API et sources de données étudiées            |
| [Fournisseurs de cartes](recherche/fournisseurs-cartes.md) | Cartes utilisables depuis la Chine            |
| [API d'événements](recherche/api-evenements.md)            | Sources d'événements étudiées                 |
| [Audit UX](recherche/audit-ux.md)                          | Audit de l'interface et des appels à l'action |

## Projet

| Page                                           | Contenu                     |
| ---------------------------------------------- | --------------------------- |
| [Feuille de route](projet/feuille-de-route.md) | Versions passées et à venir |

Les règles du dépôt (branches, commits, ancienne interface, carnet, typographie) sont dans [CONTRIBUTING](../CONTRIBUTING.md).
