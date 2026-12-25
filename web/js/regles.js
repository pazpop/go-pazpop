/* La page des règles : des fiches, chacune avec un petit plateau. Le contenu : donnees/regles.js. */
import { REGLES, STRATEGIES } from "./donnees/regles.js";
import { attends, estActuelle, nouvelleVue } from "./vue.js";
import { t, traduit } from "./i18n.js";
import { $ } from "./panneau.js";
import { dessin } from "./dessin.js";
import { images } from "./schema.js";

const PAUSE = 750; // millisecondes entre deux coups

let veille = null; // lance l'animation d'une fiche quand elle arrive à l'écran

export function vueRegles() {
  const vue = nouvelleVue();
  $("goban").replaceChildren(); // ses dégradés, cachés, serviraient à la place de ceux des schémas
  $("bas").innerHTML = `<h1>${t("reglesTitre")}</h1><p class="n">${t("reglesIntro")}</p>
    <div class="fiches">${REGLES.map(fiche).join("")}</div>
    <h2>${t("strategies")}</h2><p class="n">${t("strategiesIntro")}</p>
    <div class="fiches">${STRATEGIES.map(fiche).join("")}</div>
    <p class="n"><a href="#lecons">${t("versLecons")}</a></p>`;
  animeFiches([...REGLES, ...STRATEGIES], vue);
}

// Anime les fiches affichées dans #bas, dans l'ordre de `contenus`.
export function animeFiches(contenus, vue) {
  veille?.disconnect();
  veille = new IntersectionObserver(
    (vues) => {
      for (const { isIntersecting, target } of vues) {
        if (!isIntersecting) continue;
        veille.unobserve(target);
        target.dispatchEvent(new Event("visible"));
      }
    },
    { threshold: 0.8 },
  );
  const fiches = [...$("bas").querySelectorAll(".fiche")];
  contenus.forEach((contenu, i) => anime(fiches[i], images(contenu), vue));
}

export function fiche(contenu, i) {
  const nom = traduit(contenu.nom);
  const bouton = contenu.coups ? `<button class="b">${t("rejouerSchema")}</button>` : "";
  return `<article class="fiche"><div class="schema" role="img" aria-label="${t("schemaDe", nom)}"></div>
    <div><h3>${i + 1}. ${nom}</h3><p>${traduit(contenu.texte)}</p>${bouton}</div></article>`;
}

function anime(element, suite, vue) {
  const schema = element.querySelector(".schema");
  const montre = (image) => (schema.innerHTML = dessin(image));
  if (suite.length === 1) return montre(suite[0]);

  let essai = 0; // rejouer annule l'animation en cours
  async function joue() {
    const actuel = ++essai;
    for (const image of suite) {
      montre(image);
      await attends(PAUSE);
      if (essai !== actuel || !estActuelle(vue)) return;
    }
  }
  element.querySelector("button").onclick = joue;
  // Sans animation souhaitée : l'image finale, coups numérotés. Le bouton reste là pour la demander.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return montre(suite.at(-1));
  montre(suite[0]);
  schema.addEventListener("visible", joue, { once: true });
  veille.observe(schema);
}
