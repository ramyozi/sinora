# Feuille de route

Sinora est un compagnon de voyage pour la Chine : destinations, activités, événements datés, préparation du départ et carnet de voyage jour par jour. Ce document fixe le chemin jusqu'à la 1.0.0.

## Où on en est (v0.8.0)

| Version | Contenu |
| --- | --- |
| 0.1.0 à 0.3.0 | Destinations, activités, événements, planificateur d'itinéraire, carnet de voyage jour par jour, filtres et export .ics |
| 0.4.0 | Catalogue saisonnier, état vide utile, tests de bout en bout en CI |
| 0.5.0 | Finitions visuelles, accessibilité, accueil, pages légales, sauvegarde du carnet |
| 0.6.0 | Recherche par nom de ville dans les trois langues, Xi'an, Chengdu, Tianjin et Chongqing, workflow dev, main, prod |
| 0.7.0 | Deuxième vague du catalogue : huit grandes villes |
| 0.8.0 | Audit : erreurs de production, parcours mobile complet, doublons |

Chiffres actuels : 52 destinations, 279 activités, 134 événements, trois langues (fr, en, zh).

## Ce que veut dire 1.0.0

La 1.0.0 est la version qu'on peut recommander à quelqu'un qui part en Chine, sans réserve :

1. **Le site fonctionne depuis la Chine continentale.** Aujourd'hui, les photos viennent de Wikimedia et les cartes d'OpenFreeMap. Wikipedia et Wikimedia sont bloqués en Chine, donc un voyageur sur place voit des pages sans images. C'est le principal défaut à corriger.
2. **Le voyage reste consultable sans réseau.** Sur place, la connexion est souvent mauvaise ou passe par un VPN. Le carnet et le programme doivent marcher hors ligne.
3. **Les données sont complètes et vérifiables.** Chaque grande ville a des événements sur la plupart des mois, chaque fiche a une source, et les dates estimées sont confirmées dès qu'elles sont publiées.
4. **La qualité est tenue par la CI.** Performances, accessibilité et absence d'erreurs sont mesurées à chaque PR, pas seulement lors d'un audit.

Hors périmètre de la 1.0.0 : comptes utilisateurs et synchronisation entre appareils, réservation, contenu généré par les utilisateurs. Le carnet reste local au navigateur, avec la sauvegarde JSON existante.

## v0.9.0 : Sinora en Chine

Objectif : une page complète, photos et cartes comprises, depuis Pékin, Shanghai ou Canton.

- **Images hébergées par Sinora.** Copier les vignettes Wikimedia utilisées (événements, destinations, activités) dans un stockage servi par le domaine du site, en gardant l'attribution et la licence de chaque image. Plus aucune image chargée directement depuis Wikimedia par le navigateur.
- **Cartes utilisables en Chine.** Mesurer le chargement des tuiles OpenFreeMap depuis la Chine. Si elles échouent, passer à une source accessible ou afficher une carte statique pré-rendue, avec repli propre quand les tuiles ne chargent pas.
- **Inventaire des appels externes.** Lister tout ce que le navigateur charge hors du domaine (polices, scripts, API) et supprimer ou héberger ce qui est bloqué en Chine.
- **Test depuis la Chine.** Vérifier le temps de chargement et l'affichage depuis des nœuds de test situés en Chine continentale, avant et après, et consigner les résultats dans la PR.

## v0.10.0 : Le voyage dans la poche

Objectif : sur place, sans réseau, retrouver son programme et se faire comprendre.

- **Application installable et hors ligne.** Service worker : le carnet, le programme du voyage et les pages déjà visitées restent consultables sans connexion.
- **Préchargement du voyage.** Un bouton « Préparer pour le hors ligne » enregistre les pages des villes, activités et événements du voyage, avec leurs images.
- **Fiches à montrer.** Pour chaque lieu du programme, une carte plein écran avec le nom et l'adresse en caractères chinois, à présenter à un chauffeur de taxi ou à un passant.
- **Programme imprimable.** Une mise en page d'impression et d'export PDF du voyage jour par jour.

## v0.11.0 : Catalogue complet et fiable

Objectif : plus de trous visibles dans le catalogue, et une donnée qu'on sait tenir à jour.

- **Mois vides.** Combler les mois sans événement des grandes villes (Nankin de mai à octobre, Harbin au printemps, Xiamen de février à juin, Hangzhou en été) et relever les destinations les moins couvertes parmi les 52.
- **Dates 2027 à confirmer.** Un script liste les occurrences marquées estimées dont la date approche, pour les confirmer à partir des annonces officielles. Passage complet sur 2027.
- **Titres Wikipedia explicites.** 52 événements reposent encore sur leur titre anglais pour trouver leur photo. Leur donner un `wikiTitle` vérifié, et ajouter un test qui l'exige.
- **Audit des activités.** Relecture des 279 fiches : horaires, accès, descriptions, liens morts.

## v1.0.0 : Version stable

Objectif : figer, mesurer, documenter, publier.

- **Budgets en CI.** Lighthouse sur les parcours clés (accueil, événements, destination, carnet) avec seuils bloquants en performance et accessibilité.
- **Alertes de production.** Être prévenu d'une erreur d'exécution nouvelle plutôt que de la découvrir lors d'un audit.
- **Carnet à l'épreuve du temps.** Tests de migration de toutes les versions du stockage local vers la version courante, et import des anciennes sauvegardes.
- **Gel et documentation.** Gel des fonctionnalités, mise à jour des dépendances, README et guide de contribution relus, pages légales à jour.
- **Recette et publication.** Recette complète sur `main` dans les trois langues et sur mobile, puis release 1.0.0.

## Calendrier indicatif

| Version | Livraison visée |
| --- | --- |
| 0.9.0 | 29 mars 2027 |
| 0.10.0 | 12 avril 2027 |
| 0.11.0 | 26 avril 2027 |
| 1.0.0 | 10 mai 2027 |

Chaque version suit le workflow décrit dans [CONTRIBUTING.md](../CONTRIBUTING.md) : une issue par sujet, PR vers `dev`, recette sur `main`, mise en production de la version mineure sur `prod`.
