/* Problèmes de vie et mort : des espaces d'yeux tirés au hasard dans un coin ou au bord d'un plateau 7 × 7. */
import { BLANC, NOIR, Plateau, VIDE } from "../../web/js/moteur/plateau.js";
import { VieMort, zoneDe } from "../../web/js/moteur/viemort.js";
import { inverse, texte } from "./position.js";
import { voisins } from "../../web/js/moteur/score.js";

const N = 7;
const QUOTA = 26;
const DUREE_MAX = 150_000; // ms : au-delà, on garde ce qu'on a

export function genereVieMort() {
  const trouves = { vit: [], tue: [] };
  const formes = new Set();
  const fin = Date.now() + DUREE_MAX;
  while (Date.now() < fin && (trouves.vit.length < QUOTA || trouves.tue.length < QUOTA)) {
    const { position, espace } = tire();
    const cible = position.indexOf(NOIR);
    if (cible < 0 || !estPropre(position, espace, cible)) continue;
    for (const mode of ["vit", "tue"]) {
      if (trouves[mode].length >= QUOTA) continue;
      if (formes.has(mode + texte(position)) || formes.has(mode + texte(transpose(position)))) continue;
      const bon = seulBonCoup(position, cible, mode);
      if (bon === null) continue;
      formes.add(mode + texte(position));
      // Le joueur a toujours Noir : on inverse les couleurs quand il doit tuer.
      const p = texte(mode === "vit" ? position : inverse(position));
      trouves[mode].push({ vides: videsDeLaZone(position, cible), probleme: { t: mode, n: N, p, c: cible, s: bon } });
    }
  }
  // Du plus petit espace au plus grand, donc du plus facile au plus difficile.
  const range = (liste) => liste.sort((a, b) => a.vides - b.vides).map(({ probleme }) => probleme);
  return { vit: range(trouves.vit), tue: range(trouves.tue) };
}

const auHasard = (liste) => liste[(Math.random() * liste.length) | 0];
const transpose = (position) => position.map((_, i) => position[(i % N) * N + ((i / N) | 0)]);

// Les 8 points autour de i.
function autour(i) {
  const x = i % N;
  const y = (i / N) | 0;
  const points = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const dedans = x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N;
      if ((dx || dy) && dedans) points.push((y + dy) * N + x + dx);
    }
  }
  return points;
}

// Un espace de 3 à 7 points, entouré de Noir, lui-même entouré de Blanc.
function tire() {
  const taille = 3 + ((Math.random() * 5) | 0);
  const espace = [Math.random() < 0.7 ? 0 : 2];
  while (espace.length < taille) {
    const depart = auHasard(espace);
    const suite = voisins(depart, N).filter((j) => !espace.includes(j) && j % N < 5 && j < 28);
    if (suite.length) espace.push(auHasard(suite));
  }
  const position = Array(N * N).fill(VIDE);
  const dehors = (j) => !espace.includes(j) && position[j] === VIDE;
  for (const i of espace) for (const j of voisins(i, N)) if (dehors(j)) position[j] = NOIR;
  for (const i of espace) for (const j of autour(i)) if (dehors(j) && Math.random() < 0.55) position[j] = NOIR;
  for (let i = 0; i < N * N; i++) {
    if (position[i] === NOIR) for (const j of voisins(i, N)) if (dehors(j)) position[j] = BLANC;
  }
  // Quelques pierres déjà posées dans l'espace.
  for (const i of espace) if (Math.random() < 0.22) position[i] = Math.random() < 0.75 ? BLANC : NOIR;
  return { position, espace };
}

function estPropre(position, espace, cible) {
  const b = Plateau.depuis(N, position);
  const points = position.map((_, i) => i);
  if (points.some((i) => position[i] && b.cases[b.point(i)] !== position[i])) return false; // position impossible
  const mur = points.filter((i) => position[i] === NOIR && !espace.includes(i));
  if (new Set(mur.map((i) => b.tete[b.point(i)])).size !== 1) return false; // le mur noir doit être d'un seul bloc
  const blanches = points.filter((i) => position[i] === BLANC);
  if (blanches.some((i) => !b.libertes(b.point(i)).length)) return false;
  const zone = zoneDe(b, b.point(cible));
  if (zone.length < 3 || zone.length > 8) return false;
  // Le mur blanc doit respirer dehors, sans quoi Noir pourrait le capturer.
  const respire = (i) => b.libertes(b.point(i)).filter((l) => !zone.includes(l)).length >= 2;
  return blanches.every((i) => espace.includes(i) || respire(i));
}

// L'indice du seul bon premier coup, ou null s'il y en a zéro ou plusieurs, ou si un ko s'en mêle.
function seulBonCoup(position, cible, mode) {
  const b = Plateau.depuis(N, position);
  const t = b.point(cible);
  const solveur = new VieMort(zoneDe(b, t));
  if (!solveur.tue(b, t) || !solveur.vit(b, t)) return null;
  const bons = solveur.zone.filter((p) => {
    const apres = solveur.joue(b, p, mode === "vit" ? NOIR : BLANC, [b.cle()]);
    if (!apres) return false;
    const deja = [b.cle(), apres.cle()];
    if (mode === "vit") return !solveur.tue(apres, t, deja);
    return !apres.cases[t] || !solveur.vit(apres, t, deja);
  });
  if (solveur.ko || solveur.noeuds >= 3e5 || bons.length !== 1) return null;
  return b.indice(bons[0]);
}

function videsDeLaZone(position, cible) {
  const b = Plateau.depuis(N, position);
  return zoneDe(b, b.point(cible)).filter((p) => b.cases[p] === VIDE).length;
}
