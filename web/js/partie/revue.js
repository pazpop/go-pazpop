/* La revue d'une partie finie : la courbe des chances de gagner et les coups à revoir. */
import { $, actions, dit, entete } from "../panneau.js";
import { ROUGE, VERT } from "../dessin.js";
import { coupsARevoir, erreursARejouer } from "./erreurs.js";
import { ecran, montrePartie } from "./affichage.js";
import { explique } from "../moteur/explique.js";
import { nomPoint } from "../coordonnees.js";
import { nombre, pourcent, t } from "../i18n.js";
import { nouvellePartie } from "./tour.js";
import { nouvelleVue } from "../vue.js";
import { rejoue } from "./rejoue.js";
import { NIVEAUX, sgf } from "./modele.js";

// Cadre de la courbe, dans les unités de son viewBox (300 × 120).
const COURBE = { x: 10, y: 10, largeur: 280, hauteur: 100 };

let coupVu = null; // numéro du coup affiché, null pour la position finale

export function revoit() {
  nouvelleVue();
  const { partie } = ecran;
  const { n, niv, coul, hand, coups } = partie;
  const juges = Object.keys(partie.ana).map(Number);
  const erreurs = coupsARevoir(partie);
  const jouables = erreursARejouer(partie);
  remplisInfos();
  const deplace = (pas) => va((coupVu ?? coups.length) + pas);
  actions([
    jouables.length
      ? [t("rejouerErreurs"), () => rejoue(jouables, { texte: t("retourRevue"), action: revoit }), { fort: true }]
      : null,
    [t("nouvellePartie"), () => nouvellePartie({ n, niv, coul, hand }), { fort: !jouables.length }],
    [t("coupPrecedent"), () => deplace(-1)],
    [t("coupSuivant"), () => deplace(1)],
  ]);
  va(coups.length);

  // Montre le plateau juste avant le coup k, et ce coup ; après le dernier, la position finale et le bilan.
  function va(k) {
    coupVu = k < coups.length ? Math.max(0, k) : null;
    if (coupVu === null) bilan();
    affiche(coupVu === null ? {} : commente());
  }

  function bilan() {
    const { ecart } = partie.resultat; // absent après un abandon
    const gagne = coul === 1 ? ecart > 0 : ecart < 0;
    if (erreurs.length) dit(t("revueErreurs"));
    else if (juges.length) dit(t("revueSansErreur", gagne && niv + 1 < NIVEAUX.length), "content");
    else dit(t("revueSansAvis"), "content");
  }

  function affiche(marques) {
    const finale = coupVu === null;
    entete(texteResultat(partie), finale ? "" : t("coupSur", { coup: coupVu + 1, total: coups.length }));
    montrePartie({ marques, morts: finale ? partie.morts : null }, partie.positions[coupVu ?? coups.length]);
    if ($("courbe")) $("courbe").innerHTML = courbe(juges, erreurs);
  }

  function remplisInfos() {
    const boutons = erreurs.map((k) => {
      const perte = pourcent(partie.ana[k].d);
      return `<button class="b" data-coup="${k}">${t("coupPerdu", { numero: k + 1, coup: nomPoint(coups[k], n), perte })}</button>`;
    });
    const graphique = `<div><b>${t("chances")}</b><svg id="courbe" class="courbe" viewBox="0 0 300 120"
      preserveAspectRatio="none" role="img" aria-label="${t("courbe")}"></svg></div>`;
    $("infos").innerHTML = `${juges.length > 1 ? graphique : ""}<div class="erreurs">${boutons.join("")}</div>
      <details><summary>${t("exporter")}</summary>
      <textarea id="sgf" rows="4" readonly aria-label="${t("exporterAide")}"></textarea></details>`;
    $("sgf").value = sgf(partie);
    $("sgf").onfocus = () => $("sgf").select();
    for (const bouton of $("infos").querySelectorAll("[data-coup]")) {
      bouton.onclick = () => {
        va(Number(bouton.dataset.coup));
        $("goban").scrollIntoView({ block: "center" });
      };
    }
    if ($("courbe")) {
      $("courbe").onclick = (e) => {
        const cadre = $("courbe").getBoundingClientRect();
        const x = ((e.clientX - cadre.left) / cadre.width) * 300;
        va(Math.round(((x - COURBE.x) / COURBE.largeur) * coups.length));
      };
    }
  }
}

function texteResultat({ resultat, coul }) {
  if (typeof resultat === "string") return resultat; // partie gardée avant la version anglaise
  if (resultat.abandon) return t("abandon");
  const points = Math.abs(resultat.ecart);
  return t("resultat", { gagne: resultat.ecart > 0 === (coul === 1), points: nombre(points), pluriel: points >= 2 });
}

// Dit ce que vaut le coup affiché, et renvoie les marques à poser sur le plateau.
function commente() {
  const { partie } = ecran;
  const avis = partie.ana[coupVu];
  const { n, coups, positions, coul } = partie;
  const joue = coups[coupVu];
  const marques = {};
  if (!avis) {
    if (joue >= 0) marques[joue] = {};
    dit(t("coupDe", { joueur: positions[coupVu].trait === coul, coup: nomPoint(joue, n) }));
    return marques;
  }
  if (joue >= 0) marques[joue] = { l: "?", c: ROUGE };
  if (avis.m >= 0) marques[avis.m] = { l: "A", c: VERT };
  if (avis.m === joue) dit(t("premierChoix", nomPoint(joue, n)), "content");
  else {
    const { pierres, ko } = positions[coupVu];
    const raison = explique(n, pierres, ko, avis.m, coul);
    dit(t("jeProposais", { joue: nomPoint(joue, n), coup: nomPoint(avis.m, n), raison }), "pense");
  }
  return marques;
}

function courbe(juges, erreurs) {
  const { ana, coups } = ecran.partie;
  const x = (k) => (COURBE.x + (k / Math.max(1, coups.length)) * COURBE.largeur).toFixed(1);
  const y = (k) => (COURBE.y + (1 - ana[k].g) * COURBE.hauteur).toFixed(1);
  const points = juges.map((k) => `${x(k)},${y(k)}`).join(" ");
  const ronds = erreurs.map((k) => `<circle cx="${x(k)}" cy="${y(k)}" r="5" fill="var(--non)"/>`).join("");
  const repere = coupVu === null ? "" : `<path d="M${x(coupVu)} 6V114" stroke="var(--non)" stroke-width="2"/>`;
  return `<path d="M10 60H290" stroke="var(--doux)" stroke-dasharray="3 4"/>
    <polyline points="${points}" fill="none" stroke="var(--encre)" stroke-width="2.5" stroke-linejoin="round"/>${ronds}${repere}`;
}
