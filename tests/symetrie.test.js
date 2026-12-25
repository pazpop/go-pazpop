import assert from "node:assert/strict";
import test from "node:test";
import { SENS, tournePlateau, tournePoint } from "../web/js/symetrie.js";
import { bonsCoups, lis } from "./aide.js";
import { SERIES } from "../web/js/donnees/problemes.js";

test("les huit sens donnent huit images différentes, le premier l'originale", () => {
  const points = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const images = Array.from({ length: SENS }, (_, sens) => tournePlateau(points, 3, sens).join(""));
  assert.equal(images[0], "123456789");
  assert.equal(new Set(images).size, SENS);
  assert.ok(images.every((image) => image[4] === "5"));
});

for (const { id, l } of SERIES) {
  test(`série ${id} : un problème tourné garde sa solution, tournée elle aussi`, () => {
    l.forEach(({ t, n, p, c, s }, i) => {
      for (let sens = 1; sens < SENS; sens++) {
        const bons = bonsCoups(t, n, tournePlateau(lis(p), n, sens), tournePoint(c, n, sens));
        assert.deepEqual(bons, [tournePoint(s, n, sens)], `problème ${i + 1}, sens ${sens}`);
      }
    });
  });
}
