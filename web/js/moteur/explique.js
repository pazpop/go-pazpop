/* Pourquoi ce coup ? Une phrase en français, à placer après « Je jouerais A : ». */
import { Plateau, adverse } from "./plateau.js";

const pierres = (nombre) => (nombre > 1 ? nombre + " pierres" : "une pierre");

export function explique(n, position, ko, indice, couleur) {
  if (indice < 0) return "il ne reste rien d'utile à jouer.";
  const b = Plateau.depuis(n, position, ko);
  const p = b.point(indice);
  const chaines = (c) => [...new Set(b.directions.filter((d) => b.cases[p + d] === c).map((d) => b.tete[p + d]))];
  const total = (liste) => pierres(liste.reduce((somme, t) => somme + b.taille(t), 0));
  const amies = chaines(couleur);
  const adverses = chaines(adverse(couleur));

  const prises = adverses.filter((t) => b.enAtari(t));
  if (prises.length) return `il capture ${total(prises)}.`;

  const apres = b.clone();
  apres.joue(p, couleur);
  const sauvees = amies.filter((t) => b.enAtari(t));
  if (sauvees.length && !apres.enAtari(p)) return `il sauve ${total(sauvees)} en atari.`;
  if (amies.length > 1) {
    return `il relie tes groupes : une chaîne de ${apres.taille(p)} pierres est plus difficile à attaquer.`;
  }
  const menacees = adverses.filter((t) => apres.enAtari(t));
  if (menacees.length) return `il met ${total(menacees)} en atari.`;
  if (adverses.length > 1) return "il sépare deux groupes adverses.";

  const ligne = b.ligne(p);
  if (!b.presPierre(p, 2)) {
    return ligne <= 4 && n > 9
      ? "il prend une zone encore libre, à bonne hauteur du bord."
      : "il occupe une grande zone encore libre.";
  }
  if (adverses.length && amies.length) return "il renforce ta position au contact et réduit les libertés adverses.";
  if (adverses.length) return "il gêne le développement adverse au contact.";
  if (amies.length) return "il prolonge ton groupe et lui donne des libertés.";
  return ligne <= 2 ? "il protège la frontière de ton territoire." : "il agrandit ta zone d'influence.";
}
