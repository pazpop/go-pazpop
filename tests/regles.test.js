import assert from "node:assert/strict";
import test from "node:test";
import { REGLES, STRATEGIES } from "../web/js/donnees/regles.js";
import { Capture } from "../web/js/moteur/capture.js";
import { Plateau } from "../web/js/moteur/plateau.js";
import { VieMort, zoneDe } from "../web/js/moteur/viemort.js";
import { bonsCoups, lis } from "./aide.js";
import { compte } from "../web/js/moteur/score.js";
import { images } from "../web/js/schema.js";

const FICHES = [...REGLES, ...STRATEGIES];
const fiche = (nom) => FICHES.find((f) => f.nom.fr === nom);
const depart = ({ d }) => Plateau.depuis(d.length, lis(d.join("")));
const nombre = (pierres, couleur) => pierres.filter((c) => c === couleur).length;
// Les pierres de cette couleur capturées pendant la suite.
const perdues = (f, couleur) => {
  const suite = images(f);
  const posees = (f.coups.match(couleur === 1 ? /X/g : /O/g) ?? []).length;
  return nombre(suite[0].pierres, couleur) + posees - nombre(suite.at(-1).pierres, couleur);
};
const verts = (f) => Object.values(images(f).at(-1).marques).filter(({ c, l }) => c && !l).length;

for (const f of FICHES) {
  test(`règles, « ${f.nom.fr} » : position possible, coups permis, interdits refusés`, () => {
    assert.ok(f.d.every((rang) => rang.length === f.d.length));
    assert.deepEqual(depart(f).pierres(), lis(f.d.join("")));
    images(f);
  });
}

test("règles : les nombres annoncés sont justes", () => {
  assert.equal(verts(fiche("Les pierres respirent")), 4);
  assert.equal(verts(fiche("Se donner la main")), 8);
  assert.equal(verts(fiche("Qui est en danger ?")), 3);
  assert.equal(perdues(fiche("Attraper"), 2), 1);
  const { noir, blanc } = compte(5, depart(fiche("La fin et les points")).pierres());
  assert.deepEqual([noir, blanc], [15, 10]);
});

test("stratégies : trois jardins de 4 trous, avec 4, 6 et 8 pierres", () => {
  const f = fiche("D'abord les coins");
  const { zones, pierres } = images(f)[0];
  assert.equal(nombre(pierres, 1), 4 + 6 + 8);
  assert.equal(zones.filter((z, i) => z === 1 && !pierres[i]).length, 3 * 4);
});

test("stratégies : le milieu fait vivre, et Blanc tue s'il y joue d'abord", () => {
  const f = fiche("Fais-toi deux yeux");
  assert.deepEqual(bonsCoups("vit", 5, lis(f.d.join("")), 3), [1]);
  const b = depart(f);
  assert.equal(b.indice(new VieMort(zoneDe(b, b.point(3))).tue(b, b.point(3))), 1);
});

test("stratégies : l'échelle, le filet et le retour capturent, même si Blanc se défend au mieux", () => {
  for (const [nom, cible, prises, prof] of [
    ["L'échelle", 30, 10, 2],
    ["Le filet", 30, 4, 3],
    ["Donner un peu pour prendre beaucoup", 44, 5, 2],
  ]) {
    const f = fiche(nom);
    const b = depart(f);
    const [, x, y] = f.coups;
    const premier = b.point(Number(y) * b.n + Number(x));
    assert.ok(new Capture(true).gagneApres(b, b.point(cible), premier, prof), nom);
    assert.equal(perdues(f, 2), prises, nom);
  }
});

test("stratégies : la pierre perdue l'est vraiment, et courir en perd 4", () => {
  const f = fiche("Lâche une pierre perdue");
  const b = depart(f);
  assert.equal(new Capture(true).defend(b, b.point(21), 2), 0);
  assert.equal(perdues(f, 1), 4);
});
