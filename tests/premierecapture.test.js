import assert from "node:assert/strict";
import test from "node:test";
import { BLANC, NOIR, Plateau } from "../web/js/moteur/plateau.js";
import { LECONS } from "../web/js/donnees/lecons.js";
import { coupPremiereCapture } from "../web/js/moteur/premierecapture.js";
import { lis, plateauDe } from "./aide.js";

const voitTout = () => 0.99;
const oublie = () => 0;

test("l'adversaire capture dès qu'il peut", () => {
  const b = plateauDe(".....", "..O..", ".OX..", "..O..", ".....");
  assert.equal(b.indice(coupPremiereCapture(b, oublie)), 13);
});

test("il sauve sa pierre en atari, sauf quand il l'oublie", () => {
  const rangs = [".......", ".......", "..X....", ".XO....", "..X....", ".......", "......."];
  assert.equal(plateauDe(...rangs).indice(coupPremiereCapture(plateauDe(...rangs), voitTout)), 24);
  assert.notEqual(plateauDe(...rangs).indice(coupPremiereCapture(plateauDe(...rangs), oublie)), 24);
});

test("la mini-partie de la leçon finit toujours par une capture", () => {
  const { d } = LECONS.flatMap(({ e }) => e).find(({ k }) => k === "capture");
  for (let partie = 0; partie < 200; partie++) {
    const b = Plateau.depuis(d.length, lis(d.join("")));
    let prises = 0;
    for (let tour = 0; !prises; tour++) {
      assert.ok(tour < 81, "partie sans fin");
      const permis = b.pointsVides().filter((p) => b.legal(p, NOIR));
      prises = b.joue(permis[Math.floor(Math.random() * permis.length)], NOIR);
      if (prises) break;
      const reponse = coupPremiereCapture(b);
      assert.ok(reponse && b.legal(reponse, BLANC), "coup interdit");
      prises = b.joue(reponse, BLANC);
    }
  }
});
