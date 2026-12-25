/* La mini-partie de la leçon sur l'atari : le premier qui capture gagne. Le joueur a Noir. */
import { BLANC, NOIR, Plateau } from "./moteur/plateau.js";
import { coupPremiereCapture, coupsEnAtari } from "./moteur/premierecapture.js";
import { attends, estActuelle, vueActuelle } from "./vue.js";
import { clac } from "./son.js";
import { dit } from "./panneau.js";
import { montre } from "./goban.js";
import { pourquoiPas } from "./coordonnees.js";
import { t } from "./i18n.js";

// gagne() et perdu() : appelés à la fin, quand le plateau montre la capture.
export function premiereCapture({ n, pierres, gagne, perdu }) {
  const vue = vueActuelle();
  const b = Plateau.depuis(n, pierres);
  let aMoi = true;

  const affiche = (marques = {}) =>
    montre({ n, pierres: b.pierres(), dernier: b.indice(b.dernier), marques, clic: aMoi ? clic : null });

  async function clic(i) {
    const p = b.point(i);
    if (!b.legal(p, NOIR)) {
      if (!b.cases[p]) dit(pourquoiPas(b, p), "oups");
      return;
    }
    const prises = b.joue(p, NOIR);
    aMoi = false;
    clac(prises > 0);
    affiche();
    if (prises) return gagne();
    dit(t("blancReflechit"), "pense");
    await attends(600);
    if (estActuelle(vue)) repond();
  }

  function repond() {
    const avant = b.pierres();
    const prises = b.joue(coupPremiereCapture(b), BLANC);
    clac(prises > 0);
    if (prises) {
      const prisesIci = b.pierres().flatMap((c, i) => (avant[i] === NOIR && !c ? [[i, {}]] : []));
      affiche(Object.fromEntries(prisesIci));
      dit(t("blancAPris", prises), "oups");
      return perdu();
    }
    aMoi = true;
    const menacees = b
      .pierres()
      .flatMap((c, i) => (c === NOIR && b.enAtari(b.point(i)) ? [[i, { anneau: true }]] : []));
    affiche(Object.fromEntries(menacees));
    if (coupsEnAtari(b, BLANC).length) dit(t("blancEnAtari"), "content");
    else if (menacees.length) dit(t("tuEsEnAtari"), "oups");
    else dit(t("aToiDeCapturer"));
  }

  affiche();
}
