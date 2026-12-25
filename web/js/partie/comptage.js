/* Après deux passes : marquer les pierres mortes, puis compter. */
import { actions, dit, entete } from "../panneau.js";
import { basculeMorte, devineMorts, position, reprend, score, termine } from "./modele.js";
import { ecran, gardePartie, montrePartie, panneauCamps, question } from "./affichage.js";
import { estActuelle, nouvelleVue, vueActuelle } from "../vue.js";
import { nomPoint } from "../coordonnees.js";
import { calcule } from "../calcul.js";
import { t } from "../i18n.js";
import { revoit } from "./revue.js";
import { vuePartie } from "./tour.js";

const RAISONS = { atari: "mortAtari", prise: "mortPrise", yeux: "mortYeux", estime: "mortEstimee" };
let groupeVu = 0; // le prochain groupe mort à expliquer

export async function compteLesPoints() {
  const vue = nouvelleVue();
  dit(t("onCompte"), "pense");
  montrePartie();
  actions([]);
  const { own } = await calcule("cherche", { ...question(1500, 4000), dernier: -1 });
  if (!estActuelle(vue)) return;
  ecran.partie.morts = devineMorts(ecran.partie, own);
  ecran.partie.etat = "morts";
  gardePartie();
  marqueLesMorts();
}

export function marqueLesMorts() {
  entete(t("finDePartie"));
  groupeVu = 0;
  dit(t(ecran.partie.morts.some(Boolean) ? "marqueMorts" : "aucunMort"));
  affiche();
}

function affiche(marques = {}) {
  const { partie } = ecran;
  const zones = score(partie).qui.map((couleur) => [0, 1, -1][couleur]);
  montrePartie({ morts: partie.morts, zones, marques, clic: corrige, confirme: false });
  panneauCamps();
  actions([
    [t("validerScore"), valide, { fort: true }],
    partie.morts.some(Boolean) ? [t("pourquoiMortes"), pourquoiMortes] : null,
    [t("reprendrePartie"), reprendre],
  ]);
}

function corrige(i) {
  if (!position(ecran.partie).pierres[i]) return;
  nouvelleVue(); // une explication en cours de calcul ne vaudrait plus
  basculeMorte(ecran.partie, i);
  gardePartie();
  marqueLesMorts();
}

// Explique un groupe mort, puis le suivant à chaque appui.
async function pourquoiMortes() {
  const vue = vueActuelle();
  const { partie } = ecran;
  const { pierres } = position(partie);
  const groupes = await calcule("groupesMorts", { n: partie.n, pierres, morts: partie.morts });
  if (!estActuelle(vue)) return;
  const numero = groupeVu++ % groupes.length;
  const groupe = groupes[numero];
  const [lui, autre] = groupe.couleur === 1 ? [t("noir"), t("blanc")] : [t("blanc"), t("noir")];
  affiche(Object.fromEntries(groupe.pierres.map((i) => [i, { anneau: true }])));
  dit(
    t("groupeMort", {
      numero: numero + 1,
      total: groupes.length,
      lui,
      ou: nomPoint(groupe.pierres[0], partie.n),
      raison: t(RAISONS[groupe.raison], { lui, autre }),
    }),
  );
}

function valide() {
  termine(ecran.partie);
  gardePartie();
  revoit();
}

function reprendre() {
  reprend(ecran.partie);
  gardePartie();
  vuePartie();
}
