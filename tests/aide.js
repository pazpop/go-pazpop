/* Aides des tests : lire un plateau écrit en texte, et trouver tous les bons premiers coups d'un exercice. */
import { NOIR, Plateau } from "../web/js/moteur/plateau.js";
import { VieMort, zoneDe } from "../web/js/moteur/viemort.js";
import { Capture } from "../web/js/moteur/capture.js";

export const lis = (texte) => [...texte].map((c) => (/x/i.test(c) ? 1 : /o/i.test(c) ? 2 : 0));
export const plateauDe = (...rangs) => Plateau.depuis(rangs.length, lis(rangs.join("")));

// Les indices des bons coups de Noir. Lève une erreur si la position ne pose pas le problème annoncé.
export function bonsCoups(mode, n, pierres, cible, prof = 2) {
  const b = Plateau.depuis(n, pierres);
  const t = b.point(cible);
  if (b.pierres().join() !== pierres.join()) throw new Error("position impossible");
  const essaie = (juge) => (p) => {
    if (!b.legal(p, NOIR)) return false;
    const apres = b.clone();
    apres.joue(p, NOIR);
    return juge(apres);
  };
  let bons;
  if (mode === "prend" || mode === "sauve") {
    const solveur = new Capture(); // le réglage du jeu, voir exercice.js
    if (mode === "sauve" && !solveur.attaque(b, t, prof)) throw new Error("aucune menace");
    const juge =
      mode === "prend" ? (p) => solveur.gagneApres(b, t, p, prof) : essaie((m) => !solveur.attaque(m, t, prof));
    bons = b.pointsVides().filter(juge);
  } else {
    const solveur = new VieMort(zoneDe(b, t));
    if (mode === "vit" && !solveur.tue(b, t)) throw new Error("déjà vivant");
    if (mode === "tue" && !solveur.vit(b, t)) throw new Error("déjà mort");
    bons = solveur.zone.filter(
      essaie((m) => (mode === "vit" ? !solveur.tue(m, t) : !m.cases[t] || !solveur.vit(m, t))),
    );
  }
  return bons.map((p) => b.indice(p));
}
