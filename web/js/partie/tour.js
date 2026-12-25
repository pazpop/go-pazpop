/* Le déroulement d'une partie : le tour du joueur, celui de l'IA, les conseils.
   comptage.js, revue.js et reglages.js ramènent ici : ces quatre fichiers s'importent donc entre eux. */
import { $, actions, dit, entete } from "../panneau.js";
import { NIVEAUX, REGLAGES_DEPART, annuleDernier, avance, cree, deuxPasses } from "./modele.js";
import { abandonne, interdits, peutAnnuler, plateau, position } from "./modele.js";
import { nombre, pourcent, t } from "../i18n.js";
import { attends, estActuelle, nouvelleVue, vueActuelle } from "../vue.js";
import { ecran, gardePartie, montrePartie, panneauCamps, question } from "./affichage.js";
import { nomPoint, pourquoiPas } from "../coordonnees.js";
import { calcule } from "../calcul.js";
import { clac } from "../son.js";
import { ROUGE, VERT, zoneVisible } from "../dessin.js";
import { compteLesPoints, marqueLesMorts } from "./comptage.js";
import { explique } from "../moteur/explique.js";
import { estReglee, indecis, memePartage } from "../moteur/fin.js";
import { adverse } from "../moteur/plateau.js";
import { basPartie } from "./reglages.js";
import { revoit } from "./revue.js";
import { sauvegarde } from "../sauvegarde.js";

const SIMS_AVIS = 3000; // pour juger chaque coup du joueur
const PERTE_A_SIGNALER = 0.15; // chances de gagner perdues
const ZONES_A_VOIR = 5; // en dessous, « Qui domine ? » semble vide : on le dit
const MAX_DISPUTES = 12; // au-delà, montrer les points disputés n'aiderait plus
const TAILLE_MAX_AVIS = 13; // au-delà, les avis seraient trop lents et trop peu sûrs

let iaReflechit = false;
let montreZones = false;
let demandes = 0; // réponses demandées par un bouton : un conseil de fin plus tardif ne doit pas les effacer
let passerConseille = false; // plus rien à gagner : le bouton « Passer » est mis en avant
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
  if (deuxPasses(partie)) return compteLesPoints(); // le comptage avait été interrompu
  if (position(partie).trait !== partie.coul) {
    dit(t("iaReflechit"), "pense");
    tourIA(vue);
    return;
  }
  dit(t(partie.coups.length ? "onReprend" : "premierConseil"));
  tourJoueur(vue);
}

function affiche() {
  const { partie } = ecran;
  montrePartie({ marques: ecran.marques, zones: ecran.zones, clic: joueCoup });
  entete(t("partieContreIA"), t("reglagesPartie", { n: partie.n, niveau: partie.niv + 1, komi: nombre(partie.komi) }));
  actions([
    [t("conseil"), conseille, { fort: !passerConseille, off: iaReflechit }],
    [t("annuler"), annule, { off: !peutAnnuler(partie) }],
    [t("boutonPasser"), () => joueCoup(-1), { fort: passerConseille, off: iaReflechit }],
    [t("quiDomine"), basculeZones, { on: montreZones }],
    [t("abandonner"), demandeAbandon, { off: !partie.coups.length }],
  ]);
  panneauCamps();
}

/* ---------- le joueur ---------- */

// Au joueur : l'IA étudie déjà la position, pour pouvoir juger son coup.
// guide : Ishi peut parler de la fin de partie, il n'a rien de plus pressé à dire.
function tourJoueur(vue, guide = true) {
  const { partie } = ecran;
  passerConseille = false;
  affiche();
  avisAvant = null;
  if (sauvegarde.coach && partie.n <= TAILLE_MAX_AVIS) {
    avisAvant = { coup: partie.coups.length, recherche: calcule("cherche", question(SIMS_AVIS, 4000)) };
    if (guide) guideFin(vue, avisAvant.recherche);
  }
  if (montreZones) calculeZones(vue);
}

// Dit quand plus rien ne se gagne. Si l'IA vient de passer trop tôt, montre ce qui se dispute encore.
async function guideFin(vue, recherche) {
  const { partie } = ecran;
  const depart = position(partie);
  const avant = demandes;
  const change = () => !estActuelle(vue) || depart !== position(ecran.partie) || avant !== demandes;
  const iaPasse = partie.coups.at(-1) === -1;
  const { own } = await recherche;
  if (change()) return;
  if (estReglee(depart.pierres, own)) {
    // Un groupe peut n'être sûr que si le joueur le défend : on vérifie aussi ce qui se passe s'il passe.
    const sIlPasse = { ...question(SIMS_AVIS, 4000), trait: adverse(partie.coul), ko: -1, dernier: -1, interdits: [] };
    const ensuite = await calcule("cherche", sIlPasse);
    if (change() || !estReglee(depart.pierres, ensuite.own) || !memePartage(own, ensuite.own)) return;
    passerConseille = true;
    dit(t("toutEstRegle", iaPasse), "content");
    affiche();
    return;
  }
  const disputes = indecis(own);
  if (!iaPasse || !disputes.length) return;
  if (disputes.length > MAX_DISPUTES) return dit(t("passeTropTot"));
  ecran.marques = Object.fromEntries(disputes.map((i) => [i, depart.pierres[i] ? { anneau: true } : { c: VERT }]));
  dit(t("encoreDispute"));
  affiche();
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
  dit(i >= 0 && apres.enAtari(apres.point(i)) ? t("tonAtari") : t("jeRegarde"), "pense");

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
  return interdits(ecran.partie).includes(i) ? t("superko") : null;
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
    texte: t("coupCouteux", { perte: pourcent(perte), coup: nomPoint(prefere, partie.n), raison }),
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
  $("lecture").textContent = t("iaJoue", nomPoint(coup, partie.n));
  if (deuxPasses(partie)) return compteLesPoints();
  const guide = commente(coup, avis);
  tourJoueur(vue, guide);
}

// Renvoie faux si le message est pressé et doit rester affiché.
function commente(coup, avis) {
  const { partie } = ecran;
  const menacees = nouvellesEnAtari();
  if (coup >= 0 && (avis || menacees)) {
    if (avis) {
      const pierre = position(partie).pierres[avis.coup];
      ecran.marques = { [avis.coup]: pierre ? { anneau: true } : { l: "!", c: ROUGE } };
    }
    dit(avis?.texte ?? t("atari", menacees), "oups");
    return false;
  }
  const bon = partie.coups.length > 4 && partie.ana[partie.coups.length - 2]?.d < 0.03;
  dit(t(coup < 0 ? "iaPasse" : bon ? "bonCoup" : "aToi"));
  return true;
}

// Les pierres du joueur mises en atari pendant ce tour. Les autres sont déjà signalées : le répéter lasserait.
function nouvellesEnAtari() {
  const { partie } = ecran;
  const enAtari = (affichee) => {
    const b = plateau(partie, affichee);
    return affichee.pierres.map((c, i) => c === partie.coul && b.enAtari(b.point(i)));
  };
  const avant = enAtari(partie.positions.at(-3) ?? partie.positions[0]);
  return enAtari(position(partie)).filter((menacee, i) => menacee && !avant[i]).length;
}

/* ---------- les boutons ---------- */

async function conseille() {
  demandes++;
  const vue = vueActuelle();
  const { partie } = ecran;
  const { pierres, ko, trait } = position(partie);
  const numero = partie.coups.length;
  dit(t("jeLis"), "pense");
  const r = await calcule("cherche", question(partie.n === 19 ? 6000 : 12000, 5000));
  if (!estActuelle(vue) || numero !== partie.coups.length) return;
  const [premier] = r.coups;
  if (premier.p < 0) return dit(t("jePasserais"));
  // Les coups presque aussi étudiés que le premier sont aussi de bons choix.
  const choix = r.coups.filter((c) => c.p >= 0 && (c === premier || c.n > premier.n * 0.25)).slice(0, 3);
  ecran.marques = Object.fromEntries(choix.map((c, i) => [c.p, { l: "ABC"[i] }]));
  const coup = nomPoint(premier.p, partie.n);
  const raison = explique(partie.n, pierres, ko, premier.p, trait);
  dit(t("jeJouerais", { coup, raison, plusieurs: choix.length > 1, chances: pourcent(r.gain) }), "content");
  affiche();
}

function basculeZones() {
  demandes++;
  montreZones = !montreZones;
  ecran.zones = null;
  if (montreZones) {
    dit(t("zones"), "pense");
    calculeZones(vueActuelle(), true);
  }
  affiche();
}

// aLaDemande : le joueur vient de toucher le bouton ; aux tours suivants, Ishi a autre chose à dire.
async function calculeZones(vue, aLaDemande = false) {
  const depart = position(ecran.partie);
  const { own } = await calcule("cherche", question(1500, 3000));
  if (!montreZones || !estActuelle(vue) || depart !== position(ecran.partie)) return;
  ecran.zones = own;
  affiche();
  const visibles = depart.pierres.filter((couleur, i) => zoneVisible(own[i], couleur)).length;
  if (aLaDemande && visibles < ZONES_A_VOIR) dit(t("zonesVides"));
}

function annule() {
  const vue = nouvelleVue();
  annuleDernier(ecran.partie);
  iaReflechit = false;
  ecran.marques = {};
  gardePartie();
  dit(t("coupRepris"));
  tourJoueur(vue);
}

function demandeAbandon() {
  nouvelleVue();
  iaReflechit = false;
  dit(t("vraimentAbandonner"));
  const oui = () => {
    abandonne(ecran.partie);
    gardePartie();
    revoit();
  };
  montrePartie();
  actions([
    [t("ouiAbandonner"), oui, { fort: true }],
    [t("continuerPartie"), vuePartie],
  ]);
}
