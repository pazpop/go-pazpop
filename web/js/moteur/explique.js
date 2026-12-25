/* Pourquoi ce coup ? Une phrase à placer après « Je jouerais A : ». */
import { Plateau, adverse } from "./plateau.js";
import { t } from "../i18n.js";

export function explique(n, position, ko, indice, couleur) {
  if (indice < 0) return t("raisonPasser");
  const b = Plateau.depuis(n, position, ko);
  const p = b.point(indice);
  const chaines = (c) => [...new Set(b.directions.filter((d) => b.cases[p + d] === c).map((d) => b.tete[p + d]))];
  const total = (liste) => liste.reduce((somme, tete) => somme + b.taille(tete), 0);
  const amies = chaines(couleur);
  const adverses = chaines(adverse(couleur));

  const prises = adverses.filter((tete) => b.enAtari(tete));
  if (prises.length) return t("raisonCapture", total(prises));

  const apres = b.clone();
  apres.joue(p, couleur);
  const sauvees = amies.filter((tete) => b.enAtari(tete));
  if (sauvees.length && !apres.enAtari(p)) return t("raisonSauve", total(sauvees));
  if (amies.length > 1) {
    return t("raisonRelie", apres.taille(p));
  }
  const menacees = adverses.filter((tete) => apres.enAtari(tete));
  if (menacees.length) return t("raisonAtari", total(menacees));
  if (adverses.length > 1) return t("raisonSepare");

  const ligne = b.ligne(p);
  if (!b.presPierre(p, 2)) {
    return t(ligne <= 4 && n > 9 ? "raisonZoneLibreBord" : "raisonZoneLibre");
  }
  if (adverses.length && amies.length) return t("raisonContact");
  if (adverses.length) return t("raisonGene");
  if (amies.length) return t("raisonProlonge");
  return t(ligne <= 2 ? "raisonFrontiere" : "raisonInfluence");
}
