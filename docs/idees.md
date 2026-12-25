# Idées tirées des projets similaires

Recherche du 25 décembre 2026. Rien n'est décidé : une idée retenue part en fiche, une idée faite sort de ce fichier.

## Où se place le jeu

| Projet | Ce qu'il fait bien | Sa limite pour un débutant |
|---|---|---|
| [BadukPop](https://apps.apple.com/us/app/id1472684271) | 5 000 problèmes, IA de tous niveaux, difficulté qui s'ajuste | Un avis reproche des solutions affirmées sans être montrées |
| [Go Magic](https://play.google.com/store/apps/details?id=org.gomagic.twa) | Cours structurés, mode « Atari Go » | Compte, une partie payante |
| [PlayGo.gg](https://play.google.com/store/apps/details?id=gg.playgo.mobile) | Coach en langage simple, erreurs changées en exercices | Collecte des données personnelles, selon sa fiche |
| [Web KaTrain](https://github.com/Sir-Teo/web-katrain) (MIT) | Analyse KataGo dans le navigateur, hors ligne | Outil d'étude, pas d'initiation |
| [Tsumego Dojo](https://github.com/Tomsyd22/tsumego-dojo) (MIT) | Problèmes tournés ou retournés, course contre la montre | Problèmes seulement, à fournir soi-même |
| [Go + KataNet](https://pazoff.itch.io/go) (itch.io) | Tutoriel, IA forte, revue des erreurs | Le niveau le plus faible annoncé est déjà de 6 kyu |

Notre place : le vrai débutant, sans compte ni collecte, avec chaque erreur expliquée et chaque solution prouvée.

## À faire, par ordre conseillé

| Idée | Pourquoi | Taille |
|---|---|---|
| 1. **Première capture** : une mini-partie contre l'IA, le premier qui capture gagne, juste après la leçon sur l'atari | Le guide de Go Magic commence par ce jeu ; la fédération britannique le conseille aux enfants. Chez nous, on ne joue pas avant la 14e leçon | Moyenne |
| 2. **« Montre-moi pourquoi »** : après une erreur, dérouler la suite jusqu'à la capture | C'est le reproche fait à BadukPop. Notre solveur connaît déjà la suite | Petite |
| 3. **Rejouer ses erreurs** : dans la revue, chercher un meilleur coup au lieu de le lire, puis le revoir plus tard | PlayGo.gg, Web KaTrain et d'autres le font. La révision espacée existe déjà ici | Moyenne |
| 4. **Fin de partie guidée** : dire quand plus aucun coup ne rapporte, et pourquoi une pierre est morte | Savoir quand la partie est finie est une difficulté classique des débutants | Moyenne |
| 5. **Problèmes tournés** à chaque révision | On retient l'idée, pas l'image (Tsumego Dojo) | Petite |
| 6. **« Rien n'est encore joué »** quand « Qui domine ? » n'a rien à montrer | Constat de nos essais : l'écran reste souvent vide en début de partie | Très petite |

## Plus tard

- **IA plus forte et plus humaine** avec un petit réseau KataGo (de 2 à 4 Mo pour les plus légers). Notre IA suffit à un
  débutant sur 9 × 9 ; le gain vient ensuite, sur 13 × 13 et 19 × 19. Coût : une grosse dépendance et une CSP élargie.
- **Installation hors ligne** (PWA) : utile sur téléphone, sans effet dans le cadre d'itch.io.
- **Course contre la montre** sur les problèmes faciles.

## Écarté

- **Séries de jours, pièces, classements** : contraire à la « rétention éthique » de `JEUX.md`.
- **Recueils de problèmes tout faits** : ceux qu'on a trouvés sont copiés d'un autre site (101weiqi), sans licence indiquée.

## Sources sur l'enseignement

- British Go Association, [Teaching Beginners](https://www.britgo.org/node/2848) : petit plateau, peu de règles d'un
  coup, le ko seulement quand il se présente, guider la fin de partie.
- Go Magic, [How to Teach Beginner Go](https://gomagic.org/how-to-teach-beginner-go/) : commencer par le jeu de capture,
  puis les yeux, puis le territoire ; alterner parties, problèmes et revue.
- Duolingo, [Chess](https://blog.duolingo.com/chess-course) : apprendre en faisant (75 % de problèmes), de courtes parties
  mêlées aux leçons.

Ce sont des conseils d'enseignants et des avis d'utilisateurs : aucune étude comparative n'a été trouvée.
