/* Le coup de l'IA : la recherche, plus l'ouverture dans les coins, l'arrêt de la partie et les erreurs voulues
   des petits niveaux. */
import { NOIR, Plateau } from "./plateau.js";
import { cherche } from "./recherche.js";
import { compte } from "./score.js";
import { estReglee, indecis } from "./fin.js";

// En dessous, une recherche est trop courte pour juger si la partie est finie.
const SIMS_POUR_JUGER = 60;
const SIMS_APRES_PASSE = 400; // l'adversaire propose de finir : même un petit niveau y regarde de près

/* question : celle de `cherche`, plus `erreur` (part de coups joués au hasard, de 0 à 1) et `dernierPasse`
   (l'adversaire vient de passer). Renvoie l'indice du coup, -1 pour passer. */
export function coupIA(question) {
  const coin = coinLibre(question);
  if (coin >= 0) return coin;
  const r = cherche(question);
  if (partieFinie(question, r)) return -1;
  const coup = r.coups[0].p;
  if (coup >= 0 && question.erreur && Math.random() < question.erreur) return coupFaible(question) ?? coup;
  return coup;
}

function partieFinie(question, recherche) {
  const { n, pierres, komi, trait, dernierPasse } = question;
  const aRefaire = dernierPasse && question.sims < SIMS_APRES_PASSE;
  const { own, sims } = aRefaire ? cherche({ ...question, sims: SIMS_APRES_PASSE }) : recherche;
  if (sims <= SIMS_POUR_JUGER) return false;
  if (estReglee(pierres, own)) return true;
  const disputes = indecis(own).length;
  if (!dernierPasse || disputes >= 4) return false;
  if (!disputes) return true;
  // L'adversaire passe et presque tout est réglé : on passe aussi, si on gagne.
  const morts = pierres.map((c, i) => c && (c === NOIR ? own[i] < -0.4 : own[i] > 0.4));
  const { noir, blanc } = compte(n, pierres, morts);
  return noir - blanc - komi > 0 === (trait === NOIR);
}

// Un coup au hasard, mais jamais absurde : ni œil bouché, ni première ligne, ni pierre donnée.
function coupFaible({ n, pierres, ko, dernier, trait, interdits = [] }) {
  const b = Plateau.depuis(n, pierres, ko, dernier);
  const choix = b
    .pointsVides()
    .filter((p) => !b.oeil(p, trait) && b.legal(p, trait) && b.ligne(p) > 1 && b.libertesApres(p, trait, 2) > 1)
    .map((p) => b.indice(p))
    .filter((i) => !interdits.includes(i));
  return choix.length ? auHasard(choix) : null;
}

// En début de partie sur 13 × 13 et 19 × 19 : un point dans un coin encore vide, ou -1.
function coinLibre({ n, pierres, ko }) {
  const grand = n > 13;
  if (n < 13 || pierres.filter(Boolean).length > (grand ? 12 : 8)) return -1;
  const cote = grand ? 6 : 5;
  const choix = [];
  for (const [droite, bas] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]) {
    const indice = (x, y) => (bas ? n - 1 - y : y) * n + (droite ? n - 1 - x : x);
    let libre = true;
    for (let y = 0; y < cote; y++) for (let x = 0; x < cote; x++) if (pierres[indice(x, y)]) libre = false;
    if (!libre) continue;
    const [x, y] = auHasard([
      [3, 3],
      [3, 2],
      [2, 3],
    ]);
    choix.push(indice(x, y));
  }
  if (!choix.length) return -1;
  // Une chaîne en atari passe avant.
  const b = Plateau.depuis(n, pierres, ko);
  if (pierres.some((c, i) => c && b.enAtari(b.point(i)))) return -1;
  return auHasard(choix);
}

const auHasard = (liste) => liste[(Math.random() * liste.length) | 0];
