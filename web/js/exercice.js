/* Un exercice vérifié par le solveur, pour les leçons et les problèmes. Le joueur a toujours Noir.
   mode : prend (capturer la chaîne visée), sauve, vit (faire deux yeux), tue (les empêcher) */
import { BLANC, NOIR, Plateau } from "./moteur/plateau.js";
import { Capture } from "./moteur/capture.js";
import { VieMort, zoneDe } from "./moteur/viemort.js";
import { attends, estActuelle, nouvelleVue } from "./vue.js";
import { actions, dit } from "./panneau.js";
import { clac } from "./son.js";
import { montre } from "./goban.js";
import { pourquoiPas } from "./coordonnees.js";

/* cible : indice d'une pierre de la chaîne visée ; prof : profondeur de lecture (voir moteur/capture.js)
   reussi(premier) : appelé à la réussite, `premier` si c'est sans erreur ni indice ; rate() : à chaque erreur */
export function exercice({ n, pierres, cible, mode, prof = 2, consigne, reussi, rate = () => {} }) {
  const vue = nouvelleVue();
  const visee = Plateau.depuis(n, pierres).point(cible);
  const vieMort = mode === "vit" || mode === "tue" ? new VieMort(zoneDe(Plateau.depuis(n, pierres), visee)) : null;
  let b;
  let dernier;
  let bloque;
  let sansFaute = true;
  let essai = 0; // un essai recommencé annule les réponses en attente du précédent

  function affiche(marques = {}) {
    const triangle = b.cases[visee] ? { [cible]: { anneau: true } } : {};
    montre({ n, pierres: b.pierres(), dernier, marques: { ...triangle, ...marques }, clic });
  }

  function commence() {
    essai++;
    b = Plateau.depuis(n, pierres);
    dernier = -1;
    bloque = false;
    dit(consigne);
    affiche();
    actions([["Un indice", indice]]);
  }

  function indice() {
    commence();
    sansFaute = false;
    rate();
    const p = solution();
    if (p <= 0) return;
    affiche({ [b.indice(p)]: {} });
    dit("Regarde le point rouge. Avant de jouer, essaie d'imaginer la réponse blanche.", "pense");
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
      return { reponse, message: "Blanc capture quand même. Regarde sa réponse." };
    }
    if (mode === "vit") {
      return { reponse: vieMort.tue(b, visee), message: "Blanc joue ici et ton groupe n'a plus deux yeux." };
    }
    if (!b.cases[visee]) return { reponse: 0 };
    if (mode === "prend") {
      const reponse = new Capture().defend(b, visee, prof - (b.enAtari(visee) ? 0 : 1));
      const message =
        reponse > 0 ? "Pas encore : Blanc s'échappe comme ceci." : "Trop lent : la chaîne garde trop de libertés.";
      return { reponse, message };
    }
    const reponse = vieMort.vit(b, visee);
    return { reponse, message: reponse > 0 ? "Blanc joue ici et fait deux yeux." : "Blanc a déjà deux yeux assurés." };
  }

  async function echec(reponse, message) {
    sansFaute = false;
    rate();
    dit(message, "oups");
    const actuel = memeEssai();
    await attends(700);
    if (!actuel()) return;
    if (reponse > 0) {
      b.joue(reponse, BLANC);
      dernier = b.indice(reponse);
      clac(!b.cases[visee]);
      affiche();
    }
    actions([
      ["Réessayer", commence, { fort: true }],
      ["Un indice", indice],
    ]);
  }

  // La chaîne blanche est perdue, mais fuit vers le point qui lui donne le plus de libertés.
  async function resiste() {
    const actuel = memeEssai();
    await attends(450);
    if (!actuel()) return;
    let fuite = 0;
    let max = -1;
    for (const p of b.libertes(visee)) {
      if (!b.legal(p, BLANC)) continue;
      const apres = b.clone();
      apres.joue(p, BLANC);
      const libertes = apres.libertes(p).length;
      if (libertes > max) {
        max = libertes;
        fuite = p;
      }
    }
    if (fuite) {
      b.joue(fuite, BLANC);
      dernier = b.indice(fuite);
      clac();
    }
    bloque = false;
    affiche();
    dit("Oui, continue. Blanc résiste.", "content");
  }

  commence();
}
