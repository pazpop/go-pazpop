/* Les repères du plateau : noms des points et points d'étoile. */
export const LETTRES = "ABCDEFGHJKLMNOPQRST"; // sans le I, par tradition

// Lignes des points d'étoile (hoshi), pour chaque taille de plateau.
export const ETOILES = { 9: [2, 4, 6], 13: [3, 6, 9], 19: [3, 9, 15] };

export const nomPoint = (i, n) => (i < 0 ? "passer" : LETTRES[i % n] + (n - ((i / n) | 0)));

// Pourquoi ce coup est refusé, en une phrase. `b` : un Plateau ; `p` : un point interne.
export function pourquoiPas(b, p) {
  if (b.cases[p]) return "Il y a déjà une pierre ici.";
  if (p === b.ko) return "C'est un ko : joue ailleurs avant de reprendre.";
  return "Coup interdit : ta pierre n'aurait aucune liberté.";
}
