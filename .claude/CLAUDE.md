# go-pazpop : consignes pour Claude

Méthode commune : `../methode/METHODE.md`. Ce fichier ne contient que les divergences et ce qui est propre au
projet.

Type : jeu, web. Statut : POC.
@../../methode/JEUX.md
@../../methode/WEB.md

« Deux yeux » (« Two Eyes ») : apprendre le Go en français ou en anglais, dans le navigateur, sans serveur de calcul. JS sans dépendance (`web/`),
servi par Docker sur le PC et destiné à itch.io. Structure et commandes : `README.md`.

**Piliers** : un débutant complet apprend sans aide extérieure. Chaque erreur est expliquée, jamais moquée. Tout ce que
le jeu affirme juste (leçon, solution) est vérifié par le solveur.

- Pas de Node sur le PC : les tests et le générateur tournent dans un conteneur (commandes du `README.md`).
- `web/js/donnees/problemes.js` est généré : changer `outils/generateur/`, jamais ce fichier à la main.
- `web/js/moteur/` et `web/js/partie/modele.js` ne touchent jamais à la page : le Web Worker et les tests les chargent.
- Tout texte visible est écrit `{ fr, en }` (`web/js/textes/`, `web/js/donnees/lecons.js`, `regles.js`) et lu par `t()` au moment de
  l'afficher, jamais au chargement d'un module : la langue change sans recharger la page.
- Pas de `style="…"` ni de script dans le HTML : la CSP de `nginx.conf` les bloque (itch.io, lui, ne le montrerait pas).
- La progression des joueurs est dans `localStorage`, format décrit dans `web/js/sauvegarde.js` et
  `web/js/partie/modele.js` : un changement de format doit encore lire l'ancien.
