import assert from "node:assert/strict";
import test from "node:test";
import * as m from "../web/js/partie/modele.js";

const REGLAGES = { n: 9, niv: 0, coul: 1, hand: 0 };
const joue = (partie, ...coups) => coups.forEach((c) => m.avance(partie, c));

test("une partie gardée reprend à l'identique", () => {
  const partie = m.cree({ ...REGLAGES, hand: 2 });
  joue(partie, 40, 41, -1);
  assert.deepEqual(m.cree(JSON.parse(JSON.stringify(m.resume(partie)))).positions, partie.positions);
  assert.equal(partie.komi, 0.5);
});

test("annuler ramène au tour du joueur et oublie les avis suivants", () => {
  const partie = m.cree(REGLAGES);
  joue(partie, 40, 41, 42, 43);
  partie.ana = { 0: {}, 2: {} };
  m.annuleDernier(partie);
  assert.deepEqual([partie.coups, partie.positions.length, Object.keys(partie.ana)], [[40, 41], 3, ["0"]]);
});

test("le premier coup de l'IA ne s'annule pas", () => {
  const partie = m.cree({ ...REGLAGES, coul: 2 });
  joue(partie, 40);
  assert.ok(!m.peutAnnuler(partie));
  joue(partie, 41);
  assert.ok(m.peutAnnuler(partie));
});

test("reprendre après deux passes n'annule que la passe du joueur", () => {
  const partie = m.cree(REGLAGES);
  joue(partie, 40, 41, 42, -1, -1);
  assert.ok(m.deuxPasses(partie));
  m.reprend(partie);
  assert.deepEqual([partie.coups, m.position(partie).trait], [[40, 41, 42, -1], 1]);
});

test("reprendre quand l'IA a passé en dernier rend la main au joueur", () => {
  const partie = m.cree(REGLAGES);
  joue(partie, 40, 41, -1, -1);
  m.reprend(partie);
  assert.deepEqual([partie.coups, m.position(partie).trait], [[40, 41], 1]);
});

test("le superko interdit de recréer une position déjà vue", () => {
  const partie = m.cree(REGLAGES);
  joue(partie, 40, 41);
  assert.deepEqual(m.interdits(partie), []);
  // On fait comme si la position après un coup noir en 42 avait déjà existé.
  partie.positions[0].pierres = m.position(partie).pierres.with(42, 1);
  assert.deepEqual(m.interdits(partie), [42]);
});

test("le résultat tient compte du komi", () => {
  const partie = m.cree(REGLAGES);
  joue(partie, 40);
  partie.morts = Array(81).fill(false);
  m.termine(partie);
  assert.deepEqual([partie.etat, partie.resultat], ["fini", { ecart: 74.5 }]);
});

test("l'export SGF contient les pierres d'avance, les coups et les passes", () => {
  const partie = m.cree({ ...REGLAGES, hand: 2 });
  joue(partie, 40, -1);
  assert.match(m.sgf(partie), /SZ\[9\]KM\[0\.5\].*HA\[2\]AB\[gc\]\[cg\];W\[ee\];B\[\]\)$/);
});
