import assert from "node:assert/strict";
import test from "node:test";
import { NIVEAUX } from "../web/js/partie/modele.js";
import { coupIA } from "../web/js/moteur/ia.js";
import { lis } from "./aide.js";

const question = { ko: -1, dernier: -1, komi: 6.5, sims: 400 };

test("l'IA capture quand la partie en dépend", () => {
  // Trois pierres blanches en atari : prises, Noir gagne ; reliées au mur blanc en 41, il perd.
  const mur = Array(3).fill("....XO...");
  const pierres = lis([...mur, "..XXXO...", ".XOOO.O..", "..XXXO...", ...mur].join(""));
  assert.equal(coupIA({ ...question, n: 9, pierres, trait: 1 }), 41);
});

test("l'IA passe quand le joueur passe et que tout est réglé", () => {
  const pierres = lis("..X.XO.O.".repeat(9));
  assert.equal(coupIA({ ...question, n: 9, pierres, trait: 1, dernierPasse: true }), -1);
});

test("au premier niveau aussi, l'IA passe quand le joueur passe et que tout est réglé", () => {
  const pierres = lis("..X.XO.O.".repeat(9));
  const { sims, erreur } = NIVEAUX[0];
  for (let k = 0; k < 20; k++) {
    assert.equal(coupIA({ ...question, n: 9, pierres, trait: 2, sims, erreur, dernierPasse: true }), -1);
  }
});
