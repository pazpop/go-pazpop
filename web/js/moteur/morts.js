/* Pourquoi des pierres sont mortes, à la fin d'une partie. Les solveurs le prouvent quand ils le peuvent. */
import { BORD, Plateau, VIDE, adverse } from "./plateau.js";
import { Capture } from "./capture.js";
import { VieMort } from "./viemort.js";

const PROF = 2; // coups lents permis à l'attaquant, voir capture.js
const MAX_LECTURE = 2e4; // positions lues par chaîne ; au-delà, pas de preuve
const MAX_VIDES = 6; // plus d'espace que cela : lire toutes les suites serait trop long

/* `morts[i]` : la pierre en i est marquée morte. Les pierres mortes d'un même espace forment un groupe.
   Renvoie [{ pierres: indices, couleur, raison }], raison :
   "atari" (une seule liberté, aucun coup ne la sauve), "prise" (capturée même si elle joue en premier),
   "yeux" (pas la place d'en faire deux, même en jouant en premier) ou "estime" (rien de prouvé) */
export function groupesMorts({ n, pierres, morts }) {
  const b = Plateau.depuis(n, pierres);
  const vus = new Set();
  const groupes = [];
  for (let i = 0; i < n * n; i++) {
    if (!morts[i] || vus.has(b.point(i))) continue;
    const espace = espaceDe(b, b.point(i), morts);
    espace.points.forEach((p) => vus.add(p));
    for (const couleur of [1, 2]) {
      const siennes = espace.points.filter((p) => b.cases[p] === couleur);
      if (siennes.length) {
        groupes.push({
          pierres: siennes.map((p) => b.indice(p)),
          couleur,
          raison: raison(b, couleur, siennes, espace),
        });
      }
    }
  }
  return groupes;
}

// Les points vides et les pierres mortes qui se touchent, et les couleurs vivantes tout autour.
function espaceDe(b, depart, morts) {
  const points = [depart];
  const vus = new Set(points);
  const bords = new Set();
  for (const p of points) {
    for (const d of b.directions) {
      const q = p + d;
      const i = b.indice(q);
      if (b.cases[q] === BORD || vus.has(q)) continue;
      if (b.cases[q] !== VIDE && !morts[i]) {
        bords.add(b.cases[q]);
        continue;
      }
      vus.add(q);
      points.push(q);
    }
  }
  return { points, bords };
}

function raison(b, couleur, siennes, { points, bords }) {
  const chaines = [...new Set(siennes.map((p) => b.tete[p]))];
  if (chaines.every((t) => new Capture(true, MAX_LECTURE).defend(b, t, PROF) === 0)) {
    return chaines.every((t) => b.enAtari(t)) ? "atari" : "prise";
  }
  const enferme = bords.size === 1 && bords.has(adverse(couleur));
  if (enferme && points.filter((p) => b.cases[p] === VIDE).length <= MAX_VIDES) {
    const solveur = new VieMort(points);
    // Avec un ko, la vie du groupe dépendrait du reste du plateau : ce n'est plus une preuve.
    if (chaines.every((t) => solveur.vit(b, t) === 0) && !solveur.ko) return "yeux";
  }
  return "estime";
}
