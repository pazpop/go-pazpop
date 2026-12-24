/* Le démarrage et la navigation entre les trois écrans : #lecons, #problemes, #partie. */
import { boutonSon } from "./son.js";
import { hautDePage } from "./panneau.js";
import { ouvrePartie } from "./partie/tour.js";
import { vueLecon } from "./lecons.js";
import { vueProbleme } from "./problemes.js";

const ECRANS = { "#lecons": () => vueLecon(), "#problemes": () => vueProbleme(), "#partie": ouvrePartie };

function navigue() {
  const adresse = ECRANS[location.hash] ? location.hash : "#lecons";
  for (const lien of document.querySelectorAll("nav a")) {
    if (lien.hash === adresse) lien.setAttribute("aria-current", "page");
    else lien.removeAttribute("aria-current");
  }
  ECRANS[adresse]();
}

addEventListener("hashchange", () => {
  navigue();
  hautDePage();
});
boutonSon();
navigue();
