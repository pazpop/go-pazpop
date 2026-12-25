/* Le plateau affiché : ce qu'il montre, et ce qu'on y touche (souris, doigt, clavier). */
import { MARGE, PAS, cote, dessin } from "./dessin.js";
import { nomPoint } from "./coordonnees.js";
import { $ } from "./panneau.js";
import { t } from "./i18n.js";

/* Ce qui est affiché :
   n, pierres ; dernier : le dernier coup ; trait : la couleur du fantôme
   marques  : { indice: { l: lettre, c: couleur, anneau: vrai pour un triangle } }
   zones    : de -1 (Blanc) à 1 (Noir) pour chaque point ; morts : pierres pâlies
   fantome  : le point visé au doigt ; confirme : viser avant de jouer, sur grand plateau
   clic(i)  : appelé quand on joue en i */
let affiche = { n: 9, pierres: Array(81).fill(0) };
let curseur = -1; // point choisi au clavier
let clavier = false;

export function montre(contenu) {
  // Le même plateau, redessiné pendant que le joueur vise : son point visé reste.
  const fantome = contenu.clic && contenu.pierres === affiche.pierres ? affiche.fantome : -1;
  affiche = { marques: {}, fantome, dernier: -1, trait: 1, ...contenu };
  dessine();
}

// Plus aucun coup accepté, jusqu'au prochain `montre`.
export function verrouille() {
  affiche.clic = null;
}

function dessine() {
  $("goban").innerHTML = dessin(affiche, clavier ? curseur : -1);
}

function touche(i, auDoigt = false) {
  if (!affiche.clic) return;
  const aViser = auDoigt && affiche.confirme && affiche.n >= 13;
  if (aViser && affiche.fantome !== i) {
    if (affiche.pierres[i]) return;
    affiche.fantome = i;
    dessine();
    return;
  }
  affiche.fantome = -1;
  affiche.clic(i);
}

function auPointeur(e) {
  if (e.button) return;
  const { n } = affiche;
  const cadre = $("goban").getBoundingClientRect();
  const x = Math.round((((e.clientX - cadre.left) / cadre.width) * cote(n) - MARGE) / PAS);
  const y = Math.round((((e.clientY - cadre.top) / cadre.height) * cote(n) - MARGE) / PAS);
  clavier = false;
  if (x >= 0 && y >= 0 && x < n && y < n) touche(y * n + x, e.pointerType === "touch");
}

const FLECHES = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

function auClavier(e) {
  if (FLECHES[e.key]) {
    e.preventDefault();
    deplaceCurseur(...FLECHES[e.key]);
  } else if ((e.key === "Enter" || e.key === " ") && curseur >= 0 && curseur < affiche.n ** 2) {
    e.preventDefault();
    touche(curseur);
  }
}

function deplaceCurseur(dx, dy) {
  const { n } = affiche;
  const borne = (v) => Math.max(0, Math.min(n - 1, v));
  clavier = true;
  if (curseur < 0 || curseur >= n * n) curseur = (n * n) >> 1;
  curseur = borne(((curseur / n) | 0) + dy) * n + borne((curseur % n) + dx);
  const contenu = t(["pointVide", "pointNoir", "pointBlanc"][affiche.pierres[curseur]]);
  $("lecture").textContent = `${nomPoint(curseur, n)}, ${contenu}`;
  dessine();
}

$("goban").addEventListener("pointerup", auPointeur);
$("goban").addEventListener("keydown", auClavier);
