# Feuille de route

Sinora est un compagnon de voyage pour la Chine : destinations, activités, événements datés, préparation du départ et carnet de voyage jour par jour. Ce document fixe le chemin jusqu'à la 1.0.0.

## Où on en est (v0.9.1, gel de la 1.0.0)

| Version | Contenu |
| --- | --- |
| 0.1.0 à 0.3.0 | Destinations, activités, événements, planificateur d'itinéraire, carnet de voyage jour par jour, filtres et export .ics |
| 0.4.0 | Catalogue saisonnier, état vide utile, tests de bout en bout en CI |
| 0.5.0 | Finitions visuelles, accessibilité, accueil, pages légales, sauvegarde du carnet |
| 0.6.0 | Recherche par nom de ville dans les trois langues, Xi'an, Chengdu, Tianjin et Chongqing, workflow dev, main, prod |
| 0.7.0 | Deuxième vague du catalogue : huit grandes villes |
| 0.8.0 | Audit : erreurs de production, parcours mobile complet, doublons |
| 0.9.0 | Accès depuis la Chine : photos et cartes servies par le domaine du site |
| 0.9.1 | Correctif urgent : relais des images Wikimedia par le serveur |

Chiffres actuels : 52 destinations, 265 activités, 139 événements, trois langues (fr, en, zh).

## Ce que veut dire 1.0.0

La 1.0.0 est la version qu'on peut recommander à quelqu'un qui part en Chine, sans réserve :

1. **Le site fonctionne depuis la Chine continentale.** Aujourd'hui, les photos viennent de Wikimedia et les cartes d'OpenFreeMap. Wikipedia et Wikimedia sont bloqués en Chine, donc un voyageur sur place voit des pages sans images. C'est le principal défaut à corriger.
2. **Le voyage reste consultable sans réseau.** Sur place, la connexion est souvent mauvaise ou passe par un VPN. Le carnet et le programme doivent marcher hors ligne.
3. **Les données sont complètes et vérifiables.** Chaque grande ville a des événements sur la plupart des mois, chaque fiche a une source, et les dates estimées sont confirmées dès qu'elles sont publiées.
4. **La qualité est tenue par la CI.** Performances, accessibilité et absence d'erreurs sont mesurées à chaque PR, pas seulement lors d'un audit.

Hors périmètre de la 1.0.0 : comptes utilisateurs et synchronisation entre appareils, réservation, contenu généré par les utilisateurs. Le carnet reste local au navigateur, avec la sauvegarde JSON existante.

## Comment on planifie

Chaque version apporte des bugs, qu'on les ait vus venir ou non. Le planning en tient compte :

- **Un quart du temps de chaque version est réservé** aux correctifs. Une version planifiée sur quatre semaines n'en remplit que trois en fonctionnalités.
- **Une semaine de stabilisation suit chaque release.** Pendant cette semaine, les nouveautés restent sur `dev` et l'attention va aux retours de production. Chaque release a son milestone de correctifs (`v0.9.x - Correctifs`, `v1.0.x - Correctifs`).
- **Un bug urgent part en production dans la journée** par la procédure de correctif urgent de [CONTRIBUTING.md](../../CONTRIBUTING.md#correctif-urgent) : branche `hotfix/` depuis `main`, release correctif `X.Y.Z` mise en production automatiquement, puis `dev` rebasée sur `main`.
- **Un bug non urgent** suit le cycle normal et part avec la mineure suivante.
- **Gel avant la 1.0.0** : la dernière semaine avant la release, seuls les correctifs entrent sur `dev`.

## v0.9.0 : Sinora en Chine

Objectif : une page complète, photos et cartes comprises, depuis Pékin, Shanghai ou Canton.

- **Images servies par le domaine du site.** Les vignettes Wikimedia passent par le domaine de Sinora (proxy mis en cache par le CDN), avec l'attribution et la licence de chaque image. Plus aucune image chargée directement depuis Wikimedia par le navigateur.
- **Cartes servies par le domaine du site.** Style, tuiles, polices et icônes des cartes passent aussi par le domaine, avec un repli propre quand la carte ne se charge pas.
- **Aucune ressource externe côté navigateur.** Un test de bout en bout échoue si une page charge quoi que ce soit hors du domaine.
- **Test depuis la Chine.** Affichage et temps de chargement vérifiés depuis des nœuds situés en Chine continentale, résultats consignés dans la PR de release.

## v0.9.x : stabilisation

Semaine qui suit la 0.9.0 : surveillance des erreurs de production et correctifs urgents. Rien de nouveau n'entre en production pendant cette semaine, sauf correctif.

## v1.0.0 : version de présentation

C'est la version qu'on garde pour la montrer. Elle regroupe ce qui était prévu en 0.10.0 et 0.11.0, plus la stabilisation.

**Sur place, sans réseau**

- Application consultable hors ligne (service worker). Fait (#258).
- Bouton « Préparer pour le hors ligne » sur un voyage du carnet : pages des villes, activités et événements du voyage, avec leurs images. Fait (#258).
- Fiches à montrer : nom et adresse en caractères chinois, en plein écran, pour chaque lieu du programme. Fait (#259).
- Programme du voyage imprimable et exportable en PDF. Fait (#260).

**Catalogue complet et fiable**

- Mois vides comblés pour les grandes villes, minimums du test de couverture relevés. Première passe faite (#262), à poursuivre en 1.0.x.
- Dates 2027 estimées confirmées à partir des annonces officielles, script de suivi. Fait (#263) : issue mensuelle « Dates à confirmer ».
- `wikiTitle` vérifié pour chaque événement, exigé par un test. Fait (#264).
- Relecture des activités. Fait (#265) : contrôles automatiques, résumés en phrases entières, doublons écartés.

**Qualité tenue par la CI**

- Budgets Lighthouse bloquants sur les parcours clés. Fait (#266).
- Alertes sur les nouvelles erreurs de production. Fait (#267) : surveillance toutes les six heures.
- Migrations du carnet testées depuis chaque version du stockage local. Fait (#268).
- Dépendances à jour, documentation et pages légales relues. Fait (#269) ; les versions majeures (MapLibre 6, TypeScript 7, Vitest 5, ESLint 10) attendent la 1.1.

**Recette** complète sur `main` pendant la semaine de gel : trois langues, mobile et bureau, hors ligne, accès depuis la Chine.

## v1.0.x : stabilisation

Même règle qu'après la 0.9.0 : surveillance, correctifs urgents, aucune nouveauté en production.

## Calendrier indicatif

| Période | Contenu |
| --- | --- |
| jusqu'au 29 mars 2027 | Développement et release de la 0.9.0 |
| 30 mars au 5 avril | Stabilisation 0.9.x |
| 6 avril au 2 mai | Développement de la 1.0.0 (dont une semaine réservée aux correctifs) |
| 3 au 9 mai | Gel, recette sur `main` |
| 10 mai 2027 | Release 1.0.0 |
| à partir du 10 mai | Stabilisation 1.0.x |

Chaque version suit le workflow décrit dans [CONTRIBUTING.md](../../CONTRIBUTING.md) : une issue par sujet, PR vers `dev`, recette sur `main`, mise en production de la version mineure sur `prod`.
