/* Solveur de capture : une chaîne peut-elle être prise, ou sauvée ? Il lit toutes les suites utiles. */
import { PASSE, VIDE, adverse } from "./plateau.js";

/* `prof` : nombre de coups lents (qui ne donnent pas atari) permis à l'attaquant.
   `toutesReponses` : le défenseur essaie tout le plateau. Faux : seulement les abords, plus vite, mais une défense
   éloignée est manquée. */
export class Capture {
  constructor(toutesReponses = true, maxNoeuds = 4e5) {
    this.toutesReponses = toutesReponses;
    this.maxNoeuds = maxNoeuds;
    this.noeuds = 0;
    this.memoire = new Map();
  }

  // Le coup qui capture la chaîne en t, l'attaquant ayant le trait ; 0 s'il n'y en a pas.
  attaque(b, t, prof, plis = 0) {
    const attaquant = adverse(b.cases[t]);
    const libertes = b.libertes(t, 4);
    if (libertes.length === 1) return b.legal(libertes[0], attaquant) ? libertes[0] : 0;
    if (libertes.length > 3 || prof <= 0 || plis > 60 || this.noeuds > this.maxNoeuds) return 0;
    const cle = b.cle() + b.ko + "," + prof;
    const connu = this.memoire.get(cle);
    if (connu !== undefined) return connu;
    let coup = 0;
    for (const p of this.#coupsAttaque(b, t, libertes)) {
      if (this.gagneApres(b, t, p, prof, plis)) {
        coup = p;
        break;
      }
    }
    this.memoire.set(cle, coup);
    return coup;
  }

  // L'attaquant capture-t-il la chaîne en t s'il commence par p ?
  gagneApres(b, t, p, prof, plis = 0) {
    const attaquant = adverse(b.cases[t]);
    if (!b.legal(p, attaquant)) return false;
    this.noeuds++;
    const apres = b.clone();
    apres.joue(p, attaquant);
    return apres.cases[t] === VIDE || this.defend(apres, t, prof - (apres.enAtari(t) ? 0 : 1), plis + 1) === 0;
  }

  // Le coup qui sauve la chaîne en t, le défenseur ayant le trait ; -1 si passer suffit, 0 si elle est perdue.
  defend(b, t, prof, plis = 0) {
    const defenseur = b.cases[t];
    if (prof < 0 || b.libertes(t, 4).length > 3) return -1;
    for (const p of this.#coupsDefense(b, t)) {
      if (!b.legal(p, defenseur, true)) continue;
      const apres = b.clone();
      apres.joue(p, defenseur);
      this.noeuds++;
      if (!this.attaque(apres, t, prof, plis + 1)) return p || -1;
    }
    return 0;
  }

  #coupsAttaque(b, t, libertes) {
    const coups = new Set(libertes);
    for (const l of libertes) for (const d of b.directions) if (b.cases[l + d] === VIDE) coups.add(l + d);
    for (const q of b.chaine(t)) {
      for (const d of b.directions) {
        if (b.cases[q + d] === adverse(b.cases[t])) for (const l of b.libertes(q + d, 3)) coups.add(l);
      }
    }
    return coups;
  }

  // Quand la chaîne est en atari, cette liste est complète.
  #coupsDefense(b, t) {
    const coups = new Set();
    const libertes = b.libertes(t);
    for (const q of b.chaine(t)) {
      for (const d of b.directions) {
        const r = q + d;
        if (b.cases[r] === adverse(b.cases[t]) && b.enAtari(r)) coups.add(b.derniereLiberte(r));
      }
    }
    for (const l of libertes) coups.add(l);
    if (libertes.length > 1) {
      for (const p of b.pointsVides()) {
        if (this.toutesReponses || libertes.some((l) => b.distance(l, p) <= 2)) coups.add(p);
      }
      coups.add(PASSE);
    }
    return coups;
  }
}
