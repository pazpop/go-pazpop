# Deux yeux, apprendre le Go

Jeu web en français : 14 leçons interactives, 142 problèmes avec révision espacée, et des parties
contre une IA (9×9, 13×13, 19×19, six niveaux) avec conseils et revue des erreurs.
Aucune dépendance, aucun serveur de calcul, aucune connexion requise : tout tourne dans le navigateur.

## Lancer sur ton PC avec Docker

    docker compose up -d --build

Puis ouvre http://localhost:8080. Pour arrêter : `docker compose down`.
Pour y jouer depuis ton téléphone sur le même Wi-Fi : `http://ADRESSE-IP-DU-PC:8080`.
Port déjà pris ? Change `8080:80` dans `docker-compose.yml`.

Sans Docker, ouvre simplement `web/index.html` dans un navigateur.

## Publier sur itch.io

1. Crée un nouveau projet et choisis le type « HTML ».
2. Téléverse `deux-yeux-itch.zip` et coche « This file will be played in the browser ».
3. Taille conseillée du cadre : 1200 × 820. Active le bouton plein écran et l'option mobile (« Mobile friendly »).

Après une modification, refais l'archive : `cd web && zip -r ../deux-yeux-itch.zip .`

## Modifier le jeu

| Fichier | Rôle |
|---|---|
| `web/moteur.js` | Règles, IA (Monte-Carlo), solveurs de capture et de vie ou mort |
| `web/lecons.js` | Leçons, écrites en petits plateaux de texte |
| `web/problemes.js` | Problèmes générés |
| `web/app.js` | Interface, partie, révision, sauvegarde |
| `web/style.css` | Apparence |
| `outils/test.js` | Vérifie toutes les positions : `node outils/test.js` |
| `outils/genere-problemes.js` | Crée une nouvelle série : `node outils/genere-problemes.js 42` |

La progression est gardée dans le navigateur (localStorage), donc séparément sur chaque appareil et chaque adresse.

## Règles utilisées

Score chinois (pierres + territoire), komi 6,5 (0,5 avec pierres d'avance), suicide interdit, superko de position.

Police : Zen Kaku Gothic New, licence OFL (`web/polices/LICENCE-OFL.txt`).
