/* Après deux passes : marquer les pierres mortes, puis compter. */
import { actions, dit, entete } from "../panneau.js";
import { basculeMorte, devineMorts, position, reprend, score, termine } from "./modele.js";
import { ecran, gardePartie, montrePartie, panneauCamps, question } from "./affichage.js";
import { estActuelle, nouvelleVue } from "../vue.js";
import { calcule } from "../calcul.js";
import { revoit } from "./revue.js";
import { vuePartie } from "./tour.js";

export async function compteLesPoints() {
  const vue = nouvelleVue();
  dit("On compte…", "pense");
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
  entete("Fin de partie");
  dit("J'ai pâli les pierres que je crois mortes. Touche une chaîne pour me corriger, puis valide.");
  affiche();
  actions([
    ["Valider le score", valide, { fort: true }],
    ["Reprendre la partie", reprendre],
  ]);
}

function affiche() {
  const { partie } = ecran;
  const zones = score(partie).qui.map((couleur) => [0, 1, -1][couleur]);
  montrePartie({ morts: partie.morts, zones, clic: corrige });
  panneauCamps();
}

function corrige(i) {
  if (!position(ecran.partie).pierres[i]) return;
  basculeMorte(ecran.partie, i);
  gardePartie();
  affiche();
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
