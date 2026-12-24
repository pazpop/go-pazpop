/* Solveur de vie et mort : un groupe enfermé peut-il faire deux yeux ? Il lit tous les coups de sa zone. */
import { BORD, PASSE, VIDE, adverse } from "./plateau.js";

const MAX_NOEUDS = 3e5;
const MAX_COUPS = 40;

export class VieMort {
  constructor(zone) {
    this.zone = zone;
    this.memoire = new Map();
    this.ko = false; // vrai si un ko a été rencontré : le résultat dépend alors du reste du plateau
    this.noeuds = 0;
  }

  // Le coup qui tue le groupe en t, l'attaquant ayant le trait ; 0 s'il n'y en a pas.
  // `deja` : les positions déjà vues dans cette suite, qu'il est interdit de recréer.
  tue(b, t, deja = [b.cle()]) {
    const cle = "T" + b.cle() + b.ko;
    const connu = this.memoire.get(cle);
    if (connu !== undefined) return connu;
    let coup = 0;
    if (deja.length < MAX_COUPS && this.noeuds < MAX_NOEUDS) {
      for (const p of this.zone) {
        const apres = this.joue(b, p, adverse(b.cases[t]), deja);
        if (!apres) continue;
        if (apres.cases[t] === VIDE || !this.vit(apres, t, deja.concat(apres.cle()))) {
          coup = p;
          break;
        }
      }
    }
    this.memoire.set(cle, coup);
    return coup;
  }

  // Le coup qui fait vivre le groupe en t, le défenseur ayant le trait ; -1 si passer suffit, 0 s'il est mort.
  vit(b, t, deja = [b.cle()]) {
    const cle = "V" + b.cle() + b.ko;
    const connu = this.memoire.get(cle);
    if (connu !== undefined) return connu;
    let coup = 0;
    for (const p of [...this.zone, PASSE]) {
      const apres = this.joue(b, p, b.cases[t], deja);
      if (!apres) continue;
      if (!this.tue(apres, t, p === PASSE ? deja : deja.concat(apres.cle()))) {
        coup = p || -1;
        break;
      }
    }
    this.memoire.set(cle, coup);
    return coup;
  }

  // Le plateau après ce coup, ou null s'il est interdit.
  joue(b, p, couleur, deja) {
    if (!b.legal(p, couleur, true)) return null;
    if (p !== PASSE && p === b.ko) {
      this.ko = true;
      return null;
    }
    const apres = b.clone();
    apres.joue(p, couleur);
    this.noeuds++;
    if (p !== PASSE && deja.includes(apres.cle())) {
      this.ko = true;
      return null;
    }
    return apres;
  }
}

// Les espaces enfermés par la chaîne en t (vides et pierres adverses), sans traverser ses alliées.
// Un espace de plus de 9 points est l'extérieur.
export function zoneDe(b, t) {
  const defenseur = b.cases[t];
  const zone = new Set();
  const vus = new Set();
  for (const q of b.chaine(t)) {
    for (const d of b.directions) {
      const depart = q + d;
      if (b.cases[depart] !== VIDE || vus.has(depart)) continue;
      const espace = [depart];
      vus.add(depart);
      for (const point of espace) {
        for (const e of b.directions) {
          const r = point + e;
          if (b.cases[r] === BORD || b.cases[r] === defenseur || vus.has(r)) continue;
          vus.add(r);
          espace.push(r);
        }
      }
      if (espace.length <= 9) espace.forEach((p) => zone.add(p));
    }
  }
  return [...zone];
}
