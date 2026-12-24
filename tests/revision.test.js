import assert from "node:assert/strict";
import test from "node:test";
import { nouvelleNote } from "../web/js/revision.js";

test("chaque réussite à la date prévue allonge le délai", () => {
  let note;
  let jour = 100;
  for (const delai of [1, 3, 7, 16, 35, 35]) {
    note = nouvelleNote(note, true, jour);
    assert.equal(note.j - jour, delai);
    jour = note.j;
  }
});

test("refaire un problème en avance ne change pas son délai", () => {
  const note = nouvelleNote(undefined, true, 100);
  assert.deepEqual(nouvelleNote(note, true, 100), note);
});

test("un problème raté est à revoir le jour même", () => {
  assert.deepEqual(nouvelleNote({ b: 4, j: 120 }, false, 100), { b: 0, j: 100 });
  assert.deepEqual(nouvelleNote({ b: 0, j: 100 }, true, 100), { b: 1, j: 101 });
});
