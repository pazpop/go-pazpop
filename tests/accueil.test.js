import assert from "node:assert/strict";
import test from "node:test";
import { ESSAIS } from "../web/js/donnees/accueil.js";
import { NOIR } from "../web/js/moteur/plateau.js";
import { plateauDe } from "./aide.js";

// Ishi annonce une pierre, puis « huit pierres d'un coup », et un seul dernier trou.
test("accueil : chaque capture proposée prend bien ce qu'Ishi annonce", () => {
  const prises = ESSAIS.map(({ d, but }) => {
    const b = plateauDe(...d);
    const blanches = b.pierres().flatMap((c, i) => (c === 2 ? [b.point(i)] : []));
    assert.deepEqual([...b.libertes(blanches[0])], [b.point(but)]);
    return b.joue(b.point(but), NOIR);
  });
  assert.deepEqual(prises, [1, 8]);
});
