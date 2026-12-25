/* L'écran des leçons. Le contenu et son format : donnees/lecons.js. */
import { LECONS, LEXIQUE } from "./donnees/lecons.js";
import { NOIR, Plateau } from "./moteur/plateau.js";
import { $, actions, dit, entete, hautDePage, videInfos } from "./panneau.js";
import { attends, estActuelle, nouvelleVue, vueActuelle } from "./vue.js";
import { garde, sauvegarde } from "./sauvegarde.js";
import { montre, verrouille } from "./goban.js";
import { clac } from "./son.js";
import { VERT } from "./dessin.js";
import { exercice } from "./exercice.js";
import { premiereCapture } from "./premierecapture.js";
import { t, traduit } from "./i18n.js";
import { pourquoiPas } from "./coordonnees.js";

export function vueLecon(numero = sauvegarde.vue[0], numeroEtape = sauvegarde.vue[1]) {
  const li = Math.min(numero, LECONS.length - 1);
  const lecon = LECONS[li];
  const ei = Math.min(numeroEtape, lecon.e.length - 1);
  const etape = lecon.e[ei];
  nouvelleVue();
  sauvegarde.vue = [li, ei];
  garde();
  entete(
    traduit(lecon.nom),
    t("positionLecon", { lecon: li + 1, lecons: LECONS.length, etape: ei + 1, etapes: lecon.e.length }),
  );
  videInfos();
  basLecons();

  const symboles = [...etape.d.join("")];
  const plateau = {
    n: etape.d.length,
    symboles,
    pierres: symboles.map((c) => (/x/i.test(c) ? 1 : /o/i.test(c) ? 2 : 0)),
    marques: {},
  };
  symboles.forEach((c, i) => {
    if (c === "*") plateau.marques[i] = {};
    if (c === "x" || c === "o") plateau.marques[i] = { anneau: true };
  });

  const { suivant, precedent } = boutonsEtape(li, ei);
  const derniere = ei + 1 === lecon.e.length;
  const bravo = () => {
    if (derniere) finitLecon(li);
    verrouille();
    dit(traduit(etape.ok), "content");
    actions([suivant, precedent]);
  };

  if (etape.k === "solve") {
    const cible = symboles.findIndex((c) => c === "x" || c === "o");
    exercice({ ...plateau, cible, mode: etape.mode, prof: etape.prof, consigne: traduit(etape.t), reussi: bravo });
    return;
  }
  dit(traduit(etape.t));
  actions([precedent]);
  if (etape.k === "points") etapePoints(etape, plateau, bravo);
  else if (etape.k === "joue") etapeJoue(etape, plateau, bravo);
  else if (etape.k === "capture") {
    // Perdre n'empêche pas d'avancer : la leçon compte comme finie.
    const perdu = () => {
      if (derniere) finitLecon(li);
      const [texte, continuer] = suivant;
      actions([[t("reessayer"), () => vueLecon(li, ei), { fort: true }], [texte, continuer], precedent]);
    };
    premiereCapture({ ...plateau, gagne: bravo, perdu });
  } else {
    montre(plateau);
    if (etape.k === "quiz")
      actions(traduit(etape.ch).map((choix, k) => [choix, () => (k === etape.b ? bravo() : malRepondu())]));
    else {
      actions([suivant, precedent]);
      if (derniere) finitLecon(li);
    }
  }
}

const malRepondu = () => dit(t("malRepondu"), "oups");

function finitLecon(li) {
  sauvegarde.lecons[li] = 1;
  garde();
  basLecons();
}

function boutonsEtape(li, ei) {
  let texte = t("continuer");
  let suite = () => vueLecon(li, ei + 1);
  if (ei + 1 === LECONS[li].e.length) {
    const reste = li + 1 < LECONS.length;
    texte = reste ? t("leconSuivante") : t("jouerPartie");
    suite = reste ? () => vueLecon(li + 1, 0) : () => (location.hash = "#partie");
  }
  let precedent = null;
  if (ei > 0) precedent = [t("precedent"), () => vueLecon(li, ei - 1)];
  else if (li > 0) precedent = [t("precedent"), () => vueLecon(li - 1, LECONS[li - 1].e.length - 1)];
  return { suivant: [texte, suite, { fort: true }], precedent };
}

// Toucher tous les points « a ».
function etapePoints({ libertes }, { n, symboles, pierres, marques }, bravo) {
  const buts = symboles.filter((c) => c === "a").length;
  const trouves = new Set();
  const affiche = () => montre({ n, pierres, marques, clic });
  function clic(i) {
    if (symboles[i] !== "a") {
      dit(t(pierres[i] ? "cestUnePierre" : libertes ? "pasUneLiberte" : "pasCePoint"), "oups");
      return;
    }
    trouves.add(i);
    marques[i] = { c: VERT };
    clac();
    affiche();
    if (trouves.size === buts) bravo();
    else dit(t("encore", buts - trouves.size), "content");
  }
  affiche();
}

// Jouer un coup : un des points « a », près d'un coin, ou n'importe où.
function etapeJoue(etape, { n, symboles, pierres, marques }, bravo) {
  const affiche = () => montre({ n, pierres, marques, clic });
  async function clic(i) {
    const b = Plateau.depuis(n, pierres);
    const p = b.point(i);
    if (!b.legal(p, NOIR)) {
      if (!pierres[i]) dit(pourquoiPas(b, p), "oups");
      return;
    }
    const prises = b.joue(p, NOIR);
    clac(prises > 0);
    montre({ n, pierres: b.pierres(), marques, dernier: i });
    if (etape.libre || (etape.coin ? presDuCoin(i, n) : symboles[i] === "a")) return bravo();
    dit(t(etape.coin ? "plutotUnCoin" : "mauvaisCoup"), "oups");
    const vue = vueActuelle();
    await attends(900);
    if (estActuelle(vue)) affiche();
  }
  affiche();
}

function presDuCoin(i, n) {
  const ligne = (v) => Math.min(v, n - 1 - v) + 1;
  const x = ligne(i % n);
  const y = ligne((i / n) | 0);
  return x >= 3 && x <= 5 && y >= 3 && y <= 5 && x + y <= 8;
}

function basLecons() {
  const finies = Object.keys(sauvegarde.lecons).length;
  const bilan = finies ? t("leconsFinies", { finies, lecons: LECONS.length }) : t("aucuneLecon");
  const parcours = LECONS.map((l, i) => {
    const classe = sauvegarde.lecons[i] ? "fait" : "";
    const actuelle = i === sauvegarde.vue[0] ? 'aria-current="step"' : "";
    return `<li><button data-lecon="${i}" class="${classe}" ${actuelle}><i>${i + 1}</i>${traduit(l.nom)}</button></li>`;
  });
  const mots = traduit(LEXIQUE).map(([mot, sens]) => `<div><dt>${mot}</dt><dd>${sens}</dd></div>`);
  $("bas").innerHTML = `<h2>${t("parcours")}</h2><p class="n">${bilan}</p><ol class="parcours">${parcours.join("")}</ol>
    <h2>${t("lexique")}</h2><dl>${mots.join("")}</dl>`;
  for (const bouton of $("bas").querySelectorAll("[data-lecon]")) {
    bouton.onclick = () => {
      vueLecon(Number(bouton.dataset.lecon), 0);
      hautDePage();
    };
  }
}
