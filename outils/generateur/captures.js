/* Problèmes de capture et de sauvetage, trouvés dans des parties que l'IA joue contre elle-même. */
import { BLANC, NOIR, Plateau } from "../../web/js/moteur/plateau.js";
import { inverse, texte } from "./position.js";
import { Capture } from "../../web/js/moteur/capture.js";
import { coupIA } from "../../web/js/moteur/ia.js";

const N = 9;
const QUOTA_PRISES = [12, 26, 26]; // atari, poursuite, filets et sacrifices
const QUOTA_SAUVETAGES = 26;
const COUPS_PAR_PARTIE = 50;
const DUREE_MAX = 300_000; // ms : au-delà, on garde ce qu'on a

export function genereCaptures() {
  const trouves = { prises: [[], [], []], sauvetages: [] };
  const fin = Date.now() + DUREE_MAX;
  for (let partie = 0; Date.now() < fin && !complet(trouves); partie++) {
    const b = new Plateau(N);
    let trait = NOIR;
    for (let coup = 0; coup < COUPS_PAR_PARTIE; coup++) {
      const question = { n: N, pierres: b.pierres(), ko: b.indice(b.ko), dernier: b.indice(b.dernier), trait };
      const i = coupIA({ ...question, komi: 6.5, sims: 150, erreur: 0.12 });
      if (i < 0) break;
      b.joue(b.point(i), trait);
      trait = 3 - trait;
      if (coup > 12 && !b.ko && coup % 2 === partie % 2) examine(b.pierres(), partie, trouves);
    }
  }
  const sansPartie = (liste) => liste.map(({ probleme }) => probleme);
  return { prises: trouves.prises.map(sansPartie), sauvetages: sansPartie(trouves.sauvetages) };
}

const complet = ({ prises, sauvetages }) =>
  prises.every((l, i) => l.length >= QUOTA_PRISES[i]) && sauvetages.length >= QUOTA_SAUVETAGES;

// Cherche un problème sur chaque chaîne faible, dans la position et avec les couleurs inversées.
function examine(pierres, partie, { prises, sauvetages }) {
  for (const position of [pierres, inverse(pierres)]) {
    const b = Plateau.depuis(N, position);
    const vues = new Set();
    for (let i = 0; i < N * N; i++) {
      const t = b.point(i);
      if (!b.cases[t] || vues.has(b.tete[t])) continue;
      vues.add(b.tete[t]);
      if (b.libertes(t, 4).length > 3) continue;
      const ajoute = (liste, bon, th) => {
        const probleme = {
          t: b.cases[t] === BLANC ? "prend" : "sauve",
          n: N,
          p: texte(position),
          c: i,
          s: b.indice(bon),
          th,
        };
        liste.push({ partie, probleme });
      };
      if (b.cases[t] === BLANC) cherchePrise(b, t, partie, prises, ajoute);
      else chercheSauvetage(b, t, partie, sauvetages, ajoute);
    }
  }
}

// Un seul problème de chaque sorte par partie, pour varier.
const dejaPris = (liste, partie) => liste.some((x) => x.partie === partie);

function cherchePrise(b, t, partie, prises, ajoute) {
  const enAtari = b.libertes(t, 4).length === 1;
  if (enAtari && (prises[0].length >= QUOTA_PRISES[0] || b.taille(t) < 3)) return;
  const solveur = new Capture(true, 6e4);
  if (!solveur.attaque(b, t, 2)) return;
  const bons = b.pointsVides().filter((p) => solveur.gagneApres(b, t, p, 2));
  if (solveur.noeuds > solveur.maxNoeuds || bons.length !== 1) return;

  const [bon] = bons;
  const apres = b.clone();
  apres.joue(bon, NOIR);
  const sacrifice = apres.cases[bon] && apres.enAtari(bon);
  const filet = apres.cases[t] && apres.libertes(t).length > 1;
  const niveau = enAtari ? 0 : sacrifice || filet ? 2 : 1;
  if (prises[niveau].length >= QUOTA_PRISES[niveau] || dejaPris(prises[niveau], partie)) return;

  // Aucun autre coup ne doit marcher, même en lisant plus loin.
  const plusLoin = new Capture(false, 1.5e5);
  if (b.pointsVides().some((p) => p !== bon && plusLoin.gagneApres(b, t, p, 3))) return;
  if (plusLoin.noeuds > plusLoin.maxNoeuds) return;
  if (niveau === 1 && b.taille(t) < 2) return;
  ajoute(prises[niveau], bon, enAtari ? "capture" : sacrifice ? "sacrifice" : filet ? "filet" : "poursuite");
}

function chercheSauvetage(b, t, partie, sauvetages, ajoute) {
  if (sauvetages.length >= QUOTA_SAUVETAGES || b.taille(t) < 2) return;
  const solveur = new Capture(true, 1.5e5);
  if (!solveur.attaque(b, t, 1)) return;
  const bons = b.pointsVides().filter((p) => {
    if (!b.legal(p, NOIR)) return false;
    const apres = b.clone();
    apres.joue(p, NOIR);
    return !solveur.attaque(apres, t, 2);
  });
  if (solveur.noeuds > solveur.maxNoeuds || bons.length !== 1 || dejaPris(sauvetages, partie)) return;
  ajoute(sauvetages, bons[0], b.clone().joue(bons[0], NOIR) ? "contre-prise" : "fuite");
}
