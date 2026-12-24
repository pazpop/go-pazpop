import assert from "node:assert/strict";
import test from "node:test";
import { BLANC, NOIR } from "../web/js/moteur/plateau.js";
import { compte } from "../web/js/moteur/score.js";
import { lis, plateauDe } from "./aide.js";

test("une chaîne sans liberté est capturée d'un bloc", () => {
  const b = plateauDe(".XX..", "XOO..", ".XX..", ".....", ".....");
  assert.ok(b.enAtari(b.point(6)));
  assert.equal(b.joue(b.point(8), NOIR), 2);
  assert.deepEqual([b.cases[b.point(6)], b.cases[b.point(7)], b.prises[NOIR]], [0, 0, 2]);
});

test("le suicide est interdit, sauf s'il capture", () => {
  const entoure = plateauDe(".....", "..O..", ".O.O.", "..O..", ".....");
  assert.ok(!entoure.legal(entoure.point(12), NOIR));
  const capture = plateauDe(".OX..", "OX...", "X....", ".....", ".....");
  assert.ok(capture.legal(capture.point(0), NOIR));
  assert.equal(capture.joue(capture.point(0), NOIR), 2);
});

test("le ko interdit de reprendre tout de suite", () => {
  const b = plateauDe(".....", ".XO..", "XO.O.", ".XO..", ".....");
  b.joue(b.point(12), NOIR);
  assert.ok(!b.legal(b.point(11), BLANC));
  b.joue(b.point(4), BLANC);
  b.joue(b.point(24), NOIR);
  assert.ok(b.legal(b.point(11), BLANC));
});

test("le score compte les pierres, le territoire et retire les mortes", () => {
  const pierres = lis("..XO." + "O.XO." + "..XO." + "..XO." + "..XO.");
  const morts = pierres.map((_, i) => i === 5);
  const { noir, blanc } = compte(5, pierres, morts);
  assert.deepEqual([noir, blanc], [15, 10]);
  assert.equal(compte(5, pierres, null).noir, 5); // la pierre blanche rend le territoire neutre
});
