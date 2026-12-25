import assert from "node:assert/strict";
import test from "node:test";
import { BLANC, NOIR, Plateau, VIDE } from "../web/js/moteur/plateau.js";
import { VieMort, zoneDe } from "../web/js/moteur/viemort.js";
import { SERIES } from "../web/js/donnees/problemes.js";
import { lis } from "./aide.js";
import { suite } from "../web/js/moteur/suite.js";

const PROF = 2;
const FINS = { prend: "echappe", sauve: "capture", vit: "capture", tue: "yeux" };

// Une seule solution par problème (vérifié dans problemes.test.js) : tout autre coup est une erreur.
for (const { id, l } of SERIES) {
  test(`série ${id} : la suite d'une erreur va jusqu'à sa conclusion`, () => {
    l.forEach(({ t: mode, n, p, c, s }, numero) => {
      const depart = Plateau.depuis(n, lis(p));
      const cible = depart.point(c);
      const vieMort = mode === "vit" || mode === "tue" ? new VieMort(zoneDe(depart, cible)) : null;
      const erreurs = depart.pointsVides().filter((q) => depart.indice(q) !== s && depart.legal(q, NOIR));
      for (const q of erreurs.filter((_, i) => i % 15 === numero % 15)) {
        const b = depart.clone();
        b.joue(q, NOIR);
        const lecture = PROF - (mode === "prend" && !b.enAtari(cible) ? 1 : 0);
        const { coups, b: apres, fin } = suite(mode, b, cible, lecture, vieMort);
        const ici = `problème ${numero + 1}, erreur en ${depart.indice(q)}`;
        assert.equal(fin, FINS[mode], ici);
        assert.ok(coups.length && coups[0].couleur === BLANC, ici);
        for (const { p: coup, couleur } of coups) {
          assert.ok(b.legal(coup, couleur), `${ici} : coup interdit`);
          b.joue(coup, couleur);
        }
        assert.deepEqual(b.pierres(), apres.pierres(), ici);
        assert.equal(b.cases[cible] === VIDE, fin === "capture", ici);
        if (fin === "echappe") assert.ok(b.libertes(cible).length > 1, `${ici} : encore en atari`);
        if (fin === "yeux") {
          const yeux = vieMort.zone.filter((x) => b.cases[x] === VIDE);
          assert.ok(yeux.length >= 2 && yeux.every((x) => !b.legal(x, NOIR, true)), `${ici} : pas deux yeux`);
        }
      }
    });
  });
}
