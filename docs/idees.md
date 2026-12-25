# Idées tirées des projets similaires

Recherche du 25 décembre 2026. Rien n'est décidé. Une idée faite sort de ce fichier.

## Où se place le jeu

| Projet | Ce qu'il fait bien | Sa limite pour un débutant |
|---|---|---|
| [BadukPop](https://apps.apple.com/us/app/id1472684271) | 5 000 problèmes, IA de tous niveaux, difficulté qui s'ajuste | Un avis reproche des solutions affirmées sans être montrées |
| [Go Magic](https://play.google.com/store/apps/details?id=org.gomagic.twa) | Cours structurés, mode « Atari Go » | Compte, une partie payante |
| [PlayGo.gg](https://play.google.com/store/apps/details?id=gg.playgo.mobile) | Coach en langage simple, erreurs changées en exercices | Collecte des données personnelles, selon sa fiche |
| [Web KaTrain](https://github.com/Sir-Teo/web-katrain) (MIT) | Analyse KataGo dans le navigateur, hors ligne | Outil d'étude, pas d'initiation |
| [Tsumego Dojo](https://github.com/Tomsyd22/tsumego-dojo) (MIT) | Problèmes tournés ou retournés, course contre la montre | Problèmes seulement, à fournir soi-même |
| [Go + KataNet](https://pazoff.itch.io/go) (itch.io) | Tutoriel, IA forte, revue des erreurs | Le niveau le plus faible annoncé est déjà de 6 kyu |
| [Frank GO](https://github.com/akitaonrails/frank_go) (MIT) | Fait par un amateur pour les débutants : score en points, petits exercices répétés (échelle, « qui gagne ? ») | À installer sur l'ordinateur |

Notre place : le vrai débutant, sans compte ni collecte, avec chaque erreur expliquée et chaque solution prouvée.

## À choisir

- **Parler en points, pas en pourcentages** : « ce coup coûte environ 8 points » au lieu de « 15 % de chances ». L'auteur
  de Frank GO, joueur amateur, juge que [le pourcentage ne lui dit rien](https://akitaonrails.com/en/2026/07/06/frank-go-playing-go-with-ai/).
  À mesurer d'abord : notre IA estime-t-elle assez bien les points ?
- **Garde-fou au comptage** : prévenir avant de marquer mort un groupe sûrement vivant.
  [OGS l'a ajouté](https://forums.online-go.com/t/stone-removal-and-scoring-updates/52055) en 2024.
- **Exercice « Qui gagne ? »** : une position finie, le joueur désigne le vainqueur. C'est l'étape qui manque entre la
  leçon sur les points et la vraie fin de partie.
- **Échelles à volonté** : des positions créées sur place et vérifiées par le solveur de capture.
- **Demander avant d'écraser** : « Commencer » remplace la partie en cours sans prévenir.
- **Lecteur d'écran** : dire aussi les points marqués, et les problèmes réussis ou ratés (la couleur seule le montre).

## Plus tard

- **IA plus forte et plus humaine** avec un petit réseau KataGo (de 2 à 4 Mo pour les plus légers). Notre IA suffit à un
  débutant sur 9 × 9 ; le gain vient ensuite, sur 13 × 13 et 19 × 19. Coût : une grosse dépendance et une CSP élargie ;
  [katago-web](https://github.com/JuneKim0712/katago-web) (MIT) demande aussi des en-têtes de serveur particuliers.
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
- [Punchev](https://punchev.com/blog/game-onboarding-ux-best-practices) et
  [Apple](https://developer.apple.com/videos/play/wwdc2017/811), sur la première minute d'un jeu : une décision à la fois,
  une petite victoire avant les explications. L'accueil du jeu en vient.

Ce sont des conseils d'enseignants et des avis d'utilisateurs : aucune étude comparative n'a été trouvée.
