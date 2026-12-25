/* Le bas de l'écran de partie : choisir et lancer une nouvelle partie. */
import { $, hautDePage } from "../panneau.js";
import { garde, sauvegarde } from "../sauvegarde.js";
import { NIVEAUX, REGLAGES_DEPART } from "./modele.js";
import { nouvellePartie } from "./tour.js";
import { t } from "../i18n.js";

export function basPartie() {
  const { n, niv, coul, hand } = sauvegarde.partie ?? REGLAGES_DEPART;
  const tailles = [9, 13, 19].map((taille) => [taille, t(`taille_${taille}`)]);
  const niveaux = NIVEAUX.map((_, i) => [i, t(`niveau_${i}`)]);
  const couleurs = [
    [1, t("noir")],
    [2, t("blanc")],
  ];
  const avances = [0, 2, 3, 4].map((avance) => [avance, avance || t("aucune")]);
  const conseils = [
    [1, t("conseilsOui")],
    [0, t("conseilsNon")],
  ];
  const ogs = '<a href="https://online-go.com" target="_blank" rel="noopener">online-go.com</a>';
  $("bas").innerHTML = `<h2>${t("nouvellePartie")}</h2><div class="champs">
      ${liste("taille", t("taille"), tailles, n)}
      ${liste("niveau", t("niveau"), niveaux, niv)}
      ${liste("couleur", t("tuJoues"), couleurs, coul)}
      ${liste("avance", t("avance"), avances, hand)}
      ${liste("conseils", t("mesConseils"), conseils, Number(sauvegarde.coach))}
    </div>
    <div class="rang commencer"><button class="b fort" id="commencer">${t("commencer")}</button></div>
    <h2>${t("progresser")}</h2>
    <p class="n">${t("progresserTexte").replace("{ogs}", ogs)}</p>`;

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
