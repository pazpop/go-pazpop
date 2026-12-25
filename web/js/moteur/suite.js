/* Après une erreur du joueur (Noir), la suite de coups qui la montre jusqu'au bout.
   Blanc joue les réponses prouvées par les solveurs ; Noir résiste de son mieux. */
import { BLANC, NOIR, PASSE, VIDE } from "./plateau.js";
import { Capture } from "./capture.js";

const MAX_TOURS = 30; // garde-fou : les suites réelles sont bien plus courtes
const MAX_POURSUITES = 3; // coups noirs montrés quand la chaîne blanche s'échappe

/* mode : prend, sauve, vit ou tue (voir exercice.js) ; b : le plateau après l'erreur, à Blanc de jouer ;
   t : la chaîne visée ; prof : la profondeur qui reste à lire ; vieMort : le solveur de l'exercice (vit et tue).
   Renvoie { coups: [{ p, couleur }], b: le plateau final, fin }.
   fin : "capture" (la chaîne noire est prise), "echappe" (la chaîne blanche ne l'est pas) ou "yeux" (Noir ne peut
   plus jouer dans le groupe blanc) ; absent si rien n'est conclu à temps. */
export function suite(mode, b, t, prof, vieMort) {
  const partie = { b: b.clone(), coups: [], deja: [b.cle()] };
  let fin;
  if (mode === "sauve") fin = montreCapture(partie, t, prof);
  else if (mode === "prend") fin = montreFuite(partie, t, prof);
  else if (mode === "vit") fin = montreMort(partie, t, vieMort);
  else fin = montreVie(partie, t, vieMort);
  return { coups: partie.coups, b: partie.b, fin };
}

function joue(partie, p, couleur) {
  partie.b.joue(p, couleur);
  if (p === PASSE) return;
  partie.coups.push({ p, couleur });
  partie.deja.push(partie.b.cle());
}

// Parmi ces points, le coup qui laisse le plus de libertés à la pierre posée ; PASSE si aucun n'est permis.
export function meilleureFuite(b, points, couleur) {
  let choix = PASSE;
  let max = -1;
  for (const p of points) {
    if (!b.legal(p, couleur)) continue;
    const apres = b.clone();
    apres.joue(p, couleur);
    const libertes = apres.libertes(p).length;
    if (libertes > max) {
      max = libertes;
      choix = p;
    }
  }
  return choix;
}

// Blanc capture la chaîne noire.
function montreCapture(partie, t, prof) {
  const { b } = partie;
  const solveur = new Capture();
  for (let tour = 0; tour < MAX_TOURS; tour++) {
    joue(partie, solveur.attaque(b, t, prof), BLANC);
    if (b.cases[t] === VIDE) return "capture";
    if (!b.enAtari(t)) prof--; // un coup lent de moins, comme dans la lecture du solveur
    joue(partie, meilleureFuite(b, b.libertes(t), NOIR), NOIR);
  }
}

// Blanc empêche deux yeux, puis capture le groupe noir.
function montreMort(partie, t, solveur) {
  const { b, deja } = partie;
  for (let tour = 0; tour < MAX_TOURS; tour++) {
    joue(partie, solveur.tue(b, t, deja), BLANC);
    if (b.cases[t] === VIDE) return "capture";
    joue(partie, meilleureFuite(b, solveur.zone, NOIR), NOIR);
  }
}

// La chaîne blanche s'échappe malgré la poursuite.
function montreFuite(partie, t, prof) {
  const { b } = partie;
  const solveur = new Capture();
  for (let poursuite = 0; ; poursuite++) {
    joue(partie, coupQuiSauve(), BLANC);
    if (poursuite === MAX_POURSUITES || b.libertes(t, 4).length > 3) return "echappe";
    const pression = plusForteAttaque(b, t);
    if (pression === PASSE) return "echappe";
    const apres = b.clone();
    apres.joue(pression, NOIR);
    // Un coup lent de trop : le solveur n'a rien prouvé au-delà, on ne montre pas plus.
    if (!apres.enAtari(t) && --prof <= 0) return "echappe";
    joue(partie, pression, NOIR);
  }

  // Le coup du solveur ; s'il suffit de passer, une fuite qui garde la chaîne hors d'atteinte.
  function coupQuiSauve() {
    const p = solveur.defend(b, t, prof);
    if (p > 0) return p;
    const sures = b.libertes(t).filter((l) => {
      if (!b.legal(l, BLANC)) return false;
      const apres = b.clone();
      apres.joue(l, BLANC);
      return !solveur.attaque(apres, t, prof);
    });
    return meilleureFuite(b, sures, BLANC);
  }
}

// Le coup noir qui laisse le moins de libertés à la chaîne, sans se mettre lui-même en atari.
function plusForteAttaque(b, t) {
  let choix = PASSE;
  let min = Infinity;
  for (const p of b.libertes(t)) {
    if (!b.legal(p, NOIR) || b.libertesApres(p, NOIR, 2) < 2) continue;
    const apres = b.clone();
    apres.joue(p, NOIR);
    const libertes = apres.libertes(t).length;
    if (libertes < min) {
      min = libertes;
      choix = p;
    }
  }
  return choix;
}

// Blanc fait deux yeux, et Noir essaie d'entrer jusqu'à ne plus pouvoir.
function montreVie(partie, t, solveur) {
  const { b, deja } = partie;
  for (let tour = 0; tour < MAX_TOURS; tour++) {
    const reponse = solveur.vit(b, t, deja);
    joue(partie, Math.max(PASSE, reponse), BLANC);
    const entree = meilleureFuite(b, solveur.zone, NOIR);
    if (entree === PASSE) return "yeux";
    joue(partie, entree, NOIR);
  }
}
