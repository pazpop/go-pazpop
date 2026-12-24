# Deux yeux, apprendre le Go

Jeu web en français : 14 leçons interactives, 142 problèmes avec révision espacée, et des parties contre une IA
(9 × 9, 13 × 13, 19 × 19, six niveaux) avec conseils et revue des erreurs.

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
3. Cadre conseillé : 1200 × 820, avec le bouton plein écran et l'option « Mobile friendly ».

## Structure

| Chemin | Rôle |
|---|---|
| `web/js/moteur/` | Règles, IA (Monte-Carlo), solveurs de capture et de vie ou mort |
| `web/js/partie/` | Partie contre l'IA : modèle, tour de jeu, comptage, revue |
| `web/js/donnees/` | Leçons (écrites à la main) et problèmes (générés) |
| `web/js/*.js` | Écrans des leçons et des problèmes, plateau, panneau, son, sauvegarde |
| `web/css/` | Apparence |
| `outils/` | Archive itch.io, générateur de problèmes |
| `tests/` | Règles, partie, IA, révision ; chaque leçon et chaque problème est revérifié par le solveur |

## Tester

```bash
docker run --rm -v "$PWD:/app:ro" -w /app node:24-alpine node --test "tests/*.test.js"
```

Nouvelle série de problèmes, numéro 42 (2 minutes environ, remplace l'ancienne) :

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

- Publier sur itch.io.
- Faire essayer le jeu par un vrai débutant.

## Licence

Code : MIT (`LICENSE`). Police Zen Kaku Gothic New : OFL 1.1 (`web/polices/CREDITS.md`).
