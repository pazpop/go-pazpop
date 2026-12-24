/* Génère web/js/donnees/problemes.js : des positions gardées seulement si le solveur prouve qu'il existe
   UN SEUL bon premier coup. Le même numéro de série redonne les mêmes problèmes (2 minutes environ).
   Usage : node outils/genere-problemes.js [numéro de série, 7 par défaut] */
import { writeFileSync } from "node:fs";
import { genereCaptures } from "./generateur/captures.js";
import { genereVieMort } from "./generateur/viemort.js";

const SORTIE = new URL("../web/js/donnees/problemes.js", import.meta.url);

semeHasard(Number(process.argv[2]) || 7);
const { prises, sauvetages } = genereCaptures();
const { vit, tue } = genereVieMort();
const series = [
  { id: "prend1", nom: "Capturer : une chaîne en atari", but: "Capture la chaîne marquée.", l: prises[0] },
  {
    id: "prend2",
    nom: "Capturer : la poursuite",
    but: "Capture la chaîne marquée, même si elle fuit.",
    l: prises[1],
  },
  {
    id: "prend3",
    nom: "Capturer : filets et sacrifices",
    but: "Capture la chaîne marquée. L'atari direct ne suffit pas toujours.",
    l: prises[2],
  },
  { id: "sauve", nom: "Sauver ses pierres", but: "Sauve ta chaîne marquée.", l: sauvetages },
  { id: "vit", nom: "Vivre : faire deux yeux", but: "Fais vivre ton groupe marqué.", l: vit },
  { id: "tue", nom: "Tuer : empêcher deux yeux", but: "Tue le groupe blanc marqué.", l: tue },
];
writeFileSync(SORTIE, fichier(series));
for (const { id, l } of series) console.log(id, l.length);

// Un hasard reproductible (mulberry32) à la place de celui de Node.
function semeHasard(etat) {
  Math.random = () => {
    etat = (etat + 0x6d2b79f5) | 0;
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fichier(series) {
  const blocs = series.map(({ id, nom, but, l }) => {
    const problemes = l.map((x) => JSON.stringify(x)).join(",\n");
    return `{id:${JSON.stringify(id)},nom:${JSON.stringify(nom)},but:${JSON.stringify(but)},l:[\n${problemes}\n]}`;
  });
  return `/* Généré par outils/genere-problemes.js ; chaque solution est unique et prouvée par le solveur.
   t type, n taille, p pierres (X noir, O blanc), c chaîne visée, s solution, th thème */
export const SERIES = [\n${blocs.join(",\n")}\n];\n`;
}
