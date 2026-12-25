/* Les images successives d'un schéma de la page des règles, jouées par le moteur. Format : donnees/regles.js. */
import { ROUGE, VERT } from "./dessin.js";
import { Plateau } from "./moteur/plateau.js";
import { compte } from "./moteur/score.js";

const COULEURS = { X: 1, O: 2 };
const lisCoups = (texte = "") =>
  texte
    .split(" ")
    .filter(Boolean)
    .map(([lettre, x, y]) => ({ couleur: COULEURS[lettre], x: Number(x), y: Number(y) }));

/* Renvoie une image par coup, plus celle du départ : { n, pierres, dernier, marques, zones }, voir goban.js.
   Un coup qui ne respecte pas les règles, ou un coup « interdit » qui serait permis, lève une erreur. */
export function images({ d, coups, libertes, interdits, zones }) {
  const n = d.length;
  const b = Plateau.depuis(
    n,
    [...d.join("")].map((c) => COULEURS[c] ?? 0),
  );
  const marques = {};
  const image = (dernier = -1) => ({ n, pierres: b.pierres(), dernier, marques: { ...marques } });
  const liste = [image()];

  lisCoups(coups).forEach(({ couleur, x, y }, k) => {
    const i = y * n + x;
    if (!b.legal(b.point(i), couleur)) throw new Error(`coup ${k + 1} impossible`);
    b.joue(b.point(i), couleur);
    marques[i] = { l: k + 1 };
    for (const j of Object.keys(marques)) if (!b.cases[b.point(Number(j))]) delete marques[j];
    liste.push(image(i));
  });

  const fin = liste.at(-1);
  if (libertes) {
    const [x, y] = [...libertes].map(Number);
    for (const p of b.libertes(b.point(y * n + x))) fin.marques[b.indice(p)] = { c: VERT };
  }
  for (const { couleur, x, y } of lisCoups(interdits)) {
    const i = y * n + x;
    if (b.legal(b.point(i), couleur)) throw new Error("ce coup est permis");
    fin.marques[i] = { l: "×", c: ROUGE };
  }
  if (zones) fin.zones = compte(n, fin.pierres).qui.map((couleur) => [0, 1, -1][couleur]);
  return liste;
}
