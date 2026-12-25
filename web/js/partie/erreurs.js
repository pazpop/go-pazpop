/* Les erreurs d'une partie, sans affichage : lesquelles revoir, et quand les reproposer.

   Une erreur gardée = { n, komi, coul, pierres, ko, dernier, interdits, joue, m, b, j }
   pierres : le plateau avant le coup, en texte (. vide, X noir, O blanc) ; joue : le coup du joueur ; m : celui de l'IA
   b, j : la note de ../revision.js */
import { NOTE_ACQUISE, nouvelleNote } from "../revision.js";
import { Plateau, adverse } from "../moteur/plateau.js";
import { interdits } from "./modele.js";

// En chances de gagner perdues. Plus bas, l'IA se contredit souvent quand elle rejuge le coup.
const PERTE_A_REVOIR = 0.12;
// Un autre coup que celui de l'IA est bon s'il perd moins que cela ; plus haut, la correction est plus indulgente.
const TOLERANCE = 0.08;
const MAX_REVUES = 3; // par partie
const MAX_GARDEES = 40; // au-delà, les plus anciennes sont oubliées

// Les numéros des coups à revoir, le plus coûteux d'abord.
export function coupsARevoir({ ana, coups }) {
  return Object.keys(ana)
    .map(Number)
    .filter((k) => ana[k].d > PERTE_A_REVOIR && ana[k].m !== coups[k])
    .sort((a, b) => ana[b].d - ana[a].d)
    .slice(0, MAX_REVUES);
}

// Les mêmes, prêtes à être rejouées. Quand il fallait passer, il n'y a rien à chercher sur le plateau.
export function erreursARejouer(partie) {
  const { n, komi, coul, coups, positions, ana } = partie;
  return coupsARevoir(partie)
    .filter((k) => ana[k].m >= 0)
    .map((k) => {
      const { pierres, ko, dernier } = positions[k];
      const defendus = interdits({ ...partie, positions: positions.slice(0, k + 1) });
      const texte = pierres.map((c) => ".XO"[c]).join("");
      return { n, komi, coul, pierres: texte, ko, dernier, interdits: defendus, joue: coups[k], m: ana[k].m };
    });
}

export const pierresDe = ({ pierres }) => [...pierres].map((c) => ".XO".indexOf(c));
export const plateauDe = (erreur) => Plateau.depuis(erreur.n, pierresDe(erreur), erreur.ko, erreur.dernier);

// La position après ce coup, à l'adversaire de jouer : une question pour moteur/recherche.js, sans sa durée.
export function apresLeCoup(erreur, coup) {
  const b = plateauDe(erreur);
  b.joue(b.point(coup), erreur.coul);
  const { n, komi, coul } = erreur;
  return { n, komi, pierres: b.pierres(), ko: b.indice(b.ko), dernier: coup, trait: adverse(coul) };
}

// `reference` et `chances` : les chances de gagner après le coup de l'IA, et après celui du joueur.
export const estBon = (reference, chances) => reference - chances <= TOLERANCE;

/* ---------- la révision ---------- */

const memePosition = (a, b) => a.coul === b.coul && a.pierres === b.pierres;

// La liste gardée, après un essai sur cette erreur. Une erreur réussie jusqu'au dernier délai en sort.
export function range(gardees, erreur, reussi, jour) {
  const ancienne = gardees.find((x) => memePosition(x, erreur));
  const note = nouvelleNote(ancienne, reussi, jour);
  const autres = gardees.filter((x) => x !== ancienne);
  if (note.b === NOTE_ACQUISE) return autres;
  return [...autres, { ...erreur, b: note.b, j: note.j }].slice(-MAX_GARDEES);
}

export const aRejouer = (gardees, jour) => gardees.filter(({ j }) => j <= jour);
