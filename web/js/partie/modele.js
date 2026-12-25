/* Une partie contre l'IA, sans affichage : règles de la partie, reprise, score, export.

   partie = { n, niv, coul, hand, komi, coups, positions, ana, etat, morts, resultat }
   niv : numéro dans NIVEAUX ; coul : couleur du joueur ; hand : pierres d'avance
   coups : indices joués, -1 pour passer ; positions[k] : le plateau avant le coup k
   ana[k] : avis sur le coup k du joueur { g: chances de gagner après, d: chances perdues, m: coup préféré }
   etat : "jeu", "morts" (on marque les pierres mortes) ou "fini" ; morts[i] : pierre à retirer au compte
   resultat : { ecart: points de Noir moins ceux de Blanc et le komi } ou { abandon: true }
              (un texte, dans les parties gardées avant la version anglaise) */
import { ETOILES } from "../coordonnees.js";
import { NOIR, Plateau, adverse } from "../moteur/plateau.js";
import { compte } from "../moteur/score.js";
import { t } from "../i18n.js";

// Leur nom : niveau_0 à niveau_5 dans textes/partie.js.
// sims : plus haut, l'IA réfléchit mieux et plus longtemps. erreur : part de ses coups joués au hasard.
export const NIVEAUX = [
  { sims: 30, erreur: 0.35 },
  { sims: 100, erreur: 0.15 },
  { sims: 400, erreur: 0.05 },
  { sims: 1500, erreur: 0 },
  { sims: 6000, erreur: 0 },
  { sims: 40000, erreur: 0 },
];
const KOMI = 6.5;
const KOMI_AVEC_AVANCE = 0.5;

export const REGLAGES_DEPART = { n: 9, niv: 0, coul: NOIR, hand: 0 };

// Une partie neuve, ou la reprise d'une partie gardée (ses coups sont rejoués).
export function cree({ coups = [], ...reste }) {
  const partie = { ana: {}, etat: "jeu", morts: null, ...reste, coups: [] };
  partie.komi = partie.hand ? KOMI_AVEC_AVANCE : KOMI;
  partie.positions = [positionDepart(partie)];
  for (const coup of coups) avance(partie, coup);
  return partie;
}

// Ce qu'il faut garder pour la reprendre.
export function resume({ n, niv, coul, hand, coups, ana, etat, morts, resultat }) {
  return { n, niv, coul, hand, coups, ana, etat, morts, resultat };
}

function positionDepart({ n, hand }) {
  const pierres = Array(n * n).fill(0);
  const [pres, , loin] = ETOILES[n];
  const coins = [
    [loin, pres],
    [pres, loin],
    [loin, loin],
    [pres, pres],
  ];
  for (const [x, y] of coins.slice(0, hand)) pierres[y * n + x] = NOIR;
  return { pierres, ko: -1, dernier: -1, trait: hand ? 2 : 1, prises: [0, 0, 0] };
}

export const position = (partie) => partie.positions.at(-1);
export const plateau = (partie, { pierres, ko, dernier } = position(partie)) =>
  Plateau.depuis(partie.n, pierres, ko, dernier);

// Joue un coup légal.
export function avance(partie, coup) {
  const avant = position(partie);
  const b = plateau(partie);
  const nouvelles = b.joue(b.point(coup), avant.trait);
  const prises = avant.prises.slice();
  prises[avant.trait] += nouvelles;
  partie.coups.push(coup);
  partie.positions.push({
    pierres: b.pierres(),
    ko: b.indice(b.ko),
    dernier: coup,
    trait: adverse(avant.trait),
    prises,
  });
}

// Les points interdits par le superko : ils recréeraient une position déjà vue.
export function interdits(partie) {
  const { trait } = position(partie);
  const vues = new Set(partie.positions.map((p) => p.pierres.join("")));
  const b = plateau(partie);
  return b
    .pointsVides()
    .filter((p) => {
      if (!b.legal(p, trait)) return false;
      const apres = b.clone();
      apres.joue(p, trait);
      return vues.has(apres.pierres().join(""));
    })
    .map((p) => b.indice(p));
}

export const deuxPasses = ({ coups }) => coups.length > 1 && coups.at(-1) < 0 && coups.at(-2) < 0;

/* ---------- revenir en arrière ---------- */

// Le numéro du premier coup que le joueur a pu choisir.
const premierCoup = ({ coul, positions }) => (positions[0].trait === coul ? 0 : 1);
export const peutAnnuler = (partie) => partie.coups.length > premierCoup(partie);

// Revient avant le coup `k`, ou plus tôt, jusqu'au tour du joueur.
function revient(partie, k) {
  k = Math.max(k, premierCoup(partie));
  if (partie.positions[k].trait !== partie.coul) k--;
  partie.coups.length = k;
  partie.positions.length = k + 1;
  for (const coup of Object.keys(partie.ana)) if (coup >= k) delete partie.ana[coup];
}

export const annuleDernier = (partie) => revient(partie, partie.coups.length - 1);

// Après deux passes, le joueur préfère continuer : seule sa passe est annulée.
export function reprend(partie) {
  partie.etat = "jeu";
  partie.morts = null;
  annuleDernier(partie);
}

/* ---------- fin de partie ---------- */

// Une chaîne est morte si ses points finissent surtout chez l'adversaire. `own` : voir moteur/recherche.js.
export function devineMorts(partie, own) {
  const { pierres } = position(partie);
  const b = plateau(partie);
  return pierres.map((couleur, i) => {
    if (!couleur) return false;
    const points = b.chaine(b.point(i)).map((p) => own[b.indice(p)]);
    const moyenne = points.reduce((somme, v) => somme + v, 0) / points.length;
    return couleur === NOIR ? moyenne < -0.3 : moyenne > 0.3;
  });
}

export function basculeMorte(partie, i) {
  const b = plateau(partie);
  const morte = !partie.morts[i];
  for (const p of b.chaine(b.point(i))) partie.morts[b.indice(p)] = morte;
}

export const score = (partie) => compte(partie.n, position(partie).pierres, partie.morts);

export function termine(partie) {
  const { noir, blanc } = score(partie);
  partie.etat = "fini";
  partie.resultat = { ecart: noir - blanc - partie.komi };
}

export function abandonne(partie) {
  partie.etat = "fini";
  partie.resultat = { abandon: true };
}

/* ---------- export ---------- */

// Le format SGF, lu par les logiciels de Go.
export function sgf({ n, komi, coul, hand, coups, positions }) {
  const point = (i) => (i < 0 ? "" : String.fromCharCode(97 + (i % n), 97 + ((i / n) | 0)));
  const joueur = (couleur) => t(couleur === coul ? "sgfJoueur" : "sgfIA");
  const posees = positions[0].pierres.map((c, i) => (c ? `[${point(i)}]` : "")).join("");
  return (
    `(;GM[1]FF[4]CA[UTF-8]SZ[${n}]KM[${komi}]RU[Chinese]PB[${joueur(1)}]PW[${joueur(2)}]` +
    (hand ? `HA[${hand}]AB${posees}` : "") +
    coups.map((i, k) => `;${positions[k].trait === NOIR ? "B" : "W"}[${point(i)}]`).join("") +
    ")"
  );
}
