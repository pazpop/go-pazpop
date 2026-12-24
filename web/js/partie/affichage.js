/* La partie affichée et ses aides : ce que partagent le jeu, le comptage et la revue. */
import { garde, sauvegarde } from "../sauvegarde.js";
import { interdits, position, resume, score, virgule } from "./modele.js";
import { $ } from "../panneau.js";
import { montre } from "../goban.js";

export const ecran = {
  partie: null,
  marques: {}, // conseils posés sur le plateau, voir goban.js
  zones: null, // qui domine chaque point, si le joueur l'a demandé
};

export function gardePartie() {
  sauvegarde.partie = resume(ecran.partie);
  garde();
}

// La question à poser à l'IA sur la position en cours, voir moteur/recherche.js.
export function question(sims, ms) {
  const { partie } = ecran;
  const { pierres, ko, dernier, trait } = position(partie);
  return { n: partie.n, komi: partie.komi, pierres, ko, dernier, trait, sims, ms, interdits: interdits(partie) };
}

// Montre une position de la partie (la dernière par défaut).
export function montrePartie(options, affichee = position(ecran.partie)) {
  const { pierres, dernier, trait } = affichee;
  montre({ n: ecran.partie.n, pierres, dernier, trait, confirme: true, ...options });
}

// Les deux camps : prises pendant le jeu, points pendant le comptage.
export function panneauCamps() {
  const { partie } = ecran;
  const { prises, trait } = position(partie);
  const compte = partie.etat === "morts" ? score(partie) : null;
  const camp = (couleur, nom, valeur, unite) => `<div class="${!compte && trait === couleur ? "trait" : ""}">
    <span>${nom} (${couleur === partie.coul ? "Toi" : "IA"})</span><b>${valeur}</b><span>${unite}</span></div>`;
  const noir = compte ? [compte.noir, "points"] : [prises[1], "prises"];
  const blanc = compte ? [virgule(compte.blanc + partie.komi), "points, komi compris"] : [prises[2], "prises"];
  $("infos").innerHTML = `<div class="camps">${camp(1, "Noir", ...noir)}${camp(2, "Blanc", ...blanc)}</div>`;
}
