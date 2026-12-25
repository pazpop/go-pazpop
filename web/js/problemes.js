/* L'écran des problèmes, avec leur révision espacée (revision.js). */
import { SENS, tournePlateau, tournePoint } from "./symetrie.js";
import { SERIES } from "./donnees/problemes.js";
import { $, actions, dit, entete, hautDePage, videInfos } from "./panneau.js";
import { aujourdhui, nouvelleNote } from "./revision.js";
import { garde, sauvegarde } from "./sauvegarde.js";
import { exercice } from "./exercice.js";
import { aRejouer } from "./partie/erreurs.js";
import { rejoue } from "./partie/rejoue.js";
import { t } from "./i18n.js";
import { verrouille } from "./goban.js";

const PROBLEMES = SERIES.flatMap((serie) =>
  serie.l.map((probleme, i) => ({ ...probleme, id: identifiant(probleme), serie, numero: i + 1 })),
);

let courant = null;
let enRevision = false;

// Tiré de la position : la progression survit à un changement d'ordre des problèmes.
function identifiant({ t: type, p, c }) {
  let h = 7;
  for (const lettre of type + p + c) h = (h * 31 + lettre.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

const nomSerie = (serie) => t(`nomSerie_${serie.id}`);
const note = (probleme) => sauvegarde.pb[probleme.id];
const estReussi = (probleme) => note(probleme)?.b > 0;
const aRevoir = () => PROBLEMES.filter((x) => note(x)?.j <= aujourdhui());

export function vueProbleme(probleme = courant) {
  courant = probleme ?? PROBLEMES.find((x) => !estReussi(x)) ?? PROBLEMES[0];
  const { serie, id, n } = courant;
  // Déjà vu : tourné ou retourné au hasard, pour retenir l'idée et pas l'image.
  const sens = note(courant) ? 1 + Math.floor(Math.random() * (SENS - 1)) : 0;
  const position = t("positionProbleme", { numero: courant.numero, total: serie.l.length });
  const sousTitre = enRevision ? t("enRevision", aRevoir().length) : position;
  entete(nomSerie(serie), sens ? `${sousTitre} ${t("plateauTourne")}` : sousTitre);
  videInfos();

  let inscrit = false; // seul le premier résultat compte
  const inscris = (reussi) => {
    if (inscrit) return;
    inscrit = true;
    sauvegarde.pb[id] = nouvelleNote(sauvegarde.pb[id], reussi, aujourdhui());
    garde();
    basProblemes();
  };
  exercice({
    n,
    pierres: tournePlateau(
      [...courant.p].map((c) => ".XO".indexOf(c)),
      n,
      sens,
    ),
    cible: tournePoint(courant.c, n, sens),
    mode: courant.t,
    consigne: t(`but_${serie.id}`),
    rate: () => inscris(false),
    reussi: (premier) => {
      inscris(premier);
      verrouille();
      const debut = t(premier ? "premierCoup" : "pasPremierCoup");
      dit(`${debut} ${t(`bravo_${courant.th ?? courant.t}`)}`, "content");
      actions([[t("problemeSuivant"), suivant, { fort: true }]]);
    },
  });
  basProblemes();
}

function suivant() {
  if (enRevision) {
    const reste = aRevoir().filter((x) => x !== courant);
    if (reste.length) return vueProbleme(reste[0]);
    enRevision = false;
  }
  vueProbleme(PROBLEMES[(PROBLEMES.indexOf(courant) + 1) % PROBLEMES.length]);
}

function basProblemes() {
  const reussis = PROBLEMES.filter(estReussi).length;
  const reste = aRevoir().length;
  const erreurs = aRejouer(sauvegarde.erreurs, aujourdhui());
  const boutonErreurs = `<button class="b" id="erreurs">${t("mesErreurs", erreurs.length)}</button>`;
  $("bas").innerHTML = `<h2>${t("nombreProblemes", PROBLEMES.length)}</h2>
    <p class="n">${t("bilanProblemes", reussis)}</p>
    <div class="rang reviser"><button class="b" id="reviser" ${reste ? "" : "disabled"}>${reste ? t("reviser", reste) : t("rienAReviser")}</button>${erreurs.length ? boutonErreurs : ""}</div>
    ${SERIES.map(blocSerie).join("")}`;
  for (const bouton of $("bas").querySelectorAll("[data-probleme]")) {
    bouton.onclick = () => ouvre(PROBLEMES[bouton.dataset.probleme], false);
  }
  $("reviser").onclick = () => ouvre(aRevoir()[0], true);
  if (erreurs.length) {
    $("erreurs").onclick = () => {
      rejoue(erreurs, { texte: t("retourProblemes"), action: () => vueProbleme() });
      hautDePage();
    };
  }
}

function ouvre(probleme, revision) {
  enRevision = revision;
  vueProbleme(probleme);
  hautDePage();
}

function blocSerie(serie) {
  const problemes = PROBLEMES.filter((x) => x.serie === serie);
  const pierres = problemes.map((x) => {
    const classe = estReussi(x) ? "fait" : note(x) ? "rate" : "";
    const actuel = x === courant ? 'aria-current="true"' : "";
    return `<button data-probleme="${PROBLEMES.indexOf(x)}" aria-label="${t("numeroProbleme", { serie: nomSerie(serie), numero: x.numero })}" class="${classe}" ${actuel}>${x.numero}</button>`;
  });
  return `<div class="serie"><h3>${nomSerie(serie)}<span>${problemes.filter(estReussi).length} / ${problemes.length}</span></h3>
    <div class="pierres">${pierres.join("")}</div></div>`;
}
