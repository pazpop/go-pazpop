import assert from "node:assert/strict";
import test from "node:test";
import { bonsCoups, lis } from "./aide.js";
import { LECONS } from "../web/js/donnees/lecons.js";
import { NOIR, Plateau } from "../web/js/moteur/plateau.js";

LECONS.forEach(({ nom, e }, li) =>
  e.forEach((etape, ei) =>
    test(`leçon ${li + 1}.${ei + 1} (${nom.fr}) : position possible, réponse juste`, () => {
      const n = etape.d.length;
      const symboles = etape.d.join("");
      const pierres = lis(symboles);
      const b = Plateau.depuis(n, pierres);
      assert.ok(
        etape.d.every((rang) => rang.length === n),
        "plateau non carré",
      );
      assert.deepEqual(b.pierres(), pierres, "position impossible");
      const buts = [...symboles].flatMap((c, i) => (c === "a" ? [i] : []));
      if (etape.k === "points") assert.ok(buts.length);
      if (etape.k === "quiz") assert.ok(etape.b < etape.ch.fr.length);
      if (etape.k === "joue" && !etape.libre && !etape.coin) {
        assert.ok(buts.length && buts.every((i) => b.legal(b.point(i), NOIR)));
      }
      if (etape.k === "solve") {
        assert.ok(bonsCoups(etape.mode, n, pierres, symboles.search(/[xo]/), etape.prof).length);
      }
    }),
  ),
);
