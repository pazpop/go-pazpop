/* Le démarrage, la langue et la navigation entre les écrans : #lecons, #problemes, #partie, #regles. */
import { changeLangue, traduitPage } from "./i18n.js";
import { $, hautDePage } from "./panneau.js";
import { boutonSon } from "./son.js";
import { ouvrePartie } from "./partie/tour.js";
import { vueLecon } from "./lecons.js";
import { vueProbleme } from "./problemes.js";
import { vueRegles } from "./regles.js";

const ECRANS = {
  "#lecons": () => vueLecon(),
  "#problemes": () => vueProbleme(),
  "#partie": ouvrePartie,
  "#regles": vueRegles,
};

function navigue() {
  const adresse = ECRANS[location.hash] ? location.hash : "#lecons";
  for (const lien of document.querySelectorAll("nav a")) {
    if (lien.hash === adresse) lien.setAttribute("aria-current", "page");
    else lien.removeAttribute("aria-current");
  }
  document.querySelector("main").hidden = adresse === "#regles"; // une page à lire, sans le grand plateau
  ECRANS[adresse]();
}

addEventListener("hashchange", () => {
  navigue();
  hautDePage();
});
$("langue").onclick = () => {
  changeLangue();
  traduitPage();
  navigue();
};
traduitPage();
boutonSon();
navigue();
