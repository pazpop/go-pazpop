/* L'écran des problèmes, avec leur révision espacée (revision.js). */
import { SERIES } from "./donnees/problemes.js";
import { $, actions, dit, entete, hautDePage, videInfos } from "./panneau.js";
import { aujourdhui, nouvelleNote } from "./revision.js";
import { garde, sauvegarde } from "./sauvegarde.js";
import { exercice } from "./exercice.js";
import { verrouille } from "./goban.js";

const PROBLEMES = SERIES.flatMap((serie) =>
  serie.l.map((probleme, i) => ({ ...probleme, id: identifiant(probleme), serie, numero: i + 1 })),
);
const FELICITATIONS = {
  capture: "Une chaîne en atari se prend tout de suite.",
  poursuite: "Tu as su de quel côté pousser l'adversaire : c'est toute la différence.",
  filet: "Un filet : encercler sans donner atari.",
  sacrifice: "Un sacrifice : donner une pierre pour en prendre plus.",
  "contre-prise": "Tu t'es sauvé en capturant l'attaquant.",
  fuite: "Tu as gagné assez de libertés pour respirer.",
  vit: "C'était le point vital : ton groupe a ses deux yeux.",
  tue: "C'était le point vital : Blanc ne peut plus faire deux yeux.",
};

let courant = null;
let enRevision = false;

// Tiré de la position : la progression survit à un changement d'ordre des problèmes.
function identifiant({ t, p, c }) {
  let h = 7;
  for (const lettre of t + p + c) h = (h * 31 + lettre.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

const note = (probleme) => sauvegarde.pb[probleme.id];
const estReussi = (probleme) => note(probleme)?.b > 0;
const aRevoir = () => PROBLEMES.filter((x) => note(x)?.j <= aujourdhui());

export function vueProbleme(probleme = courant) {
  courant = probleme ?? PROBLEMES.find((x) => !estReussi(x)) ?? PROBLEMES[0];
  const { serie, id } = courant;
  const position = `Problème ${courant.numero} sur ${serie.l.length}. Tu as les noirs.`;
  entete(serie.nom, enRevision ? `Révision, encore ${aRevoir().length}` : position);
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
    n: courant.n,
    pierres: [...courant.p].map((c) => ".XO".indexOf(c)),
    cible: courant.c,
    mode: courant.t,
    consigne: serie.but,
    rate: () => inscris(false),
    reussi: (premier) => {
      inscris(premier);
      verrouille();
      const debut = premier ? "Bravo, du premier coup !" : "C'est bon ! Je te le reposerai pour vérifier.";
      dit(`${debut} ${FELICITATIONS[courant.th ?? courant.t]}`, "content");
      actions([["Problème suivant", suivant, { fort: true }]]);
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
  $("bas").innerHTML = `<h2>${PROBLEMES.length} problèmes</h2>
    <p class="n">${reussis} réussi${reussis > 1 ? "s" : ""} du premier coup. Ceux que tu rates reviennent le jour même,
    les autres après 1, 3, 7, 16 puis 35 jours. Dix minutes par jour valent mieux qu'une longue séance.</p>
    <div class="rang reviser"><button class="b" id="reviser" ${reste ? "" : "disabled"}>${reste ? `Réviser (${reste})` : "Rien à réviser"}</button></div>
    ${SERIES.map(blocSerie).join("")}`;
  for (const bouton of $("bas").querySelectorAll("[data-probleme]")) {
    bouton.onclick = () => ouvre(PROBLEMES[bouton.dataset.probleme], false);
  }
  $("reviser").onclick = () => ouvre(aRevoir()[0], true);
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
    return `<button data-probleme="${PROBLEMES.indexOf(x)}" aria-label="${serie.nom}, problème ${x.numero}" class="${classe}" ${actuel}>${x.numero}</button>`;
  });
  return `<div class="serie"><h3>${serie.nom}<span>${problemes.filter(estReussi).length} / ${problemes.length}</span></h3>
    <div class="pierres">${pierres.join("")}</div></div>`;
}
