/* La langue du jeu. Les textes de l'interface sont dans textes/ ; ceux d'une leçon, à côté de son plateau.
   Partout, un texte est écrit { fr, en }. */
import { garde, sauvegarde } from "./sauvegarde.js";
import { ACCUEIL } from "./textes/accueil.js";
import { COMMUN } from "./textes/commun.js";
import { EXERCICES } from "./textes/exercices.js";
import { PARTIE } from "./textes/partie.js";

export const TEXTES = { ...ACCUEIL, ...COMMUN, ...EXERCICES, ...PARTIE };

// La langue choisie, sinon celle du navigateur : le français, ou l'anglais pour toutes les autres.
export function langue() {
  return sauvegarde.langue ?? (navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en");
}

export function changeLangue() {
  sauvegarde.langue = langue() === "fr" ? "en" : "fr";
  garde();
}

// La version d'un { fr, en } dans la langue du jeu.
export const traduit = (texte) => texte[langue()];

// Un texte de l'interface. Certains sont des fonctions, qui attendent des valeurs (nombres, coups…).
export function t(cle, valeurs) {
  const texte = traduit(TEXTES[cle]);
  return typeof texte === "function" ? texte(valeurs) : texte;
}

export const nombre = (n) => n.toLocaleString(langue());
export const pourcent = (part) => part.toLocaleString(langue(), { style: "percent", maximumFractionDigits: 0 });

/* Les textes fixes de la page : data-t="clé" pour le contenu, data-t-aria="clé" pour le nom lu à voix haute. */
export function traduitPage() {
  document.documentElement.lang = langue();
  document.title = t("titrePage");
  for (const element of document.querySelectorAll("[data-t]")) element.textContent = t(element.dataset.t);
  for (const element of document.querySelectorAll("[data-t-aria]")) {
    element.setAttribute("aria-label", t(element.dataset.tAria));
  }
}
