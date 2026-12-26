# Deux yeux, apprendre le Go

*Two Eyes: learn the game of Go from scratch, in your browser, in English or French.*

▶ **Jouer / Play: https://pazpop.itch.io/two-eyes**

Jeu web en français et en anglais. L'accueil fait capturer une première pierre tout de suite. Ensuite : 14 leçons
interactives avec une première mini-partie dès la quatrième, 142 problèmes avec révision espacée, tournés quand ils
reviennent, où chaque erreur se déroule jusqu'au bout, et des parties contre une IA (9 × 9, 13 × 13, 19 × 19, six
niveaux) avec conseils, fin de partie guidée, revue des erreurs, et ces erreurs à rejouer plus tard. Une page de
règles animées, écrite pour un enfant de 5 ans, donne aussi les stratégies de base.

Pile : JavaScript sans dépendance, servi par nginx dans Docker. Tout est calculé dans le navigateur.

## Lancer

```bash
docker compose up -d --build
```

Puis ouvrir <http://localhost:8080>. Pour arrêter : `docker compose down`.

La progression reste dans le navigateur, séparément pour chaque appareil et chaque adresse.

## Publier sur itch.io

1. `python3 outils/archive_itch.py` construit `dist/deux-yeux-itch.zip`, avec les fichiers suivis par Git.
2. Créer un projet de type « HTML », envoyer l'archive, cocher « This file will be played in the browser ».
3. Recopier les réglages et les textes de `docs/descriptions-itch-youtube.html`, et les images de `press/`.

Le kit de presse (`press/index.html`) n'entre pas dans l'archive. Après un changement visible du jeu, refaire ses images
et sa vidéo :

```bash
docker build -t essai-presse outils/presse
docker run --rm --init --shm-size 512m -v "$PWD/web:/web:ro" -v "$PWD/press:/press" essai-presse
```

## Structure

| Chemin | Rôle |
|---|---|
| `web/js/moteur/` | Règles, IA (Monte-Carlo), solveurs de capture et de vie ou mort, suite d'une erreur, adversaire de la mini-partie |
| `web/js/partie/` | Partie contre l'IA : modèle, tour de jeu, comptage, revue |
| `web/js/donnees/` | Leçons et règles (écrites à la main), problèmes (générés) |
| `web/js/*.js` | Écrans de l'accueil, des leçons, des problèmes et des règles, plateau, panneau, son, sauvegarde |
| `web/js/i18n.js`, `web/js/textes/` | Langue du jeu et textes de l'interface |
| `web/css/` | Apparence |
| `outils/` | Archive itch.io, générateur de problèmes, images du kit de presse |
| `press/` | Kit de presse et images de la page itch.io |
| `tests/` | Règles, partie, IA, révision ; chaque exercice des leçons et chaque problème est revérifié par le solveur ; aucun texte sans traduction |

## Langues

Le jeu suit la langue du navigateur : le français, ou l'anglais pour toutes les autres. Le bouton de l'en-tête change de
langue, et ce choix est gardé. Chaque texte est écrit `{ fr, en }` : ceux de l'interface dans `web/js/textes/`, ceux
d'une leçon à côté de son plateau, dans `web/js/donnees/lecons.js`.

## Tester

```bash
docker run --rm -v "$PWD:/app:ro" -w /app node:24-alpine node --test "tests/*.test.js"
```

Refaire tous les problèmes (2 minutes environ, remplace les anciens ; 42 est le numéro du tirage au sort) :

```bash
docker run --rm -v "$PWD:/app" -w /app node:24-alpine node outils/genere-problemes.js 42
```

## Règles du jeu

Score chinois (pierres et territoire), komi 6,5 (0,5 avec pierres d'avance), suicide interdit, superko de position.

## Sécurité

- Le port n'est ouvert que sur ce PC. Pour jouer depuis un téléphone sur le même Wi-Fi, remplacer
  `127.0.0.1:8080:8080` par `8080:8080` dans `docker-compose.yml` : tout le réseau y a alors accès.
- nginx tourne sans root, en lecture seule et sans privilège.
- La politique de sécurité (CSP, `nginx.conf`) n'autorise que les fichiers du jeu.

## Feuille de route

- Rendre publique la page itch.io.
- Faire essayer le jeu par un vrai débutant.
- Ensuite, les idées de `docs/idees.md`.

## Licence

Code : MIT (`LICENSE`). Images et vidéos : pazpop, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Police Zen Kaku Gothic New : OFL 1.1 (`web/polices/CREDITS.md`).
