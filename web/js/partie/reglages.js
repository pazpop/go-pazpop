/* Le bas de l'écran de partie : choisir et lancer une nouvelle partie. */
import { $, hautDePage } from "../panneau.js";
import { garde, sauvegarde } from "../sauvegarde.js";
import { NIVEAUX, REGLAGES_DEPART } from "./modele.js";
import { nouvellePartie } from "./tour.js";

const TAILLES = [
  [9, "9 × 9, rapide"],
  [13, "13 × 13"],
  [19, "19 × 19, officiel"],
];
const COULEURS = [
  [1, "Noir"],
  [2, "Blanc"],
];
const AVANCES = [
  [0, "Aucune"],
  [2, "2"],
  [3, "3"],
  [4, "4"],
];
const CONSEILS = [
  [1, "Oui, corrige mes coups"],
  [0, "Non"],
];

export function basPartie() {
  const { n, niv, coul, hand } = sauvegarde.partie ?? REGLAGES_DEPART;
  const niveaux = NIVEAUX.map(({ nom }, i) => [i, nom]);
  $("bas").innerHTML = `<h2>Nouvelle partie</h2><div class="champs">
      ${liste("taille", "Plateau", TAILLES, n)}
      ${liste("niveau", "Niveau de l'IA", niveaux, niv)}
      ${liste("couleur", "Tu joues", COULEURS, coul)}
      ${liste("avance", "Pierres d'avance pour toi", AVANCES, hand)}
      ${liste("conseils", "Mes conseils", CONSEILS, Number(sauvegarde.coach))}
    </div>
    <div class="rang commencer"><button class="b fort" id="commencer">Commencer</button></div>
    <h2>Pour vraiment progresser</h2>
    <p class="n">Reste sur 9 × 9 jusqu'à battre régulièrement le niveau 3, passe à 13 × 13, puis à 19 × 19. Monte d'un
    niveau dès que tu gagnes trois parties de suite. Sur 19 × 19, cette IA reste faible en stratégie : affronte aussi des
    humains, par exemple sur <a href="https://online-go.com" target="_blank" rel="noopener">online-go.com</a>, gratuit.</p>`;

  // Les pierres d'avance sont noires : réservées au joueur qui a Noir.
  const ajusteAvance = () => {
    const blanc = $("couleur").value === "2";
    $("avance").disabled = blanc;
    if (blanc) $("avance").value = "0";
  };
  $("couleur").onchange = ajusteAvance;
  ajusteAvance();
  $("conseils").onchange = () => {
    sauvegarde.coach = $("conseils").value === "1";
    garde();
  };
  $("commencer").onclick = () => {
    const choix = (id) => Number($(id).value);
    nouvellePartie({ n: choix("taille"), niv: choix("niveau"), coul: choix("couleur"), hand: choix("avance") });
    hautDePage();
  };
}

function liste(id, nom, options, choisie) {
  const lignes = options.map(
    ([v, texte]) => `<option value="${v}" ${v === choisie ? "selected" : ""}>${texte}</option>`,
  );
  return `<label>${nom}<select id="${id}">${lignes.join("")}</select></label>`;
}
