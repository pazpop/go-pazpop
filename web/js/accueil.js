/* La page d'accueil : deux captures à jouer tout de suite, puis ce qu'est le Go et le chemin proposé. */
import { $, actions, dit, entete } from "./panneau.js";
import { NOIR, Plateau } from "./moteur/plateau.js";
import { attends, estActuelle, nouvelleVue } from "./vue.js";
import { animeFiches, fiche } from "./regles.js";
import { montre, verrouille } from "./goban.js";
import { t, traduit } from "./i18n.js";
import { ESSAIS } from "./donnees/accueil.js";
import { LECONS } from "./donnees/lecons.js";
import { NIVEAUX } from "./partie/modele.js";
import { REGLES } from "./donnees/regles.js";
import { SERIES } from "./donnees/problemes.js";
import { VERT } from "./dessin.js";
import { clac } from "./son.js";
import { sauvegarde } from "./sauvegarde.js";

const EN_IMAGES = ["Chacun son tour", "Attraper", "Le plus grand jardin gagne"]; // des fiches de donnees/regles.js

export function vueAccueil() {
  const vue = nouvelleVue();
  entete(t("accueilTitre"), t("accueilSous"));
  actions(boutons());
  $("infos").innerHTML = `<p>${t("accueilGratuit")}</p>`;
  dit(t("essaiUne"));
  essai(vue, 0, true);

  const trois = EN_IMAGES.map((nom) => REGLES.find((r) => r.nom.fr === nom));
  const faits = t("faits").map(([nombre, texte]) => `<li><b>${nombre}</b>${texte}</li>`);
  const nombreProblemes = SERIES.reduce((total, serie) => total + serie.l.length, 0);
  const chemin = [
    ["#regles", t("menuRegles"), t("cheminRegles")],
    ["#lecons", t("menuLecons"), t("cheminLecons", LECONS.length)],
    ["#problemes", t("menuProblemes"), t("cheminProblemes", nombreProblemes)],
    ["#partie", t("menuPartie"), t("cheminPartie", NIVEAUX.length)],
  ].map(([adresse, nom, texte]) => `<li><a href="${adresse}"><b>${nom}</b>${texte}</a></li>`);
  $("bas").innerHTML = `<h2>${t("goEnImages")}</h2><div class="fiches trois">${trois.map(fiche).join("")}</div>
    <h2>${t("pourquoiLeGo")}</h2><ul class="faits">${faits.join("")}</ul>
    <h2>${t("tonChemin")}</h2><ol class="chemin">${chemin.join("")}</ol>`;
  animeFiches(trois, vue);
}

// Un seul bouton mis en avant : la suite logique pour ce joueur.
function boutons() {
  const { lecons, partie, vue } = sauvegarde;
  const va = (adresse) => () => (location.hash = adresse);
  const nouveau = !Object.keys(lecons).length && !vue[0] && !vue[1];
  const toutFini = Object.keys(lecons).length >= LECONS.length;
  const enCours = partie?.coups?.length > 0 && partie.etat !== "fini";
  const jouer = [t(enCours ? "reprendrePartieEnCours" : nouveau ? "reglesConnues" : "jouerContreIA"), va("#partie")];
  if (toutFini)
    return [
      [...jouer, { fort: true }],
      [t("menuProblemes"), va("#problemes")],
    ];
  const nom = traduit(LECONS[Math.min(vue[0], LECONS.length - 1)].nom);
  return [[nouveau ? t("commencerLecons") : t("reprendreLecon", nom), va("#lecons"), { fort: true }], jouer];
}

function essai(vue, numero, aide) {
  const { d, but } = ESSAIS[numero];
  const n = d.length;
  const pierres = [...d.join("")].map((c) => ".XO".indexOf(c));
  const marques = aide ? { [but]: { c: VERT } } : {};
  montre({ n, pierres, marques, clic });

  async function clic(i) {
    if (pierres[i]) return;
    if (i !== but) {
      dit(t("essaiRate"), "oups");
      return essai(vue, numero, true);
    }
    const b = Plateau.depuis(n, pierres);
    b.joue(b.point(i), NOIR);
    clac(true);
    montre({ n, pierres: b.pierres(), dernier: i });
    verrouille();
    const suivant = numero + 1;
    dit(t(suivant < ESSAIS.length ? "essaiGroupe" : "essaiFini"), "content");
    if (suivant === ESSAIS.length) return;
    await attends(1200);
    if (estActuelle(vue)) essai(vue, suivant, false);
  }
}
