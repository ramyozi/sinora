# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).
Le projet suit le [versionnage sémantique](https://semver.org/lang/fr/).

## [Unreleased]

## [3.6.3] - 2027-12-23

### Modifié

- Rubriques renommées pour mieux dire ce qu'elles montrent : « À faire » devient « Adresses » (Places, 好去处) et « Savoir-faire » devient « Spécialités » (Specialties, 特色), avec le titre « Une ville, une spécialité ». Les adresses des pages ne changent pas.

## [3.6.2] - 2027-12-22

### Modifié

- Pages ville : la météo et la qualité de l'air se chargent dans le navigateur. La page reste en cache une journée au lieu d'être refaite toutes les 30 minutes.
- Listes des activités et des villes : sans filtre ni affichage retenu, elles sont servies depuis une version fixe en cache ; seules les recherches filtrées sont calculées à la visite.
- Accueil rafraîchi une fois par jour au lieu de chaque heure.

## [3.6.1] - 2027-12-20

### Modifié

- Performances : la fête du moment fait partie de la version en cache de chaque page, choisie par le proxy. Les pages qui ne dépendent pas de la date (lieux, fiches, pages fixes) restent en cache jusqu'au déploiement suivant au lieu d'être refaites chaque jour ; les villes, les événements et les savoir-faire restent rafraîchis chaque jour.
- Les robots ne parcourent plus les listes filtrées (adresses avec paramètres), déjà couvertes par le plan du site.
- Relais des photos Wikimedia : quand Wikimedia limite les requêtes, la redirection vers la source est gardée une heure par le CDN au lieu d'appeler la fonction à chaque affichage.

## [3.6.0] - 2027-12-18

### Ajouté

- Section « Une ville, un savoir-faire » : une carte des spécialités de 23 villes, du thé de Hangzhou à l'écriture dongba de Lijiang en passant par la danse du lion de Foshan et les pastéis de nata de Macao. Recherche, filtres par famille et filtre « De saison », avec ce qui est de saison en tête de liste. Chaque spécialité a sa fiche : le geste, les lieux où le voir, la saison et la prochaine date, une journée type, quelques mots en chinois et quoi rapporter. Les pages ville concernées y renvoient.

## [3.5.2] - 2027-12-15

### Modifié

- Performances : l'image de partage est générée au build au lieu d'être dessinée à chaque demande, les photos de l'agenda sont lues d'un seul bloc gardé en cache un jour, et le classement des lieux n'est calculé qu'une fois.

## [3.5.1] - 2027-12-14

### Ajouté

- Lieux : 55 lieux de loisirs tirés d'OpenStreetMap dans 23 villes (parcs d'attractions et aquatiques, karting, tyroliennes, pistes de ski couvertes), rangés dans « Sensations et loisirs ». Chaque lieu va à la ville la plus proche.

### Modifié

- Performances : les pages de lieux, d'événements et de villes sont gardées en cache et refaites au plus une fois par jour, au lieu d'être recalculées à chaque visite. Le thème, l'interface et l'habillage des fêtes sont lus par le proxy, qui sert la bonne version de la page. Les robots d'indexation ne relancent plus le rendu à chaque passage.

## [3.5.0] - 2027-12-13

### Ajouté

- Lieux : nouvelle catégorie « Sensations et loisirs ». Six grands classiques écrits à la main (luge de la Grande Muraille à Mutianyu, pont de verre du Grand Canyon de Zhangjiajie, passerelles du mont Tianmen, luge du mont Yao à Guilin, escalade à Yangshuo, glissades de glace de Harbin) et une fiche sur les jeux d'enquête (剧本杀) et salles d'évasion à Shanghai, Pékin et Chengdu.
- Lieux : les parcs d'attractions, parcs aquatiques et stations de ski déjà présents rejoignent la catégorie. Les filtres « en famille » et « en solo » s'y appliquent.
- Action « Adresses OpenStreetMap » : mode `loisirs` qui cherche karting, luges d'été, tyroliennes, salles d'évasion, parcs et pistes de ski dans un rayon de 40 km.

### Modifié

- Agenda : quand un événement n'a pas sa propre photo, une photo d'illustration montre ce type de fête à la bonne saison (marathon, lanternes, glace, neige, fleurs, feuilles rouges, bateaux-dragons...), avec une mention qui le précise. Dix événements gagnent une photo prise sur place, comme la neige sur le Huangshan.

## [3.4.0] - 2027-12-11

### Ajouté

- Agenda : cinq événements ont maintenant leur propre photo au lieu de celle de leur ville (marché de nuit des qilou de Wuzhou, lanternes sur les remparts de Xiangyang, oiseaux du lac de sable de Yinchuan, floraison du parc Zhongshan de Qingdao, fête des torches de Dali). 51 événements sur 95 en ont une.

### Modifié

- Recherche de photos : Openverse s'ajoute à Wikimedia Commons, avec un accès enregistré et un cache de 30 jours. La recherche des photos d'événements se lance seule chaque matin.
- Vérification des types avec TypeScript 7 (`pnpm typecheck`), dix fois plus rapide. TypeScript 6 reste installé pour ESLint.

## [3.3.1] - 2027-12-08

### Modifié

- Lieux : les barbecues ont maintenant huit illustrations à eux (brochettes ouïghoures de Pékin, chuanr du Nord-Est, aire de shaokao de Haikou...), au lieu de quatre. Deux barbecues voisins n'ont plus la même photo.

## [3.3.0] - 2027-12-07

### Ajouté

- Voyage : « Partager ce voyage » produit un lien qui contient les étapes, les dates et le programme, sans passer par un serveur. Il s'ouvre en lecture seule et s'ajoute au carnet d'un clic. Notes, dépenses et budget ne sont pas partagés.
- Agenda : abonnement à l'agenda d'une ville, ou de toute la Chine, dans Apple Calendrier, Outlook ou Google Agenda. Les événements des douze prochains mois s'y mettent à jour chaque jour.
- Mesure d'audience sans cookie ni donnée personnelle (Vercel Web Analytics), qui respecte Do Not Track. La page de confidentialité détaille ce qui est compté.
- Documentation du projet rangée par thème dans `docs/`.

## [3.2.0] - 2027-12-03

### Ajouté

- Agenda : quand aucun événement ne correspond, des pistes chiffrées proposent d'élargir (toutes les villes, tous les types, toutes les dates...) et retirent le filtre d'un clic. Avec un ou deux résultats, les mêmes pistes s'affichent sous la liste.
- Accueil : carte « Reprendre votre voyage » pour le voyage à venir ou en cours, avec le départ ou le jour du voyage.
- Agenda et lieux : position dans la liste (« 25 à 48 sur n ») au-dessus des flèches de pagination.
- Photos propres et créditées pour 27 événements de plus, soit 46 sur les 95 qui reprenaient la photo de leur ville.

## [3.1.0] - 2027-11-30

### Ajouté

- Voyage : trajet entre deux étapes (mode, durée, prix indicatif, correspondances), et les 29 villes qui n'avaient aucune liaison en ont maintenant au moins deux.
- Voyage : alerte quand les dates croisent une période de forte affluence (Nouvel An lunaire, Chunyun, 1er mai, ponts officiels, Golden Week, été), avec un conseil de réservation.
- Voyage : quand un grand événement continue après une étape, un bouton allonge l'étape d'un jour et décale la suite du programme.
- Fiches lieu, événement et ville : bouton « Montrer en chinois » avec le nom et l'adresse en caractères. La fiche d'un lieu propose quatre phrases utiles selon son type, avec écoute quand l'appareil le permet.
- Photos propres et créditées pour 19 événements qui reprenaient celle de leur ville.
- Illustrations : plus de variété pour les boutiques, et des photos de grillades pour les lieux de barbecue.

### Modifié

- Calendrier des congés chinois 2026 et 2027 aligné sur les avis officiels. Trois dates d'événements confirmées (marathon de Xiamen, lanternes de Yuyuan, Losar).

### Corrigé

- Planificateur : sur petit écran, les repères de la carte ne passent plus au-dessus du panneau de sauvegarde, et le nom proposé pour un voyage reprend les noms des villes.

## [3.0.0] - 2027-11-23

### Modifié

- La nouvelle interface est désormais celle de tous les visiteurs, sans mention « bêta ». L'ancienne reste accessible depuis les réglages, avec un bandeau qui ramène à la nouvelle. Elle est conservée pour mémoire et n'est plus mise à jour.

### Corrigé

- L'impression d'un voyage ne reprend plus l'en-tête et la barre d'onglets.

## [2.8.0] - 2027-11-17

### Ajouté

- Cartes : fond sombre en thème sombre, qui suit le changement de thème sans recharger la page.

### Modifié

- Bêta 2.0 : la page des villes s'ouvre sur la carte tant qu'aucun autre affichage n'a été choisi. Les points de la carte reprennent les couleurs des régions, et les puces de région en double disparaissent.

## [2.7.1] - 2027-11-13

### Corrigé

- Bêta 2.0 : sur les petits téléphones (320 px), le bouton Filtres de l'agenda ne sort plus de l'écran.
- Calendrier de l'agenda : jour courant lisible en thème sombre, et événements déjà commencés marqués « en cours » dans la liste du mois.

## [2.7.0] - 2027-11-09

### Ajouté

- Bêta 2.0 : chaque liste s'affiche de quatre façons, et le choix est retenu d'une visite à l'autre. Villes : liste, grille de photos, liste compacte, carte. Agenda : liste, grille, compacte, calendrier mensuel. À faire : liste, grille, compacte, carte des lieux de la recherche.

### Corrigé

- Tout ce qui se clique montre de nouveau la main au survol (boutons, puces de filtre, onglets, sélecteurs), avec un retour visuel sur les puces, boutons et cartes.

## [2.6.0] - 2027-11-03

### Ajouté

- Agenda : 94 événements de plus, et chaque ville en a désormais au moins quatre à elle. Parmi eux : foire du troisième mois, Raosanling et fête des torches à Dali, festival du film de Pingyao, concours de feux d'artifice et fête d'A-Ma à Macao, hommage à l'Empereur jaune à Xinzheng, fête de Sanduo à Lijiang, marathons de Wuhan, Qingdao et Lijiang, mouettes du lac Dian, grues du lac Poyang, vendanges du Ningxia. Les dates non encore annoncées sont signalées comme estimées.

## [2.5.0] - 2027-10-26

### Ajouté

- Agenda : 38 événements de plus, pour les vingt villes qui n'en avaient aucun à elles. Lhassa (Losar, fête des lampes à beurre, Saga Dawa, Shoton), Shangri-La (danses de Songzanlin, courses de chevaux), salon aéronautique de Zhuhai, traversée du pont Tongji à Foshan, Sanyuesan à Nanning et Yangshuo, saisons de feuillage à Jiuzhaigou, Zhangjiajie et Saihanba, marathons. Les dates non encore annoncées sont signalées comme estimées.
- Bêta 2.0 : la page d'une ville montre les prochains rendez-vous des villes à moins de 300 km, avec la distance, et mène à l'agenda filtré autour de la ville.

## [2.4.0] - 2027-10-22

### Ajouté

- Activités : chaque lieu a désormais une image. Ceux qui n'ont pas de photo d'eux-mêmes (surtout restaurants, cafés et bars) reçoivent une photo d'illustration libre choisie selon leur cuisine ou leur type de lieu, toujours signalée comme telle, avec son auteur et sa licence sur la page du lieu.
- Activités : 8 lieux de plus ont une vraie photo, trouvée par OpenStreetMap, Wikidata ou Wikipédia.

### Modifié

- Les lieux avec une vraie photo passent en tête des listes d'activités.

### Corrigé

- Les cartes, logos et emblèmes ne servent plus de photo de couverture.

## [2.3.1] - 2027-10-14

### Corrigé

- Le menu « Voir sur une carte » s'ouvre au-dessus du reste de la page au lieu de passer dessous, suit le bouton au défilement et s'ouvre vers le haut quand la place manque.
- Bêta 2.0 : les pages d'un événement, d'un lieu et d'une ville montrent la photo entière, sur un fond flouté d'elle-même, au lieu d'un bandeau recadré.
- Une adresse inconnue affiche la page 404 du site, dans la langue de l'adresse, avec l'en-tête et le pied de page.
- Bêta 2.0 : « À découvrir aussi » sur la page d'un lieu reprend les lignes et vignettes de la bêta, et une photo qui ne se charge pas laisse voir la vignette dessinée.
- Bêta 2.0 : plus de débordement horizontal sur la page des phrases sur mobile, barres des mois plus lisibles sur grand écran.

## [2.3.0] - 2027-10-05

### Modifié

- Interface actuelle : l'invitation à la bêta devient un bandeau permanent sous l'en-tête, dont le texte défile de droite à gauche pour annoncer la version améliorée. Un clic n'importe où sur le bandeau ouvre la bêta sur la même page. Le défilement s'arrête au survol et le texte reste fixe quand les animations sont réduites. Le bandeau ne se referme plus.

## [2.2.0] - 2027-09-30

### Ajouté

- Retour visuel pendant les chargements, dans les deux interfaces : une barre fine apparaît en haut de l'écran dès le clic sur un lien, un filtre ou un choix de ville, le lien cliqué s'atténue et le contenu s'estompe jusqu'à l'arrivée de la nouvelle page.
- Bêta 2.0 : les lieux sans photo ont une vignette dessinée (couleur de leur famille, premier caractère de leur nom chinois, icône de la catégorie) au lieu d'un carré vide, et leur page affiche le nom chinois en filigrane.
- Activités : 164 lieux qui n'avaient pas d'image ont maintenant une photo Wikimedia Commons, retenue seulement quand le nom du fichier reprend celui du lieu, avec un lien vers sa page pour l'attribution.

### Modifié

- Bêta 2.0, grand écran : le bouton menu devient « Réglages » et n'ouvre plus que la langue, le thème, le thème de saison, le retour à l'interface actuelle et le signalement, les rubriques étant déjà dans l'en-tête.

### Corrigé

- Bêta 2.0, mobile : le bas du pied de page ne passe plus sous les onglets.

## [2.1.0] - 2027-09-25

### Ajouté

- Bêta 2.0, carnet : bandeau marine avec la création d'un voyage en tête.
- Bêta 2.0, planificateur : bandeau marine et choix entre itinéraire multi-villes et ville de base en un geste.
- Bêta 2.0, page d'un voyage : frise des étapes avec la couleur de la région de chaque ville, ses dates et le nombre de jours passés.
- Tests de bout en bout : création d'un voyage depuis le planificateur de la bêta, contrôle d'accessibilité du carnet et du planificateur en clair et en sombre.

## [2.0.0] - 2027-09-18

### Ajouté

- Interface 2.0 en bêta : chacun choisit de l'essayer depuis un bandeau sous l'en-tête, le pied de page ou un lien `?ui=beta`, et revient à l'interface actuelle d'un clic depuis le menu. Le choix est mémorisé. La bêta a son propre habillage, en clair comme en sombre : en-tête, onglets en bas de l'écran sur mobile, menu complet.
- Bêta 2.0, accueil : grande photo, recherche, villes du moment en panneaux avec leurs caractères et la couleur de leur région, événements du mois datés en gros, envies par thème et accès à la préparation.
- Bêta 2.0, villes : les 52 villes rangées par région comme des lignes de métro, avec recherche (aussi depuis l'accueil), filtre par région et bascule vers la carte.
- Bêta 2.0, page ville : grande photo avec le nom en caractères et la couleur de la région, séjour conseillé, température du moment et aéroport en un coup d'œil, incontournables avec leur distance au centre, prochains événements, puis la météo, l'air, le climat et la carte.
- Bêta 2.0, agenda : barres du nombre d'événements sur six mois (un clic choisit le mois), recherche, filtres en feuille sur mobile et en colonne sur grand écran, liste datée mois par mois.
- Bêta 2.0, page événement : photo, dates, affluence et durée en tête, description, temps forts, conseils, infos pratiques avec ouverture dans une appli de cartes, toutes les dates à venir et événements proches.
- Bêta 2.0, à faire : liste des lieux d'une ville ou de toute la Chine avec recherche, choix de la ville, envies et ordre en un clic, nom chinois et quartier sur chaque ligne. La page d'un lieu s'ouvre sur sa photo, son nom en caractères, sa durée, son budget et son affluence.
- Bêta 2.0, préparer : le tableau de préparation et ses huit rubriques (visa, applis, phrases, sécurité, restaurants, budget, valise, calendrier) passent sous un bandeau marine, avec retour au tableau depuis chaque rubrique.
- Bêta 2.0, thèmes de saison : pendant le Nouvel An, la fête des lanternes, Qingming, les bateaux-dragons, Qixi, la Mi-automne, la Semaine d'or et le solstice d'hiver, les bandeaux prennent les couleurs de la fête et l'accueil affiche sa carte (date, conseil, événements de la période). Le thème se coupe depuis le menu.
- Tests de bout en bout de la bêta : bascule aller et retour, enchaînement accueil, ville, événement et activité, absence de défilement horizontal, contrôle d'accessibilité en clair et en sombre sur mobile et bureau.

## [1.9.0] - 2027-09-01

### Ajouté

- Activités : 777 adresses de quartier tirées d'OpenStreetMap dans 48 villes : petits restaurants, cantines de nouilles et de raviolis, fondues, grillades, maisons de thé, cafés, bars et marchés que les guides ignorent, comme Punk Rock Noodles à Gulou ou les crêpes Zizhang à Xi'an. Les chaînes sont écartées, les fiches les mieux renseignées (cuisine, horaires, adresse) passent en premier, la cuisine locale avant la pizza. Chaque fiche donne horaires, adresse et site quand ils sont connus, avec le crédit « © les contributeurs d'OpenStreetMap » (ODbL).

### Modifié

- Cartes d'activités : un bol remplace les étincelles comme icône des restaurants sans photo.

## [1.8.0] - 2027-08-25

### Ajouté

- Activités : Chongqing, Macao, Zhangjiajie, Fenghuang et Lhassa reçoivent enfin des lieux Wikivoyage (127 ajoutés, 65 enrichis). Chongqing en gagne 86, dont la station Liziba traversée par le métro, Jiefangbei et le musée des Tigres volants. Wikivoyage pointait vers la municipalité, la préfecture ou le parc national au lieu de la ville, et découpe Macao en articles séparés.
- Activités : dans les villes encore peu fournies (Dalian, Nanning, Taiyuan, Fenghuang...), les sites que Wikivoyage ne décrit que par leur nom et leur position sont ajoutés quand ils ont un nom chinois.

### Modifié

- Activités : les 1 800 lieux dont le résumé se limitait à « Musée à Pékin. » indiquent désormais leur position, par exemple « Musée à 20 km au sud du centre de Pékin. » ou « Bar du quartier Gulou, à 4 km au nord du centre de Pékin. », en français comme en chinois. Les résumés chinois tirés de Wikipédia sont gardés.
- Page activité : quand la description n'existe qu'en anglais, elle est signalée comme telle (« Description en anglais, tirée de Wikipédia ») au lieu d'apparaître sans mention sur la page française ou chinoise.

### Corrigé

- Événements : 7 photos remplacées par des images de la bonne saison et du bon lieu (cerisiers en fleurs de Yuyuantan et de Qinglong, ginkgos dorés du temple Guanyin, coucher de soleil sur le lac de l'Ouest, lac Jinji de nuit, prairies de la montagne des Fées). 12 événements dont la photo Wikipédia montrait une carte satellite, une mauvaise saison ou un simple portail (marathon et débâcle de Harbin, Collines parfumées, ginkgos de Chengdu...) affichent désormais une photo de leur ville.

## [1.7.1] - 2027-08-21

### Corrigé

- Événements : la page de liste pèse 44 % de moins (90 Ko compressés au lieu de 160). Elle n'envoie plus au navigateur que ce dont les filtres et les cartes ont besoin : plus de descriptions longues ni d'occurrences passées, résumé dans la langue affichée seulement, villes réduites à leur nom et leurs coordonnées.
- Une adresse inconnue (événement, ville, activité) répond enfin 404 au lieu de 200, et les anciennes adresses d'activités sont redirigées par le serveur (308) au lieu de l'être dans le navigateur. L'écran de chargement global, qui forçait le code 200, est remplacé par un écran propre aux pages de liste.
- Activités : 14 lieux apparaissaient deux fois sous deux noms (Shanghai Disney Resort et Shanghai Disneyland, Seven Star Park et Qixing à Guilin, mosquée du Phénix à Hangzhou, Black Dragon Pool à Kunming, résidence de Song Qingling à Hankou...). Ils sont fusionnés et les anciennes adresses redirigent vers la fiche gardée.

## [1.7.0] - 2027-08-19

### Ajouté

- Activités : 1 099 nouveaux lieux tirés de Wikivoyage, le guide de voyage libre, dans 45 villes : restaurants, bars, cafés, musées, temples, parcs et sites que les sources précédentes ne connaissaient pas, comme la tour de la Cloche de Xi'an, la tour de la Perle de l'Orient à Shanghai ou le temple Wuhou de Chengdu. Hong Kong en gagne 125, Pékin 160.
- Activités : 543 lieux déjà présents reçoivent le mot du guide de terrain, avec horaires, prix, accès, adresse et site web quand Wikivoyage les donne.
- Page activité : le texte de Wikivoyage est affiché tel quel, en anglais, avec sa source et sa licence (CC BY-SA 4.0). Les enseignes internationales (Pizza Hut, Starbucks...) sont écartées.

## [1.6.0] - 2027-08-14

### Modifié

- Mobile : les phrases essentielles tiennent sur une ligne chacune (caractères, pinyin et traduction à gauche, boutons Écouter et Montrer à droite), et les ressources pour apprendre défilent en carrousel. La page passe de 14 à 8 écrans de haut.
- Mobile : sur téléphone, les activités, événements et photos d'une page ville, ainsi que les prochains événements, les destinations et les étapes de l'accueil, défilent en carrousel horizontal au lieu de s'empiler. Les chiffres clés d'une ville passent sur deux colonnes. La page de Chongqing passe de 14 à 7 écrans de haut, l'accueil de 10 à 7.
- Mobile : les cartes d'événements et d'activités deviennent horizontales et compactes sur téléphone (vignette à gauche, titre, dates et ville). Une page d'événements passe de 16 à 7 écrans de haut, une page d'activités de 14 à 6. Rien ne change à partir de la tablette.

### Corrigé

- Événements : une vingtaine de photos remplacées par des vues qui montrent l'événement et donnent envie : le Nid d'oiseau illuminé pour le marathon de Pékin, la porte Yongning en lumières pour l'été sur la muraille de Xi'an, la mer de nuages du Huangshan, de vrais lotus pour les lacs de l'Ouest et Xuanwu, les pommiers en fleurs de Wudadao, la salle de concert de Tianjin. Les feuilles rouges de Wushan montrent désormais les gorges plutôt que les maisons de la rive (aucune photo libre des feuilles rouges n'existe encore). Le festival du film de Hong Kong n'est plus illustré par une photo de groupe, et Beijing Design Week, la fête de la photo de Pingyao et la semaine du piano de Gulangyu ont enfin une image.
- Activités : 26 lieux de Kinmen, île administrée par Taïwan à quelques kilomètres de Xiamen (parc national, musées militaires, une école primaire), n'apparaissent plus parmi les activités de Xiamen : ils ne se visitent pas lors d'un voyage en Chine continentale.
- Mobile : les pages ville ne défilent plus en largeur. Le graphique climat tient dans l'écran d'un téléphone, le tableau lu par les lecteurs d'écran ne déborde plus et le bouton « Ajouter à mon itinéraire » se raccourcit sur les petits écrans. Un test vérifie désormais l'absence de défilement horizontal à 320 px.

## [1.5.0] - 2027-08-08

### Ajouté

- Activités : plus de 2 100 activités dans les 52 villes, contre 265 dans 4 villes. Le pipeline OpenStreetMap, Wikidata, Wikipedia tourne pour toutes les villes, avec Wikidata comme seconde source (sites protégés, musées, temples), car OpenStreetMap relie rarement ses lieux chinois à Wikidata : Chongqing passe de 0 à 49 activités, Tianjin de 0 à 91.
- Activités : la liste est filtrée et paginée par le serveur, tous les filtres et la recherche sont dans l'adresse. La page passe d'environ 1,2 Mo à 70 ko compressés, et un lien partagé garde ses filtres.
- Événements : les grandes fêtes du calendrier chinois (Nouvel An, Lanternes, Qingming, Bateaux-dragons, Qixi, Mi-automne, Double Neuf) sont déclinées dans chacune des 52 villes, avec leurs dates de 2026 à 2028 et une photo de la fête. Elles apparaissent sur la page ville, avec le filtre ville et dans le carnet, mais pas dans la vue nationale. Les 20 villes qui n'avaient aucun événement en comptent désormais au moins cinq.
- Événements : quand des filtres ne laissent qu'un ou deux résultats (une ville sur un mois précis, par exemple), la liste propose sous les cartes d'élargir la période, le rayon ou la ville, avec le nombre d'événements de chaque piste. Jusqu'ici, ces pistes n'apparaissaient que pour une liste vide.

### Corrigé

- Activités : chaque lieu appartient à la ville la plus proche (Macao et Zhuhai partageaient les mêmes 120 lieux, Foshan reprenait Guangzhou), les types de lieux ne restent plus en anglais (« city gate », « place of worship »), aucun résumé français n'est en anglais ou en chinois, et les lieux reliés par erreur à la fiche d'une personne (photo portrait) sont écartés.
- Activités : l'ancienne adresse d'un lieu revenu avec un autre identifiant redirige vers sa fiche actuelle.
- Villes : Chongqing et Tianjin étaient placées à 41 et 26 km de leur centre-ville (le barycentre de la municipalité). Elles sont recentrées sur Yuzhong et Heping, ce qui corrige la carte, les distances entre villes et la recherche de lieux autour de la ville.
- Événements : filtré sur une ville, le compteur en tête de page compte les événements de cette ville et non plus ceux de toute la Chine.

## [1.4.0] - 2027-08-02

### Corrigé

- Activités : huit activités éditoriales montrent enfin l'activité elle-même (la maison de thé du parc du Peuple, un hotpot de Chengdu, le changement de visage, les vélos sur la muraille de Xi'an...). Les deux fiches pandas de Chengdu n'affichent plus la même photo du portail d'entrée.
- Événements : 62 événements montrent désormais une photo de l'événement lui-même (sculptures de glace à Harbin, lanternes, bateaux-dragons, fleurs, foule du Hong Kong Sevens) au lieu d'une vue générale de la ville ou d'un monument. Chaque photo choisie est vérifiée sur Wikimedia Commons par le contrôle des données.
- Événements : filtrée sur une ville, la page n'affiche plus le bandeau national « En ce moment en Chine » sous le titre « Événements à Chengdu ».

### Ajouté

- Événements et Activités : pagination par 24, avec le numéro de page dans l'adresse (retour arrière et liens partagés), au lieu d'un bouton « Afficher plus » qui allongeait la page sans fin. Changer un filtre ramène à la première page.
- Licence : le code est publié sous licence MIT.
- Pages ville : les six meilleures activités et les six prochains événements de la ville s'affichent directement sur sa page, avec un lien vers la liste complète. Jusqu'ici, seuls deux boutons en bas de page y menaient.

## [1.3.0] - 2027-07-26

Partager et choisir ses dates : chaque lien partagé montre la photo de sa page, et chaque ville affiche son climat mois par mois.

### Ajouté

- Climat : chaque page ville montre le climat mois par mois (maximales, minimales, pluie, jours de pluie), avec la saison conseillée et le mois en cours. La page d'un voyage annonce le climat attendu pour ses dates, ville par ville, avec un conseil (matins froids, chaleur, pluie fréquente). Moyennes 2016-2025 de l'archive Open-Meteo.
- Partage : un lien vers un événement, une ville ou une activité montre sa photo dans l'aperçu (WhatsApp, LinkedIn, iMessage…), au lieu de l'image générique du site.

## [1.2.1] - 2027-07-16

Correctif urgent, envoyé en production : aperçus de partage, photos et météo qui disparaissaient sous la charge des API publiques.

### Corrigé

- Partage : l'image d'aperçu (Open Graph) plantait sur tout le site, les liens partagés s'affichaient sans image. Les pages Destination n'en avaient aucune, et toutes les pages reprenaient le titre et la description de l'accueil : un lien vers un événement montre désormais son nom.
- Photos : les images Wikipédia sont demandées par lots de 50 au lieu d'un appel par image. Sur la page Événements, environ 150 appels simultanés faisaient répondre Wikipédia « trop de requêtes » et des cartes restaient sans photo.
- Planificateur : la page attendait la météo et la qualité de l'air des 52 villes avant de s'afficher (104 appels, souvent refusés par Open-Meteo). Elle s'affiche désormais tout de suite et charge la météo des seules villes choisies, gardée 30 minutes en cache.
- Photos d'événements : 53 titres Wikipédia menaient à une page inexistante ou d'homonymie, et la carte montrait la photo de la ville. Ils pointent vers le lieu ou la tradition (jardin Yu, monastère Shaolin, source Baotu, thé Longjing…). Une vérification automatique des titres tourne sur chaque modification des données et chaque semaine.

## [1.2.0] - 2027-07-12

Préparer utile et pages plus vivantes : quatre outils interactifs (visa, budget, phrases, checklists), un hub de préparation qui suit votre voyage, et une refonte de l'accueil et de la page À propos.

### Ajouté

- Visa : vérificateur « Ai-je besoin d'un visa ? ». Selon la nationalité, la durée, le motif et l'itinéraire, il répond : sans visa pendant 30 jours, transit 240 h, ou visa nécessaire avec son type.
- Phrases : recherche (pinyin sans tons, traduction, caractères), filtre par thème, écoute avec la voix chinoise de l'appareil, et mode « montrer » en plein écran. 17 nouvelles phrases, dont une catégorie Achats et paiement (Alipay, carte, marchandage), les allergies et le passeport perdu.
- Bagages et avant le départ : les listes se cochent, avec une barre de progression et un bouton pour tout décocher. Les cases restent sur l'appareil. Avec un voyage dans le carnet, la saison des bagages suit le voyage, et chaque étape J-30 à J-1 reçoit sa vraie date, l'étape en cours étant mise en avant.
- Budget : calculateur de budget sur place selon la ville, le style, la durée, le nombre de voyageurs et les trajets en train. Il donne une fourchette par personne, le détail par poste en euros et en yuans, et le taux de change daté. Il peut se préremplir avec le voyage du carnet.

### Modifié

- À propos : chiffres du catalogue, outils présentés en cartes, engagements mis en avant (sans compte, données sur l'appareil, hors ligne, code public) et sources présentées en cartes avec leur licence.
- Accueil : hero avec mosaïque de photos des villes et raccourci pour reprendre le voyage du carnet, section « Bientôt en Chine » avec les trois prochains temps forts en photo, étapes Avant / Pendant / Après reliées directement aux outils (la grille de fonctionnalités en double disparaît), thèmes d'activités en cartes photo limités aux thèmes d'au moins dix activités.
- Cartes de destination : voile sombre sous le nom de la ville au lieu d'un dégradé clair qui délavait les photos.
- Préparer : le hub ouvre sur un tableau de bord (compte à rebours du prochain voyage, étape du calendrier à faire ou à rattraper, avancement de la valise et du calendrier) et met en avant les trois outils interactifs. Les émojis laissent place à des icônes, les badges « Disponible » et le bloc en double avec les modules disparaissent.

### Corrigé

- Météo et qualité de l'air : la mention Open-Meteo renvoie vers open-meteo.com, comme le demande la licence CC BY 4.0 des données.
- Contraste : le texte doré (qualité de l'air « mauvaise », badges de réservation, conseil devises) passe à un or plus foncé en thème clair pour être lisible.
- Visa : règles mises à jour. L'exemption de 30 jours couvre 49 pays jusqu'au 31 décembre 2028 (la page annonçait « 38+ pays »), le transit 240 h 57 pays (au lieu de 54) et Hainan 61 (au lieu de 59). Ajout du visa Q (visite familiale).

## [1.1.1] - 2027-06-08

### Ajouté

- Événements pour des mois encore vides : défilé de nuit du Nouvel An chinois (Hong Kong, février), lanternes de la Mi-Automne du parc culturel (Canton, septembre), pruniers de Xiangxuehai et salon floral du mont Shangfang (Suzhou, février et avril). Suzhou passe à 11 mois couverts, Canton et Hong Kong à 10.
- Fêtes agricoles des rizières de Longji (Guilin, mai et juin).

## [1.1.0] - 2027-06-01

Mises à jour de fond, sans changement visible pour la plupart des visiteurs. Seule perte : les rares appareils sans WebGL2 n'affichent plus les cartes, que MapLibre 6 ne sait plus dessiner sans lui ; un message l'explique et le reste de la page fonctionne. Embarque aussi les événements de la 1.0.1.

### Modifié

- Cartes : passage à MapLibre GL 6. Le worker de carte est servi par le domaine du site (copié au build, mis en cache par le service worker). Sur un appareil sans WebGL2, désormais exigé par MapLibre, la carte ne peut plus s'afficher : la page montre le message « carte indisponible » au lieu de planter.
- Outillage : Vitest 5. La CI tourne désormais sous Node 24, la version utilisée par Vercel en production (`engines` fixé à 24.x).
- Outillage : ESLint 10. Les plugins React, accessibilité et imports ne déclarent pas encore ESLint 10 : un test vérifie que leurs règles se déclenchent toujours. Plus aucune vulnérabilité connue, outils de développement compris.

## [1.0.1] - 2027-05-17

### Ajouté

- Événements pour des mois encore vides : saison des érables du mont Qixia et lotus du lac Xuanwu (Nankin), cloches du Nouvel An au temple Hanshan (Suzhou), concert en plein air à la Grande Pagode de l'oie sauvage et soirées d'été au parc Xingqing (Xi'an). Nankin passe de 6 à 11 mois couverts en 2027.
- Lotus du lac de l'Ouest (Hangzhou, juin à septembre) et bougainvilliers, fleur de Xiamen (printemps et automne). Hangzhou passe à 9 mois couverts, Xiamen à 8.

## [1.0.0] - 2027-05-10

Version de présentation. Sinora devient un compagnon de voyage utilisable sur place : le voyage se consulte sans réseau, chaque lieu du programme a sa carte en chinois à montrer, et le programme s'imprime. Le catalogue est vérifié par des tests, la production surveillée toutes les six heures, et les performances tenues par la CI.

### Ajouté

- Événements pour des mois jusque-là vides : joutes de bateaux-dragons de Xixi (Hangzhou, juin), course des deux rives à Jimei (Xiamen, juin), semaine de la débâcle du Songhua (Harbin, avril) et floraison des lilas (Harbin, mai et juin), concerts en forêt de Nankin (septembre).
- Programme imprimable : bouton « Imprimer » sur la page d'un voyage. L'impression (ou l'export PDF du navigateur) donne une version épurée, jour par jour, avec les horaires, les notes et le nom chinois de chaque lieu.
- Programme du voyage : pour chaque activité ou événement, une fiche plein écran à montrer sur place, avec « 请带我去这里 » (« Merci de m'emmener ici »), le nom du lieu en grands caractères chinois, son district et sa ville, et un lien vers Amap. Disponible hors ligne.
- Hors ligne : Sinora s'installe comme une application et reste consultable sans réseau. Les pages visitées sont gardées sur l'appareil, et le bouton « Préparer pour le hors ligne » d'un voyage enregistre d'un coup le voyage, ses villes, ses événements et ses activités, avec leurs photos. Un bandeau signale l'absence de réseau, et une page dédiée remplace les pages non enregistrées.

### Modifié

- Recette : les tests de bout en bout visent aussi un déploiement protégé (`E2E_STORAGE_STATE`, barre d'outils Vercel retirée). Recette de la 1.0.0 faite sur le déploiement de `main` : 174 tests passés, mobile et bureau.
- Dépendances : Next.js 16.5, React 19.3 et mises à jour mineures ; plus aucune vulnérabilité connue dans les dépendances de production. README, feuille de route et page de confidentialité à jour (médias servis par le domaine du site, copies hors ligne).
- Activités : les résumés coupés en plein milieu (226 fiches) reprennent désormais des phrases entières, et le pipeline les construit ainsi. Les 12 fiches internes à la Cité interdite et deux doublons sont écartés ; leurs anciennes adresses redirigent vers la fiche qui les couvre. Nouveaux tests sur le catalogue : trois langues, titres chinois, distance à la ville, doublons.
- Dates d'événements : `pnpm data:estimated` liste les dates encore estimées qui approchent, et un workflow mensuel tient à jour une issue avec celles des 90 jours suivants. Dates 2027 confirmées : Art Basel Hong Kong (25 au 27 mars), marathon de Hong Kong (17 janvier), foire de Canton de printemps (15 avril au 5 mai) ; Hong Kong Sevens corrigé (9 au 11 avril, au lieu du 16 au 18).
- Performances sur mobile : la bibliothèque de cartes (environ 1 Mo) ne se charge plus qu'à l'approche de la carte, les grandes images choisissent leur taille selon l'écran (une page ville passe de 2,1 Mo à 0,5 Mo), la liste des événements s'affiche par lots de 24, et le pied de page ne saute plus pendant le chargement. Score Lighthouse mobile : de 64 à 92 sur une page ville, de 63 à 92 sur les événements.
- Budgets Lighthouse en CI : une PR échoue sous 90 en performance sur bureau, 80 sur mobile, 100 en accessibilité et 95 en bonnes pratiques et référencement, sur l'accueil, les événements, une page ville et le carnet.
- Surveillance de la production : toutes les six heures, les tests de fumée tournent contre le site en ligne et une issue est ouverte en cas d'échec. Les tests de bout en bout acceptent `E2E_BASE_URL` pour viser un site déjà déployé.
- Événements : chaque fiche porte désormais un titre Wikipedia explicite pour sa photo (52 fiches complétées), et un test l'exige.
- Carnet : un instantané réel par version du stockage local sert de base à des tests de migration complets (migration, import de sauvegarde, rechargement depuis le navigateur). Une nouvelle version du schéma sans instantané fait échouer les tests.

## [0.9.1] - 2027-03-22

Correctif urgent : photos manquantes en production depuis la 0.9.0.

### Corrigé

- Images : Wikimedia limitait (429) les requêtes relayées par Vercel et des photos manquaient en production. Les fichiers passent maintenant par une route du site qui s'identifie auprès de Wikimedia et dont la réponse est gardée un an par le CDN ; si Wikimedia refuse malgré tout, le navigateur est renvoyé vers l'image d'origine.

## [0.9.0] - 2027-03-22

Sinora en Chine : photos et cartes sont servies par le domaine du site, plus aucune ressource tierce n'est chargée par le navigateur. Le workflow prévoit désormais une procédure de correctif urgent.

### Ajouté

- Accès depuis la Chine : les images (Wikimedia, logos d'applications) et les cartes (style, tuiles, polices, icônes) sont servies par le domaine du site et mises en cache par le CDN. Le navigateur ne contacte plus aucun service tiers, ce que vérifie un nouveau test de bout en bout.
- Cartes : message clair à la place d'un cadre vide quand la carte ne peut pas se charger.

### Modifié

- Feuille de route réécrite : état actuel et plan de la 0.9.0 à la 1.0.0, avec un quart du temps réservé aux correctifs et une semaine de stabilisation après chaque release.
- Procédure de correctif urgent : branche `hotfix/` depuis `main`, mise en production automatique d'une release correctif marquée `Production: urgent`, puis `dev` rebasée sur `main`.

## [0.8.0] - 2027-03-15

Version d'audit : plus aucune erreur récurrente en production, un doublon retiré et des photos rétablies. Le parcours complet du site sur mobile, en français, anglais et chinois, ne relève aucun débordement ni erreur.

### Corrigé

- Harbin : la fête de la glace et de la neige existait en double (festival et exposition de l'île du Soleil). Les deux fiches sont fusionnées, avec les dates d'ouverture réelles des sites (fin décembre), et l'ancienne adresse redirige vers la fiche restante.
- Images Wikipedia : un article introuvable n'est plus compté comme une erreur serveur ni redemandé à chaque visite. L'absence d'image est gardée en cache une semaine, alors qu'une panne passagère sera réessayée à la visite suivante. Les erreurs 4xx ne sont plus réessayées.
- Photos de deux événements (Sanyuesan à Guilin, semi-marathon du lac Xianghu) : les articles Wikipedia visés n'existaient pas, d'où une image par défaut et des erreurs dans les journaux du serveur.

## [0.7.0] - 2027-03-08

Huit grandes villes bien mieux couvertes en événements : Canton, Hong Kong, Suzhou, Guilin, Harbin, Hangzhou, Xiamen et Nankin.

### Ajouté

- Événements, deuxième vague : 39 rendez-vous sourcés pour Canton, Harbin, Hangzhou, Hong Kong, Nankin, Suzhou, Guilin et Xiamen (fêtes des lanternes, marchés aux fleurs de Canton, fête des brioches de Cheung Chau, dragon de feu de Tai Hang, sculptures sur neige de l'île du Soleil, festival de la bière de Harbin, nocturnes des jardins de Suzhou, Sanyuesan, festival de musique de Gulangyu, marathons). Les dates 2027 non encore publiées portent le badge « Dates estimées ».

### Corrigé

- CI : l'installation du navigateur des tests de bout en bout ne dépend plus du dépôt apt de Microsoft des runners, qui échouait par intermittence.

## [0.6.0] - 2027-02-20

Une recherche qui comprend les noms de ville dans les trois langues, des événements sur la plupart des mois à Xi'an, Chengdu, Tianjin et Chongqing, et une mise en production séparée de l'intégration.

### Ajouté

- Événements : 25 rendez-vous sourcés pour Xi'an, Chengdu, Tianjin et Chongqing (fêtes des lanternes, floraisons, ginkgos, foire du temple de Wuhou, festival de Dazu, saison des nuits d'été de Chongqing, feuilles rouges de Wushan, festivals de musique et de bière). Chongqing couvre désormais les douze mois de 2027, Chengdu onze, Tianjin dix et Xi'an huit. Les dates 2027 non encore publiées portent le badge « Dates estimées ».

### Modifié

- Workflow à quatre niveaux : branches de travail, `dev` (intégration), `main` (recette) et `prod` (production). Seules les versions mineures partent automatiquement en production ; les correctifs s'accumulent sur `main` jusqu'à la mineure suivante, sauf mise en production d'urgence manuelle.

### Corrigé

- Fête des lanternes de la muraille de Xi'an : dates corrigées (du 1er janvier à fin mars).
- Recherche : taper le nom d'une ville dans n'importe quelle langue (« Beijing », « Pékin », « 北京 ») trouve désormais ses événements et ses activités. Seul l'identifiant interne de la ville était indexé jusqu'ici. La recherche d'événements accepte aussi plusieurs mots dans le désordre et le nom du lieu.

## [0.5.0] - 2027-02-08

Finitions : des photos légères qui s'affichent toujours, des contrastes accessibles, un accueil fidèle à l'application, des cartes plus lisibles, des données nettoyées et un carnet que l'on peut sauvegarder.

### Ajouté

- Carnet : export d'une sauvegarde (fichier JSON) et import avec confirmation, pour garder ses voyages ou les retrouver sur un autre appareil. Un fichier invalide est refusé avec un message clair.
- Pages « À propos » (fonctionnalités, sources des données, limites) et « Confidentialité » (carnet local, cookies techniques, services tiers), dans les trois langues.

### Modifié

- Accueil réécrit pour décrire ce que fait réellement l'application : programme jour par jour, calendrier des événements, activités, pages villes, préparation, export agenda. Les aperçus affichent le prochain temps fort, les événements du mois et des chiffres calculés depuis les données ; les thèmes mènent aux activités correspondantes ; les destinations ont leur photo.
- Cartes d'événements allégées : un seul badge (dates estimées) et une seule action, toute la carte mène à la fiche, catégorie lisible sur la photo. Les événements déjà commencés sont regroupés sous « En cours » en tête du calendrier.
- Fiche événement : en-tête lisible sur mobile (titre et dates sur plusieurs lignes), durée affichée quand aucun jour supplémentaire n'est conseillé, pluriels corrects.
- Activités affichées par lots de 24 avec « Afficher plus » (la page rendait plus de 300 cartes d'un coup). Barre de recherche et tri lisibles sur mobile.
- Carnet vide sans compteurs à zéro, compteurs en grille sur mobile. Planner : bouton « Sauvegarder » affiché seulement quand il y a quelque chose à sauvegarder, titre des dates en un seul exemplaire, bulle d'aide de la carte sur une ligne, libellé de la carte traduit.
- Pied de page sans liens « Bientôt » : accès au carnet, aux guides de préparation, au signalement d'un problème et aux nouveautés, avec le numéro de version.
- Accessibilité : rouge d'accent, vert et badges colorés ajustés pour atteindre le contraste WCAG AA en clair comme en sombre (plus de mille éléments en dessous auparavant). Ordre des titres corrigé, cartes interactives annoncées comme zones. Un contrôle axe sur les pages principales, dans les deux thèmes, bloque désormais toute régression en CI.

### Corrigé

- Photos : les vignettes Wikimedia remplacent les fichiers originaux (plusieurs Mo chacun). Plus aucune image cassée sur les pages Événements, Activités et villes, et le poids des images est divisé par dix (52 Mo à 4,8 Mo sur le calendrier). Une image qui ne charge pas laisse place au fond de la carte au lieu de son texte alternatif.
- Le bazar du dimanche de Kashgar et le spectacle Impression Liu Sanjie, rendez-vous permanents saisis comme des événements d'un an, n'apparaissent plus dans tous les voyages. Leurs anciennes adresses redirigent vers le calendrier.
- Activités : 34 entrées qui n'en étaient pas retirées (personnes, plantes, manèges internes à un parc, événement historique, lieux sans nom traduit). Les textes tirés de Wikipédia perdent les transcriptions en chinois et les noms français absents reprennent l'anglais plutôt que le chinois. Coquilles corrigées (« thé », « où », « artère ») et sous-catégories accentuées.
- Page ville sur mobile : le lien de retour ne chevauche plus le badge de région et reste lisible sur la photo, jours de la météo sur une ligne, population au format de la langue (« 21,9 M hab. »), texte d'aide de la carte réécrit.
- Photos de la concession française : la photo du drapeau est remplacée par une vue du quartier.

## [0.4.0] - 2027-01-27

Stabilisation et catalogue enrichi : un événement à proposer chaque mois à Pékin et Shanghai, des pistes quand une recherche ne donne rien, et des tests de bout en bout qui bloquent les régressions avant la production.

### Ajouté

- Catalogue enrichi de 18 rendez-vous saisonniers et culturels, datés d'après les annonces officielles : saison des glaces et lanternes de glace de Longqingxia, cerisiers de Yuyuantan, festivals du film et du livre, fleurs de pêcher de Pinggu, lotus, Design Week, feuilles rouges des Collines parfumées à Pékin ; lanternes du jardin Yuyuan, cerisiers de Gucun et festival international des arts à Shanghai ; marathons de Xi'an, Chengdu, Tianjin et Chongqing, fleurs de pêcher de Longquanyi. Pékin et Shanghai ont désormais au moins un événement chaque mois.
- Calendrier sans résultat : pistes cliquables pour élargir la recherche (rayon plus grand, un mois de plus de chaque côté, sans type, sans ville, toutes les dates), chacune avec son nombre d'événements.
- Badge « Dates estimées » quand les dates d'une édition ne sont pas encore publiées (calquées sur l'édition précédente), avec une mention sur la page de l'événement.

### Modifié

- Tests de bout en bout (Playwright) exécutés en CI sur le build de production, en mobile et desktop : création d'un voyage en ville de base, programme (ajout, déplacement, persistance), événements du voyage, export .ics, filtres et pistes du calendrier, et les pages principales dans les trois langues sans erreur console ni débordement.

### Corrigé

- Dates 2026 des marathons de Pékin (18 octobre) et de Shanghai (6 décembre).
- Voyages limités à 90 jours : au-delà, message clair dans la création, l'en-tête du voyage et le programme (un voyage de plusieurs années figeait la page). Une reconstruction ne vide plus le programme existant dans ce cas.
- Calendrier : des dates invalides dans l'URL sont ignorées au lieu de vider les résultats.
- Mobile : les mots très longs sans espace (écriture mandchoue dans certaines descriptions Wikipedia) sont coupés au lieu de faire déborder la page.
- SEO : les URL canoniques, hreflang, robots.txt et le sitemap pointaient vers un domaine inexistant ; ils utilisent désormais le domaine de production. Le sitemap liste aussi les pages événements et activités.

## [0.3.0] - 2027-01-20

Séjour en étoile : rester dans une ville et explorer autour, trouver les événements par dates et par zone, composer un voyage sans friction et l'emporter dans son agenda.

### Ajouté

- Zone d'exploration d'un voyage : rayon de 50 à 300 km autour de la ville du jour. Nouveau groupe « À proximité » dans les événements du voyage (distance et dates accessibles), excursions proposées chaque jour avec distance et temps de trajet.
- Calendrier des événements : filtres multiples (types, villes, affluence), zone autour des villes choisies (50 à 300 km), dates par mois ou plage libre, tri par date, popularité, nom ou durée. Tout est dans l'URL, avec compteur de résultats et réinitialisation.
- Événements regroupés par mois, badge « En cours » ou « Dans N jours ».
- Page programme : lien vers le calendrier filtré sur les dates, les villes et le rayon du voyage.
- Planner : onglets « Itinéraire multi-villes » et « Ville de base ». En mode ville de base, on choisit la ville, les dates et le rayon, on voit les villes à portée et les événements de la zone, puis le voyage et son programme sont créés d'un coup.
- Carnet : bouton « Nouveau voyage » avec le même formulaire.
- Pages ville : raccourci « Séjourner ici et explorer autour ».
- Export du programme vers Google Agenda, Apple Calendrier ou Outlook (fichier .ics, fuseau de la Chine) : un événement par élément horaire, une journée entière par jour et par événement épinglé.

### Modifié

- Planner : dates visibles par défaut ; reprendre un voyage du carnet met à jour tout l'itinéraire (villes, dates, préférences) au lieu du seul nom ; après sauvegarde, lien direct vers le programme.
- Page programme : avertissement quand les villes du voyage ont changé depuis la création du programme.
- Catalogue des événements vérifié : dates 2026 et 2027 corrigées (Festival international du film de Shanghai, fête des Torches yi, festival des sources de Jinan), festival de plage de Dalian et festival du tourisme de Huangshan remplacés par les vrais événements, accents rétablis dans tous les textes français.
- Avec une plage de dates, toutes les éditions d'un événement qui la chevauchent sont affichées, plus seulement la prochaine.
- Libellé français « En ce moment en Chine » à la place de « Trending now en Chine ».
- Schéma du carnet en version 3 (`exploreRadiusKm`), migration automatique.

### Supprimé

- Huit événements sans source fiable (dont le « festival du pont de verre » de Zhangjiajie et la « saison des remises de diplômes »). Les anciens liens redirigent vers le calendrier ou vers l'événement renommé.

### Corrigé

- Activités : accents rétablis dans tous les textes français éditoriaux (titres, descriptions, conseils, avis), verbes et participes vérifiés au cas par cas.
- Images manquantes : titres Wikipedia invalides retirés (repli sur l'image de la ville) ou corrigés.

## [0.2.0] - 2026-12-20

Mon voyage : un voyage sauvegardé devient un programme détaillé jour par jour, avec les événements et les activités accessibles pendant le séjour.

### Ajouté

- Workflow de release : CHANGELOG, guide de contribution, publication automatique du tag et de la release GitHub depuis la CI.
- Tests unitaires avec Vitest, exécutés en CI.
- Répartition automatique des jours par ville à partir des dates et de l'ordre des étapes, jours de trajet identifiés, mode boucle géré.
- Carnet : actions de programme jour par jour (dates du voyage, statut, jours, items horaires, réordonnancement, déplacement entre jours, événements épinglés).
- Page programme d'un voyage (`/journal/[tripId]`) : dates et statut modifiables, compte à rebours, construction du programme jour par jour avec trajets pré-remplis (mode et durée), ajout, édition, réordonnancement et déplacement des éléments, note par jour. Accès depuis les cartes du carnet.
- Événements pendant le voyage : croisement des dates et des villes du voyage avec le calendrier, classés en « sur votre route » (vous êtes dans la ville ce jour-là), « dans vos villes, à d'autres dates » et « ailleurs en Chine ». Ajout au programme en un clic, épinglage, suggestions d'événements par jour.
- Idées d'activités par jour : les meilleures activités de la ville du jour (score éditorial), réparties entre les jours passés dans une même ville, ajout au programme en un clic.
- Carnet : carte « Prochain voyage » en tête, avec le voyage en cours ou le prochain départ, le compte à rebours et le programme du jour (ou du premier jour).

### Modifié

- Schéma du carnet en version 2 : ville du jour, jour de trajet, item lié à un événement ou une activité, heure de fin, précision libre. Migration automatique des données existantes et des exports JSON plus anciens.

## [0.1.0] - 2026-05-23

Version de référence avant la mise en place du workflow de release.

### Ajouté

- Destinations : 52 villes, pages détaillées, POI cliquables, météo et qualité de l'air.
- Route planner : styles de voyage, profils, budget, densité, origine et destination, mode boucle.
- Calendrier d'événements (63 entrées) avec pages détail et intégration au planner.
- Module activités : explorateur, fiches, pipeline Overpass / Wikidata / Wikipedia.
- Préparation au départ : visa, applications, budget, bagages, phrases, sécurité.
- Carnet de voyage local-first : voyages sauvegardés et notes rapides.
- Navigation multi-fournisseurs de cartes adaptée à la Chine.
- Filtres pilotés par l'URL pour les activités et les événements.

[Unreleased]: https://github.com/ramyozi/sinora/compare/v3.6.3...HEAD
[3.6.3]: https://github.com/ramyozi/sinora/compare/v3.6.2...v3.6.3
[3.6.2]: https://github.com/ramyozi/sinora/compare/v3.6.1...v3.6.2
[3.6.1]: https://github.com/ramyozi/sinora/compare/v3.6.0...v3.6.1
[3.6.0]: https://github.com/ramyozi/sinora/compare/v3.5.2...v3.6.0
[3.5.2]: https://github.com/ramyozi/sinora/compare/v3.5.1...v3.5.2
[3.5.1]: https://github.com/ramyozi/sinora/compare/v3.5.0...v3.5.1
[3.5.0]: https://github.com/ramyozi/sinora/compare/v3.4.0...v3.5.0
[3.4.0]: https://github.com/ramyozi/sinora/compare/v3.3.1...v3.4.0
[3.3.1]: https://github.com/ramyozi/sinora/compare/v3.3.0...v3.3.1
[3.3.0]: https://github.com/ramyozi/sinora/compare/v3.2.0...v3.3.0
[3.2.0]: https://github.com/ramyozi/sinora/compare/v3.1.0...v3.2.0
[3.1.0]: https://github.com/ramyozi/sinora/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/ramyozi/sinora/compare/v2.8.0...v3.0.0
[2.8.0]: https://github.com/ramyozi/sinora/compare/v2.7.1...v2.8.0
[2.7.1]: https://github.com/ramyozi/sinora/compare/v2.7.0...v2.7.1
[2.7.0]: https://github.com/ramyozi/sinora/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/ramyozi/sinora/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/ramyozi/sinora/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/ramyozi/sinora/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/ramyozi/sinora/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/ramyozi/sinora/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/ramyozi/sinora/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/ramyozi/sinora/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/ramyozi/sinora/compare/v1.9.0...v2.0.0
[1.9.0]: https://github.com/ramyozi/sinora/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/ramyozi/sinora/compare/v1.7.1...v1.8.0
[1.7.1]: https://github.com/ramyozi/sinora/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/ramyozi/sinora/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/ramyozi/sinora/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/ramyozi/sinora/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/ramyozi/sinora/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/ramyozi/sinora/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/ramyozi/sinora/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/ramyozi/sinora/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/ramyozi/sinora/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/ramyozi/sinora/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/ramyozi/sinora/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/ramyozi/sinora/compare/v0.9.1...v1.0.0
[0.9.1]: https://github.com/ramyozi/sinora/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/ramyozi/sinora/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/ramyozi/sinora/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/ramyozi/sinora/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/ramyozi/sinora/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/ramyozi/sinora/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/ramyozi/sinora/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/ramyozi/sinora/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/ramyozi/sinora/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/ramyozi/sinora/releases/tag/v0.1.0
