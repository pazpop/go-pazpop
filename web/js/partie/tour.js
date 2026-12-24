/* Le déroulement d'une partie : le tour du joueur, celui de l'IA, les conseils.
   comptage.js, revue.js et reglages.js ramènent ici : ces quatre fichiers s'importent donc entre eux. */
import { actions, dit, entete } from "../panneau.js";
import { NIVEAUX, REGLAGES_DEPART, annuleDernier, avance, cree, deuxPasses } from "./modele.js";
import { interdits, peutAnnuler, plateau, position, virgule } from "./modele.js";
import { attends, estActuelle, nouvelleVue, vueActuelle } from "../vue.js";
import { ecran, gardePartie, montrePartie, panneauCamps, question } from "./affichage.js";
import { nomPoint, pourquoiPas } from "../coordonnees.js";
import { calcule } from "../calcul.js";
import { clac } from "../son.js";
import { compteLesPoints, marqueLesMorts } from "./comptage.js";
import { explique } from "../moteur/explique.js";
import { basPartie } from "./reglages.js";
import { revoit } from "./revue.js";
import { sauvegarde } from "../sauvegarde.js";

const ROUGE = "#a3221c";
const SIMS_AVIS = 3000; // pour juger chaque coup du joueur
const PERTE_A_SIGNALER = 0.15; // chances de gagner perdues
const TAILLE_MAX_AVIS = 13; // au-delà, les avis seraient trop lents et trop peu sûrs

let iaReflechit = false;
let montreZones = false;
let avisAvant = null; // la position jugée avant le coup du joueur : { coup: numéro, recherche: promesse }

/* ---------- entrer dans une partie ---------- */

export function ouvrePartie() {
  basPartie();
  ecran.partie ??= cree(sauvegarde.partie ?? REGLAGES_DEPART);
  vuePartie();
}

export function nouvellePartie(reglages) {
  ecran.partie = cree(reglages);
  ecran.zones = null;
  montreZones = false;
  gardePartie();
  vuePartie();
}

export function vuePartie() {
  const vue = nouvelleVue();
  const { partie } = ecran;
  iaReflechit = false;
  avisAvant = null;
  ecran.marques = {};
  if (partie.etat === "morts") return marqueLesMorts();
  if (partie.etat === "fini") return revoit();
  if (position(partie).trait !== partie.coul) {
    dit("L'IA réfléchit…", "pense");
    tourIA(vue);
    return;
  }
  dit(
    partie.coups.length
      ? "On reprend la partie. À toi de jouer."
      : "À toi ! Commence près d'un coin. Si tu bloques, demande-moi un conseil.",
  );
  tourJoueur(vue);
}

function affiche() {
  const { partie } = ecran;
  montrePartie({ marques: ecran.marques, zones: ecran.zones, clic: joueCoup });
  entete("Partie contre l'IA", `${partie.n} × ${partie.n}, niveau ${partie.niv + 1}, komi ${virgule(partie.komi)}`);
  actions([
    ["Conseil", conseille, { fort: true, off: iaReflechit }],
    ["Annuler", annule, { off: !peutAnnuler(partie) }],
    ["Passer", () => joueCoup(-1), { off: iaReflechit }],
    ["Qui domine ?", basculeZones, { on: montreZones }],
    ["Abandonner", abandonne, { off: !partie.coups.length }],
  ]);
  panneauCamps();
}

/* ---------- le joueur ---------- */

// Au joueur : l'IA étudie déjà la position, pour pouvoir juger son coup.
function tourJoueur(vue) {
  const { partie } = ecran;
  affiche();
  avisAvant = null;
  if (sauvegarde.coach && partie.n <= TAILLE_MAX_AVIS) {
    avisAvant = { coup: partie.coups.length, recherche: calcule("cherche", question(SIMS_AVIS, 4000)) };
  }
  if (montreZones) calculeZones(vue);
}

async function joueCoup(i) {
  const { partie } = ecran;
  const avant = position(partie);
  if (iaReflechit || avant.trait !== partie.coul) return;
  const refus = refuse(i);
  if (refus !== null) {
    if (refus) dit(refus, "oups");
    return;
  }
  const vue = vueActuelle();
  const prepare = avisAvant;
  avisAvant = null;
  ecran.marques = {};
  avance(partie, i);
  clac(position(partie).prises[partie.coul] > avant.prises[partie.coul]);
  gardePartie();
  iaReflechit = true;
  affiche();
  const apres = plateau(partie);
  dit(
    i >= 0 && apres.enAtari(apres.point(i)) ? "Attention, cette chaîne est en atari." : "Je regarde ton coup…",
    "pense",
  );

  let avis = null;
  if (prepare && i >= 0) {
    avis = await juge(prepare, i, avant);
    if (!estActuelle(vue)) return;
    gardePartie();
  }
  await tourIA(vue, avis);
}

// Pourquoi ce coup est refusé ; "" sans explication (il y a une pierre) ; null s'il est permis.
function refuse(i) {
  if (i < 0) return null;
  const b = plateau(ecran.partie);
  const p = b.point(i);
  if (b.cases[p]) return "";
  if (!b.legal(p, position(ecran.partie).trait)) return pourquoiPas(b, p);
  return interdits(ecran.partie).includes(i)
    ? "Ce coup recréerait une position déjà vue. Joue d'abord ailleurs."
    : null;
}

// Compare les chances de gagner avant et après le coup. Renvoie { coup, texte } si une erreur mérite d'être dite.
async function juge({ coup: k, recherche }, i, avant) {
  const vue = vueActuelle();
  const { partie } = ecran;
  const [r, reponse] = await Promise.all([recherche, calcule("cherche", question(SIMS_AVIS, 4000))]);
  if (!estActuelle(vue)) return null;
  const chances = 1 - reponse.gain;
  const perte = r.gain - chances;
  const prefere = r.coups[0].p;
  partie.ana[k] = { g: Number(chances.toFixed(3)), d: Number(perte.toFixed(3)), m: prefere };
  if (perte <= PERTE_A_SIGNALER || prefere === i || k < 2) return null;
  const raison = explique(partie.n, avant.pierres, avant.ko, prefere, partie.coul);
  return {
    coup: prefere,
    texte:
      `Ce coup te coûte environ ${Math.round(perte * 100)} % de chances de gagner. ` +
      `J'aimais mieux ${nomPoint(prefere, partie.n)} : ${raison} Tu peux annuler et l'essayer.`,
  };
}

/* ---------- l'IA ---------- */

async function tourIA(vue, avis = null) {
  const { partie } = ecran;
  if (deuxPasses(partie)) return compteLesPoints();
  iaReflechit = true;
  affiche();
  const { sims, erreur } = NIVEAUX[partie.niv];
  const dernierPasse = partie.coups.at(-1) === -1;
  // Au moins 450 ms : un coup instantané surprend.
  const [coup] = await Promise.all([
    calcule("coupIA", { ...question(sims, 6000), erreur, dernierPasse }),
    attends(450),
  ]);
  if (!estActuelle(vue)) return;
  const { trait, prises } = position(partie);
  avance(partie, coup);
  iaReflechit = false;
  if (coup >= 0) clac(position(partie).prises[trait] > prises[trait]);
  gardePartie();
  if (deuxPasses(partie)) return compteLesPoints();
  commente(coup, avis);
  tourJoueur(vue);
}

function commente(coup, avis) {
  const { partie } = ecran;
  if (avis) {
    const pierre = position(partie).pierres[avis.coup];
    ecran.marques = { [avis.coup]: pierre ? { anneau: true } : { l: "!", c: ROUGE } };
  }
  if (coup < 0) return dit("L'IA passe : elle pense que tout est réglé. Si tu es d'accord, passe aussi et on compte.");
  if (avis) return dit(avis.texte, "oups");
  const menacees = pierresEnAtari();
  if (menacees) {
    const sujet = menacees > 1 ? `${menacees} de tes pierres n'ont` : "Une de tes pierres n'a";
    return dit(`Atari ! ${sujet} plus qu'une liberté.`, "oups");
  }
  const bon = partie.coups.length > 4 && partie.ana[partie.coups.length - 2]?.d < 0.03;
  dit(bon ? "Bon coup. À toi." : "À toi de jouer.");
}

function pierresEnAtari() {
  const { partie } = ecran;
  const b = plateau(partie);
  return position(partie).pierres.filter((c, i) => c === partie.coul && b.enAtari(b.point(i))).length;
}

/* ---------- les boutons ---------- */

async function conseille() {
  const vue = vueActuelle();
  const { partie } = ecran;
  const { pierres, ko, trait } = position(partie);
  const numero = partie.coups.length;
  dit("Laisse-moi lire un peu…", "pense");
  const r = await calcule("cherche", question(partie.n === 19 ? 6000 : 12000, 5000));
  if (!estActuelle(vue) || numero !== partie.coups.length) return;
  const [premier] = r.coups;
  if (premier.p < 0) return dit("Je passerais : il ne reste rien d'utile à jouer.");
  // Les coups presque aussi étudiés que le premier sont aussi de bons choix.
  const choix = r.coups.filter((c) => c.p >= 0 && (c === premier || c.n > premier.n * 0.25)).slice(0, 3);
  ecran.marques = Object.fromEntries(choix.map((c, i) => [c.p, { l: "ABC"[i] }]));
  dit(
    `Je jouerais A (${nomPoint(premier.p, partie.n)}) : ${explique(partie.n, pierres, ko, premier.p, trait)}` +
      (choix.length > 1 ? " Les autres lettres sont aussi de bons choix." : "") +
      `\nTes chances de gagner : environ ${Math.round(r.gain * 100)} %.`,
    "content",
  );
  affiche();
}

function basculeZones() {
  montreZones = !montreZones;
  ecran.zones = null;
  if (montreZones) {
    calculeZones(vueActuelle());
    dit("Les petits carrés montrent qui contrôlera probablement chaque point.", "pense");
  }
  affiche();
}

async function calculeZones(vue) {
  const depart = position(ecran.partie);
  const { own } = await calcule("cherche", question(1500, 3000));
  if (!montreZones || !estActuelle(vue) || depart !== position(ecran.partie)) return;
  ecran.zones = own;
  affiche();
}

function annule() {
  const vue = nouvelleVue();
  annuleDernier(ecran.partie);
  iaReflechit = false;
  ecran.marques = {};
  gardePartie();
  dit("Coup repris. Essaie autre chose.");
  tourJoueur(vue);
}

function abandonne() {
  nouvelleVue();
  iaReflechit = false;
  dit("Tu veux vraiment abandonner cette partie ?");
  const oui = () => {
    Object.assign(ecran.partie, { etat: "fini", resultat: "Tu as abandonné" });
    gardePartie();
    revoit();
  };
  montrePartie();
  actions([
    ["Oui, abandonner", oui, { fort: true }],
    ["Continuer à jouer", vuePartie],
  ]);
}
