import assert from "node:assert/strict";
import test from "node:test";
import { estReglee, indecis, memePartage } from "../web/js/moteur/fin.js";
import { groupesMorts } from "../web/js/moteur/morts.js";
import { lis } from "./aide.js";

const PLEIN = Array(9).fill(1);

test("la partie est réglée quand chaque point est acquis, sur un plateau assez rempli", () => {
  assert.ok(estReglee(PLEIN, Array(9).fill(0.95)));
  assert.ok(!estReglee(PLEIN, [...Array(8).fill(0.95), 0.7]));
  assert.ok(!estReglee([1, ...Array(8).fill(0)], Array(9).fill(0.95)));
  assert.deepEqual(indecis([0.9, -0.2, -0.9, 0.59]), [1, 3]);
});

test("un groupe qui change de camp selon qui joue n'est pas réglé", () => {
  assert.ok(memePartage([0.9, -0.9], [0.85, -1]));
  assert.ok(!memePartage([0.9, -0.9], [-0.9, -0.9]));
});

// Les raisons données pour les pierres blanches marquées « o » (« x » pour les noires).
function raisons(...rangs) {
  const texte = rangs.join("");
  const morts = [...texte].map((c) => c === "x" || c === "o");
  return groupesMorts({ n: rangs.length, pierres: lis(texte), morts }).map((g) => [
    g.pierres.length,
    g.couleur,
    g.raison,
  ]);
}

test("pierre morte en atari, sans aucun coup pour la sauver", () => {
  assert.deepEqual(raisons("oX...", ".X...", "XX...", ".....", "....."), [[1, 2, "atari"]]);
});

test("groupe enfermé sans place pour deux yeux", () => {
  const [[, couleur, raison]] = raisons(".o.X...", "ooXX...", ".X.....", "XX.....", ".......", ".......", ".......");
  assert.equal(couleur, 2);
  assert.ok(["prise", "yeux"].includes(raison), raison);
});

test("un groupe vivant marqué mort par le joueur n'est jamais déclaré prouvé", () => {
  assert.deepEqual(raisons(".o.oX", "ooooX", "XXXXX", ".....", "....."), [[6, 2, "estime"]]);
});

test("une pierre libre au milieu du plateau n'est pas prouvée morte", () => {
  assert.deepEqual(raisons(".......", ".......", ".......", "...o...", ".......", ".......", "......."), [
    [1, 2, "estime"],
  ]);
});

test("deux groupes séparés sont expliqués un par un", () => {
  assert.equal(raisons("oX.Xo", ".X.X.", "XX.XX", ".....", ".....").length, 2);
});
