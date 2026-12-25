/* L'adversaire de la mini-partie « le premier qui capture gagne ». Il capture dès qu'il peut, attaque les chaînes
   qui manquent de libertés, mais oublie parfois de se défendre : un débutant doit pouvoir gagner. */
import { BLANC, NOIR, PASSE } from "./plateau.js";

const OUBLI = 0.5; // part des ataris qu'il ne voit pas

// Le coup de Blanc, en point interne. `hasard` : une fonction comme Math.random.
export function coupPremiereCapture(b, hasard = Math.random) {
  const prise = coupsEnAtari(b, NOIR)[0];
  if (prise) return prise;
  if (hasard() >= OUBLI) {
    const fuite = coupsEnAtari(b, BLANC).find((p) => respire(b, p));
    if (fuite) return fuite;
  }
  const permis = b.pointsVides().filter((p) => b.legal(p, BLANC));
  const sages = permis.filter((p) => respire(b, p) && !b.oeil(p, BLANC));
  const choix = sages.length ? sages : permis;
  const notes = choix.map((p) => interet(b, p) + 3 * hasard());
  return choix[notes.indexOf(Math.max(...notes))] ?? PASSE;
}

// Les dernières libertés des chaînes de cette couleur en atari : y jouer les capture, ou les prolonge.
export function coupsEnAtari(b, couleur) {
  const coups = new Set();
  for (let i = 0; i < b.n * b.n; i++) {
    const p = b.point(i);
    if (b.cases[p] === couleur && b.enAtari(p)) coups.add(b.derniereLiberte(p));
  }
  return [...coups];
}

const respire = (b, p) => b.legal(p, BLANC) && b.libertesApres(p, BLANC, 2) >= 2;

// Donner atari vaut mieux que toucher une chaîne noire, qui vaut mieux que jouer près du dernier coup.
function interet(b, p) {
  const apres = b.clone();
  apres.joue(p, BLANC);
  const voisines = b.directions.map((d) => p + d).filter((q) => b.cases[q] === NOIR);
  if (voisines.some((q) => apres.enAtari(q))) return 4;
  if (voisines.length) return 2;
  return b.distance(p, b.dernier) <= 3 ? 1 : 0;
}
