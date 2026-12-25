import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { LECONS, LEXIQUE } from "../web/js/donnees/lecons.js";
import { REGLES, STRATEGIES } from "../web/js/donnees/regles.js";
import { NIVEAUX } from "../web/js/partie/modele.js";
import { SERIES } from "../web/js/donnees/problemes.js";
import { TEXTES } from "../web/js/i18n.js";
import { ACCUEIL } from "../web/js/textes/accueil.js";
import { COMMUN } from "../web/js/textes/commun.js";
import { EXERCICES } from "../web/js/textes/exercices.js";
import { PARTIE } from "../web/js/textes/partie.js";

const WEB = new URL("../web/", import.meta.url);
const forme = (texte) => (Array.isArray(texte) ? `liste de ${texte.length}` : typeof texte);

function verifie(nom, texte) {
  assert.deepEqual(Object.keys(texte), ["fr", "en"], nom);
  assert.equal(forme(texte.fr), forme(texte.en), nom);
  assert.ok(texte.fr.length && texte.en.length, `${nom} : vide`);
  if (nom !== "autreLangue") assert.doesNotMatch(String(texte.en), /[àâçéèêëîïôûùœ]/i, `${nom} : reste du français`);
}

test("chaque texte de l'interface existe dans les deux langues", () => {
  for (const [cle, texte] of Object.entries(TEXTES)) verifie(cle, texte);
  const cles = [ACCUEIL, COMMUN, EXERCICES, PARTIE].flatMap(Object.keys);
  assert.equal(new Set(cles).size, cles.length, "une clé est écrite dans deux fichiers");
});

test("chaque texte des leçons existe dans les deux langues", () => {
  for (const { nom, e } of LECONS) {
    verifie(nom.fr, nom);
    for (const { t, ok, ch } of e) for (const texte of [t, ok, ch]) if (texte) verifie(texte.fr, texte);
  }
  verifie("lexique", LEXIQUE);
});

test("chaque texte des règles existe dans les deux langues", () => {
  for (const { nom, texte } of [...REGLES, ...STRATEGIES]) {
    verifie(nom.fr, nom);
    verifie(nom.fr, texte);
  }
});

test("chaque clé demandée existe, chaque clé existante sert", () => {
  const code = readdirSync(WEB, { recursive: true })
    .filter((f) => /\.(js|html)$/.test(f) && !/js.(textes|donnees)/.test(f))
    .map((f) => readFileSync(new URL(f.replaceAll("\\", "/"), WEB), "utf8"))
    .join("\n");
  const demandees = new Set(
    [...code.matchAll(/\bt\("([\w-]+)"/g), ...code.matchAll(/data-t(?:-aria)?="(\w+)"/g)].map((m) => m[1]),
  );
  for (const cle of demandees) assert.ok(TEXTES[cle], `clé inconnue : ${cle}`);
  const calculees = [
    ...SERIES.flatMap(({ id, l }) => [`nomSerie_${id}`, `but_${id}`, ...l.map(({ t, th }) => `bravo_${th ?? t}`)]),
    ...NIVEAUX.map((_, i) => `niveau_${i}`),
    ...[9, 13, 19].map((n) => `taille_${n}`),
  ];
  for (const cle of calculees) assert.ok(TEXTES[cle], `clé inconnue : ${cle}`);
  for (const cle of Object.keys(TEXTES))
    assert.ok(calculees.includes(cle) || code.includes(`"${cle}"`), `clé inutile : ${cle}`);
});
