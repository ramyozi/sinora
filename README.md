# Sinora

Guide de voyage en Chine, en français, anglais et chinois simplifié : préparer un séjour, le
suivre jour par jour sur place et le garder ensuite. Sans compte ni cookie de suivi : le carnet reste
sur l'appareil du voyageur.

En ligne : [sinora.ramzibenmansour.com](https://sinora.ramzibenmansour.com)

## Ce que fait l'application

- **Destinations** : 52 villes, avec carte, météo, qualité de l'air, quartiers et activités.
- **Événements** : un calendrier de fêtes, festivals et grands rendez-vous, filtrable par ville,
  période et thème. Les dates non encore annoncées sont marquées « estimées ».
- **Itinéraire** : construction d'un parcours entre villes sur la carte, avec durées et budget
  de transport estimés.
- **Carnet** : voyages jour par jour, notes, favoris, export agenda (.ics), sauvegarde et
  restauration.
- **Sur place** : préparation hors ligne d'un voyage, carte en chinois à montrer à un chauffeur,
  version imprimable.
- **Accès depuis la Chine** : photos et cartes servies par le domaine du site, aucune requête
  du navigateur vers un service bloqué.

## Stack

- **Next.js 16** (App Router, Server Components), **React 19**, **TypeScript**
- **Tailwind CSS v4**, thème clair et sombre
- **zustand** (carnet persistant dans le stockage local), **MapLibre GL** (cartes)
- **i18n** par segment `[locale]` et dictionnaires JSON fr · en · zh
- **Tests** : Vitest (unitaires), Playwright (bout en bout, mobile et bureau), axe (accessibilité),
  Lighthouse CI (budgets de performance)
- **Déploiement** : Vercel

## Démarrage

```bash
pnpm install
pnpm dev
```

L'application est servie sur `http://localhost:3000`. La racine `/` redirige vers la langue
détectée (`/fr`, `/en`, `/zh`).

## Scripts

| Commande                    | Rôle                                                      |
| --------------------------- | --------------------------------------------------------- |
| `pnpm dev`                  | Serveur de développement                                  |
| `pnpm build` / `pnpm start` | Build et serveur de production                            |
| `pnpm lint`                 | Analyse statique ESLint                                   |
| `pnpm test`                 | Tests unitaires (Vitest)                                  |
| `pnpm test:e2e`             | Tests de bout en bout (Playwright, serveur de production) |
| `pnpm test:lighthouse`      | Budgets Lighthouse, bureau et mobile                      |
| `pnpm check:typography`     | Refuse les tirets cadratins                               |
| `pnpm check:changelog`      | Vérifie l'entrée de changelog de la version courante      |
| `pnpm data:estimated`       | Liste les dates d'événements estimées qui approchent      |
| `pnpm generate:activities`  | Régénère les activités depuis Wikidata et OpenStreetMap   |

## Structure

```
src/
  app/[locale]/       Pages localisées ; app/media/ relaie les images Wikimedia
  components/         Composants par domaine (destinations, events, trip, ui...)
  data/               Villes, événements, activités et leurs tests de qualité
  features/           Carnet de voyage (store, migrations), mode hors ligne
  services/           Accès aux API externes et pipeline des activités
  i18n/               Configuration et dictionnaires fr · en · zh
  lib/                Utilitaires (relais média, cartes, navigation...)
public/sw.js          Service worker du mode hors ligne
e2e/                  Tests Playwright
docs/                 Documentation (guides, workflows, données, architecture)
```

## Documentation

Tout est dans [docs/](docs/README.md), rangé par thème :

- [Développement local](docs/guides/developpement.md), [tests](docs/guides/tests.md) et [publication](docs/guides/publication.md)
- [Workflows GitHub](docs/automatisation/workflows.md) : à quoi sert chaque action et comment la lancer
- [Données](docs/donnees/README.md) : villes, lieux, événements, photos et leur mise à jour
- [Architecture](docs/architecture/architecture.md), [couche API](docs/architecture/couche-api.md) et [décisions](docs/architecture/adr)
- [Feuille de route](docs/projet/feuille-de-route.md)
- [Contribuer : branches, versions, correctifs urgents](CONTRIBUTING.md) et [changelog](CHANGELOG.md)

## Licence

Code sous licence MIT (voir [LICENSE](LICENSE)). Les photos et textes affichés viennent de Wikipédia et Wikimedia Commons et gardent leurs propres licences ; les données météo et climat viennent d'Open-Meteo (CC BY 4.0).
