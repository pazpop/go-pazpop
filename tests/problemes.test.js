import assert from "node:assert/strict";
import test from "node:test";
import { bonsCoups, lis } from "./aide.js";
import { SERIES } from "../web/js/donnees/problemes.js";

for (const { id, l } of SERIES) {
  test(`série ${id} : une seule solution par problème, sans doublon`, () => {
    l.forEach(({ t, n, p, c, s }, i) => assert.deepEqual(bonsCoups(t, n, lis(p), c), [s], `problème ${i + 1}`));
    assert.equal(new Set(l.map(({ p }) => p)).size, l.length);
  });
}
