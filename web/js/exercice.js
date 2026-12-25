/* Un exercice vérifié par le solveur, pour les leçons et les problèmes. Le joueur a toujours Noir.
   mode : prend (capturer la chaîne visée), sauve, vit (faire deux yeux), tue (les empêcher) */
import { BLANC, NOIR, VIDE, Plateau } from "./moteur/plateau.js";
import { Capture } from "./moteur/capture.js";
import { meilleureFuite, suite } from "./moteur/suite.js";
import { VieMort, zoneDe } from "./moteur/viemort.js";
import { attends, estActuelle, nouvelleVue } from "./vue.js";
import { actions, dit } from "./panneau.js";
import { clac } from "./son.js";
import { montre } from "./goban.js";
import { VERT } from "./dessin.js";
import { pourquoiPas } from "./coordonnees.js";
import { t } from "./i18n.js";

const CONCLUSIONS = { capture: "suiteCapture", yeux: "suiteYeux", echappe: "suiteEchappe" };

/* cible : indice d'une pierre de la chaîne visée ; prof : profondeur de lecture (voir moteur/capture.js)
   reussi(premier) : appelé à la réussite, `premier` si c'est sans erreur ni indice ; rate() : à chaque erreur */
export function exercice({ n, pierres, cible, mode, prof = 2, consigne, reussi, rate = () => {} }) {
  const vue = nouvelleVue();
  const visee = Plateau.depuis(n, pierres).point(cible);
  const vieMort = mode === "vit" || mode === "tue" ? new VieMort(zoneDe(Plateau.depuis(n, pierres), visee)) : null;
  let b;
  let dernier;
  let tour; // le début du tour, { b, dernier } : un indice repart de là, même après une erreur
  let bloque;
  let sansFaute = true;
  let essai = 0; // un essai recommencé annule les réponses en attente du précédent

  function affiche(marques = {}) {
    const triangle = b.cases[visee] ? { [cible]: { anneau: true } } : {};
    montre({ n, pierres: b.pierres(), dernier, marques: { ...triangle, ...marques }, clic });
  }

  function commence() {
    tour = { b: Plateau.depuis(n, pierres), dernier: -1 };
    reprendsLeTour();
    dit(consigne);
  }

  function reprendsLeTour() {
    essai++;
    b = tour.b.clone();
    dernier = tour.dernier;
    bloque = false;
    affiche();
    actions([[t("indice"), indice]]);
  }

  function indice() {
    reprendsLeTour();
    sansFaute = false;
    rate();
    const p = solution();
    if (p <= 0) return;
    affiche({ [b.indice(p)]: {} });
    dit(t("regardeIndice"), "pense");
  }

  function solution() {
    if (mode === "vit") return vieMort.vit(b, visee);
    if (mode === "tue") return vieMort.tue(b, visee);
    const solveur = new Capture();
    if (mode === "prend") return solveur.attaque(b, visee, prof);
    return b.pointsVides().find((p) => {
      if (!b.legal(p, NOIR)) return false;
      const apres = b.clone();
      apres.joue(p, NOIR);
      return !solveur.attaque(apres, visee, prof);
    });
  }

  async function clic(i) {
    if (bloque) return;
    const p = b.point(i);
    if (!b.legal(p, NOIR)) {
      if (!b.cases[p]) dit(pourquoiPas(b, p), "oups");
      return;
    }
    const prises = b.joue(p, NOIR);
    dernier = i;
    bloque = true;
    clac(prises > 0);
    affiche();
    const actuel = memeEssai();
    await attends(60); // laisse la pierre s'afficher avant le calcul
    if (!actuel()) return;
    const { reponse, message } = juge();
    if (reponse) return echec(reponse, message);
    if (mode === "prend" && b.cases[visee]) return resiste();
    reussi(sansFaute);
  }

  const memeEssai = () => {
    const depart = essai;
    return () => estActuelle(vue) && essai === depart;
  };

  // La réponse de Blanc qui réfute le coup (-1 : il peut même passer), ou 0 si le coup est bon.
  function juge() {
    if (mode === "sauve") {
      const reponse = b.cases[visee] ? new Capture().attaque(b, visee, prof) : -1;
      return { reponse, message: t("blancCapture") };
    }
    if (mode === "vit") {
      return { reponse: vieMort.tue(b, visee), message: t("plusDeuxYeux") };
    }
    if (!b.cases[visee]) return { reponse: 0 };
    if (mode === "prend") {
      const reponse = new Capture().defend(b, visee, prof - (b.enAtari(visee) ? 0 : 1));
      const message = reponse > 0 ? t("blancSechappe") : t("tropLent");
      return { reponse, message };
    }
    const reponse = vieMort.vit(b, visee);
    return { reponse, message: reponse > 0 ? t("blancFaitDeuxYeux") : t("blancADeuxYeux") };
  }

  async function echec(reponse, message) {
    sansFaute = false;
    rate();
    dit(message, "oups");
    const actuel = memeEssai();
    await attends(700);
    if (!actuel()) return;
    const depart = b.clone();
    if (reponse > 0) {
      b.joue(reponse, BLANC);
      dernier = b.indice(reponse);
      clac(!b.cases[visee]);
      affiche();
    }
    actions([
      [t("reessayer"), commence, { fort: true }],
      // Une chaîne déjà capturée sous ses yeux n'a pas besoin d'explication.
      b.cases[visee] ? [t("montrePourquoi"), () => montrePourquoi(depart)] : null,
      [t("indice"), indice],
    ]);
  }

  // Rejoue la suite de l'erreur jusqu'au bout, coups numérotés. `depart` : le plateau juste après l'erreur.
  async function montrePourquoi(depart) {
    essai++;
    const actuel = memeEssai();
    const lecture = prof - (mode === "prend" && !depart.enAtari(visee) ? 1 : 0);
    const { coups, fin } = suite(mode, depart, visee, lecture, vieMort);
    b = depart.clone();
    const numeros = {};
    dit(t("jeDeroule"), "pense");
    affiche();
    for (const [k, { p, couleur }] of coups.entries()) {
      await attends(800);
      if (!actuel()) return;
      const prises = b.joue(p, couleur);
      dernier = b.indice(p);
      numeros[dernier] = { l: k + 1 };
      for (const i of Object.keys(numeros)) if (!b.cases[b.point(Number(i))]) delete numeros[i];
      clac(prises > 0);
      affiche(numeros);
    }
    if (!fin) return;
    let verts = [];
    if (fin === "echappe") verts = b.libertes(visee);
    if (fin === "yeux") verts = vieMort.zone.filter((p) => b.cases[p] === VIDE);
    affiche({ ...numeros, ...Object.fromEntries(verts.map((p) => [b.indice(p), { c: VERT }])) });
    dit(t(CONCLUSIONS[fin], verts.length));
  }

  // La chaîne blanche est perdue, mais fuit vers le point qui lui donne le plus de libertés.
  async function resiste() {
    const fuite = meilleureFuite(b, b.libertes(visee), BLANC);
    const apres = b.clone();
    if (fuite) apres.joue(fuite, BLANC);
    // Dès maintenant : un indice demandé pendant l'attente porte déjà sur le coup suivant.
    tour = { b: apres, dernier: fuite ? b.indice(fuite) : dernier };
    const actuel = memeEssai();
    await attends(450);
    if (!actuel()) return;
    if (fuite) clac();
    reprendsLeTour();
    dit(t("blancResiste"), "content");
  }

  commence();
}
