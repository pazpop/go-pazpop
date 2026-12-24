/* Une partie jouée très vite jusqu'au bout, presque au hasard : la mesure de base de l'IA. */
import { BLANC, NOIR, PASSE, VIDE, adverse } from "./plateau.js";
import { estMotif } from "./motifs.js";

// Part des coups où la simulation suit chaque règle de bon sens, plutôt que le hasard.
const SUIT_LA_REGLE = 0.9;

export function simule(b, couleur, appartenance, premierJoueur) {
  const maxCoups = b.n * b.n * 3;
  let passes = 0;
  for (let k = 0; k < maxCoups && passes < 2; k++) {
    const p = coupSimule(b, couleur);
    b.joue(p, couleur);
    if (p === PASSE) passes++;
    else {
      passes = 0;
      if (!premierJoueur[p]) premierJoueur[p] = couleur;
    }
    couleur = adverse(couleur);
  }
  return ecart(b, appartenance);
}

// Points de Noir moins points de Blanc. Ajoute à `appartenance` +1 par point noir, -1 par point blanc.
export function ecart(b, appartenance) {
  let somme = 0;
  for (let y = 1; y <= b.n; y++) {
    for (let x = 1; x <= b.n; x++) {
      const p = y * b.largeur + x;
      let v = b.cases[p];
      for (let k = 0; k < 4 && !v; k++) {
        const voisin = b.cases[p + b.directions[k]];
        if (voisin === NOIR || voisin === BLANC) v = voisin;
      }
      if (!v) continue;
      const signe = v === NOIR ? 1 : -1;
      somme += signe;
      appartenance[p] += signe;
    }
  }
  return somme;
}

function coupSimule(b, couleur) {
  if (b.dernier) {
    if (Math.random() < SUIT_LA_REGLE) {
      const p = coupUrgent(b, couleur);
      if (p) return p;
    }
    if (Math.random() < SUIT_LA_REGLE) {
      const p = coupDeMotif(b, couleur);
      if (p) return p;
    }
  }
  return coupAuHasard(b, couleur);
}

// Prendre la pierre qui vient d'être jouée, ou sauver sa propre chaîne.
function coupUrgent(b, couleur) {
  const p = b.dernier;
  if (b.cases[p] && b.enAtari(p)) {
    const l = b.derniereLiberte(p);
    if (b.legal(l, couleur)) return l;
  }
  for (let k = 0; k < 4; k++) {
    const q = p + b.directions[k];
    if (b.cases[q] !== couleur || !b.enAtari(q)) continue;
    for (const pierre of b.chaine(q)) {
      for (let j = 0; j < 4; j++) {
        const r = pierre + b.directions[j];
        if (b.cases[r] !== adverse(couleur) || !b.enAtari(r)) continue;
        const l = b.derniereLiberte(r);
        if (b.legal(l, couleur)) return l;
      }
    }
    const l = b.derniereLiberte(q);
    if (b.legal(l, couleur) && b.libertesApres(l, couleur, 2) >= 2) return l;
  }
  return 0;
}

// Répondre au contact du dernier coup, quand la forme s'y prête.
function coupDeMotif(b, couleur) {
  const l = b.largeur;
  const autour = [-l - 1, -l, -l + 1, -1, 1, l - 1, l, l + 1];
  const depart = (Math.random() * 8) | 0;
  for (let k = 0; k < 8; k++) {
    const q = b.dernier + autour[(k + depart) & 7];
    if (b.cases[q] !== VIDE || !estMotif(b, q)) continue;
    if (b.legal(q, couleur) && !b.oeil(q, couleur) && b.libertesApres(q, couleur, 2) >= 2) return q;
  }
  return 0;
}

function coupAuHasard(b, couleur) {
  const n = b.nbVides;
  if (!n) return PASSE;
  let secours = PASSE; // un coup qui se met en atari : seulement s'il n'y a rien d'autre
  let i = (Math.random() * n) | 0;
  for (let k = 0; k < n; k++, i = i + 1 === n ? 0 : i + 1) {
    const q = b.vides[i];
    if (b.oeil(q, couleur) || !b.legal(q, couleur)) continue;
    if (Math.random() < SUIT_LA_REGLE && b.libertesApres(q, couleur, 2) < 2) {
      secours = q;
      continue;
    }
    return q;
  }
  return secours;
}
