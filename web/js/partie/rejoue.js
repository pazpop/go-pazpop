/* Rejouer ses erreurs : la position d'avant le coup, et l'IA qui juge la nouvelle réponse.
   Appelé par la revue d'une partie et par l'écran des problèmes. */
import { apresLeCoup, estBon, pierresDe, plateauDe, range } from "./erreurs.js";
import { actions, dit, entete, videInfos } from "../panneau.js";
import { attends, estActuelle, nouvelleVue } from "../vue.js";
import { garde, sauvegarde } from "../sauvegarde.js";
import { nomPoint, pourquoiPas } from "../coordonnees.js";
import { pourcent, t } from "../i18n.js";
import { ROUGE, VERT } from "../dessin.js";
import { aujourdhui } from "../revision.js";
import { calcule } from "../calcul.js";
import { clac } from "../son.js";
import { explique } from "../moteur/explique.js";
import { Plateau } from "../moteur/plateau.js";
import { montre } from "../goban.js";

const SIMS = 9000; // plus que pendant la partie : le verdict sur un coup limite changerait d'un essai à l'autre

// erreurs : voir erreurs.js ; retour : le bouton qui quitte, { texte, action }
export function rejoue(erreurs, retour, numero = 0) {
  const vue = nouvelleVue();
  const erreur = erreurs[numero];
  const { n, joue, m, coul } = erreur;
  const pierres = pierresDe(erreur);
  const demande = (coup) => calcule("cherche", { ...apresLeCoup(erreur, coup), sims: SIMS, ms: 4000 });
  const reference = demande(m); // calculée pendant que le joueur cherche
  const raison = explique(n, pierres, erreur.ko, m, coul);
  const quitte = [retour.texte, retour.action];
  let inscrit = false; // seul le premier résultat compte

  entete(t("rejouerErreurs"), t("erreurSur", { numero: numero + 1, total: erreurs.length }));
  videInfos();
  commence();

  function commence() {
    dit(t("trouveMieux", { joue: nomPoint(joue, n), couleur: t(coul === 1 ? "noir" : "blanc") }));
    affiche({ [joue]: { l: "?", c: ROUGE } }, clic);
    actions([[t("voirReponse"), voirReponse], quitte]);
  }

  function affiche(marques, auClic = null, position = { pierres, dernier: erreur.dernier }) {
    montre({ n, ...position, trait: coul, confirme: true, marques, clic: auClic });
  }

  async function clic(i) {
    const b = plateauDe(erreur);
    const p = b.point(i);
    if (b.cases[p]) return;
    if (i === joue) return dit(t("memeCoup"), "oups");
    if (!b.legal(p, coul)) return dit(pourquoiPas(b, p), "oups");
    if (erreur.interdits.includes(i)) return dit(t("superko"), "oups");
    const apres = apresLeCoup(erreur, i);
    clac(b.joue(p, coul) > 0);
    affiche({}, null, apres);
    actions([quitte]);
    dit(t("jeRegarde"), "pense");
    if (i === m) {
      await attends(400);
      if (estActuelle(vue)) reussi(i, apres);
      return;
    }
    const [mieux, reponse] = await Promise.all([reference, demande(i)]);
    if (!estActuelle(vue)) return;
    const ecart = reponse.gain - mieux.gain; // gains de l'adversaire
    if (estBon(1 - mieux.gain, 1 - reponse.gain)) reussi(i, apres);
    else rate(apres, reponse.coups[0].p, ecart);
  }

  function reussi(i, apres) {
    inscris(true);
    if (i === m) dit(t("memeChoix", raison), "content");
    else dit(t("marcheAussi", { joue: nomPoint(i, n), coup: nomPoint(m, n), raison }), "content");
    // Le coup de l'IA reste vide, sauf si la capture du joueur a changé le plateau.
    affiche(i === m || apres.pierres[m] ? {} : { [m]: { l: "A", c: VERT } }, null, apres);
    termine();
  }

  // Montre la réponse adverse qui punit le coup.
  function rate(apres, punition, ecart) {
    inscris(false);
    const suite = Plateau.depuis(n, apres.pierres, apres.ko);
    suite.joue(suite.point(punition), apres.trait);
    affiche({}, null, { pierres: suite.pierres(), dernier: punition });
    if (punition >= 0) clac();
    dit(t("perdEncore", { perte: pourcent(ecart), punition: punition < 0 ? "" : nomPoint(punition, n) }), "oups");
    actions([[t("reessayer"), commence, { fort: true }], [t("voirReponse"), voirReponse], quitte]);
  }

  function voirReponse() {
    inscris(false);
    dit(t("voiciReponse", { coup: nomPoint(m, n), raison }), "pense");
    affiche({ [joue]: { l: "?", c: ROUGE }, [m]: { l: "A", c: VERT } });
    termine();
  }

  function termine() {
    const reste = numero + 1 < erreurs.length;
    const suivante = [t("erreurSuivante"), () => rejoue(erreurs, retour, numero + 1), { fort: true }];
    actions(reste ? [suivante, quitte] : [[...quitte, { fort: true }]]);
  }

  function inscris(reussite) {
    if (inscrit) return;
    inscrit = true;
    sauvegarde.erreurs = range(sauvegarde.erreurs, erreur, reussite, aujourdhui());
    garde();
  }
}
