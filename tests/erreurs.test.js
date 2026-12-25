import assert from "node:assert/strict";
import test from "node:test";
import { aRejouer, apresLeCoup, coupsARevoir, erreursARejouer, estBon, range } from "../web/js/partie/erreurs.js";
import { avance, cree } from "../web/js/partie/modele.js";

const avis = (d, m) => ({ g: 0.5, d, m });

test("la revue garde les trois erreurs les plus coûteuses, jamais un premier choix", () => {
  const coups = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const ana = { 0: avis(0.2, 40), 2: avis(0.4, 41), 4: avis(0.05, 42), 6: avis(0.3, 43), 8: avis(0.9, 8) };
  assert.deepEqual(coupsARevoir({ coups, ana }), [2, 6, 0]);
  assert.deepEqual(coupsARevoir({ coups, ana: { ...ana, 1: avis(0.5, 44) } }), [1, 2, 6]);
});

test("une erreur à rejouer donne la position d'avant le coup", () => {
  const partie = cree({ n: 9, niv: 0, coul: 1, hand: 0, coups: [40, 41, 0, 42, 50], ana: { 2: avis(0.3, 32) } });
  const [erreur] = erreursARejouer(partie);
  assert.equal(erreur.pierres.replaceAll(".", ""), "XO");
  assert.deepEqual([erreur.joue, erreur.m, erreur.dernier], [0, 32, 41]);
  const apres = apresLeCoup(erreur, 32);
  assert.deepEqual([apres.pierres[32], apres.trait, apres.pierres.filter(Boolean).length], [1, 2, 3]);
});

test("il n'y a rien à rejouer quand il fallait passer", () => {
  const partie = cree({ n: 9, niv: 0, coul: 1, hand: 0, coups: [40], ana: { 0: avis(0.5, -1) } });
  assert.equal(erreursARejouer(partie).length, 0);
});

test("la reprise d'un ko reste interdite dans la position rejouée", () => {
  // Un ko au centre : Noir prend (41), les deux joueurs passent leur tour ailleurs, Blanc reprend (40).
  const partie = cree({ n: 9, niv: 0, coul: 1, hand: 0 });
  for (const coup of [31, 32, 39, 42, 49, 50, 0, 40, 41]) avance(partie, coup);
  assert.equal(partie.positions[9].pierres[40], 0, "Noir a bien pris");
  for (const coup of [8, 72, 40]) avance(partie, coup);
  partie.ana = { 12: avis(0.3, 20) };
  avance(partie, 10);
  assert.equal(erreursARejouer(partie)[0].ko, 41);
});

test("un autre coup presque aussi bon est accepté", () => {
  assert.ok(estBon(0.6, 0.55));
  assert.ok(estBon(0.6, 0.9));
  assert.ok(!estBon(0.6, 0.45));
});

test("une erreur rejouée revient plus tard, puis disparaît une fois acquise", () => {
  const erreur = { coul: 1, pierres: "X.O", joue: 1, m: 2 };
  let liste = range([], erreur, false, 100);
  assert.equal(aRejouer(liste, 100).length, 1);
  liste = range(liste, erreur, true, 100);
  assert.equal(liste.length, 1);
  assert.equal(aRejouer(liste, 100).length, 0);
  assert.equal(aRejouer(liste, 101).length, 1);
  for (let essais = 0; liste.length; essais++) {
    assert.ok(essais < 5, "jamais acquise");
    liste = range(liste, erreur, true, liste[0].j);
  }
});

test("au-delà de 40 erreurs, les plus anciennes sont oubliées", () => {
  let liste = [];
  for (let i = 0; i < 45; i++) liste = range(liste, { coul: 1, pierres: `X${i}` }, false, 100);
  assert.deepEqual([liste.length, liste[0].pierres], [40, "X5"]);
});
