/* La recherche de l'IA : un arbre de coups, évalué par des parties simulées (Monte-Carlo, avec RAVE :
   un coup joué plus tard dans une simulation renseigne aussi sur ce coup joué tout de suite). */
import { BLANC, NOIR, PASSE, Plateau, adverse } from "./plateau.js";
import { estMotif } from "./motifs.js";
import { ecart, simule } from "./simulation.js";

// Plus haut : la recherche se fie plus longtemps à RAVE avant de croire les vraies visites.
const CONFIANCE_RAVE = 3500;
// Un coup est développé (ses réponses étudiées) après ce nombre de passages.
const PASSAGES_AVANT_DEVELOPPER = 2;

/* question = { n, pierres, ko, dernier, trait, komi, sims, ms, interdits }
   sims : nombre de simulations ; ms : durée maximale ; interdits : indices refusés par le superko.
   Réponse : `coups` du plus au moins étudié ({ p: indice, n: passages, g: chances de gagner }), `gain` du premier,
   `sims` faites, et `own` : pour chaque point, de -1 (sûrement à Blanc) à 1 (sûrement à Noir). */
export function cherche(question) {
  const { n, trait, komi } = question;
  const depart = Plateau.depuis(n, question.pierres, question.ko, question.dernier);
  const interdits = new Set((question.interdits || []).map((i) => depart.point(i)));
  const racine = noeud(PASSE, 0, 0);
  racine.fils = developpe(depart, trait, interdits);

  const b = new Plateau(n);
  const appartenance = new Float64Array(depart.cases.length);
  const premierJoueur = new Uint8Array(depart.cases.length); // qui a joué en premier sur chaque point
  const fin = Date.now() + (question.ms || Infinity);
  let faites = 0;
  for (; faites < question.sims; faites++) {
    if ((faites & 15) === 0 && Date.now() > fin) break;
    b.copieDe(depart);
    premierJoueur.fill(0);
    const { chemin, couleur, passes } = descend(racine, b, trait, premierJoueur);
    const score = passes < 2 ? simule(b, couleur, appartenance, premierJoueur) : ecart(b, appartenance);
    remonte(chemin, trait, score > komi ? NOIR : BLANC, premierJoueur);
  }

  const coups = racine.fils
    .map((f) => ({ p: depart.indice(f.coup), n: f.passages, g: f.gagnees / f.visites }))
    .sort((x, y) => y.n - x.n || y.g - x.g);
  const own = Array.from({ length: n * n }, (_, i) => appartenance[depart.point(i)] / Math.max(1, faites));
  return { coups: coups.slice(0, 8), gain: coups[0].g, sims: faites, own };
}

// `visites` et `gagnees` partent d'un a priori ; `passages` ne compte que les vraies visites.
const noeud = (coup, visites, gagnees) => ({
  coup,
  visites,
  gagnees,
  passages: 0,
  visitesRave: 0,
  gagneesRave: 0,
  fils: null,
});

// Suit les meilleurs coups connus jusqu'à une position pas encore développée.
function descend(racine, b, couleur, premierJoueur) {
  const chemin = [racine];
  let actuel = racine;
  let passes = 0;
  while (actuel.fils && passes < 2) {
    actuel = meilleur(actuel.fils);
    chemin.push(actuel);
    b.joue(actuel.coup, couleur);
    if (actuel.coup === PASSE) passes++;
    else {
      passes = 0;
      if (!premierJoueur[actuel.coup]) premierJoueur[actuel.coup] = couleur;
    }
    couleur = adverse(couleur);
    if (!actuel.fils && actuel.passages >= PASSAGES_AVANT_DEVELOPPER && passes < 2) actuel.fils = developpe(b, couleur);
  }
  return { chemin, couleur, passes };
}

// Inscrit le résultat dans chaque nœud traversé. `couleur` est celle qui joue après le nœud.
function remonte(chemin, couleur, gagnant, premierJoueur) {
  chemin.forEach((nd, i) => {
    if (i > 0) {
      nd.visites++;
      nd.passages++;
      if (gagnant === couleur) nd.gagnees++;
      couleur = adverse(couleur);
    }
    if (!nd.fils) return;
    for (const f of nd.fils) {
      if (f.coup === PASSE || premierJoueur[f.coup] !== couleur) continue;
      f.visitesRave++;
      if (gagnant === couleur) f.gagneesRave++;
    }
  });
}

function meilleur(fils) {
  let choix = null;
  let max = -1;
  for (const f of fils) {
    let note = f.gagnees / f.visites;
    if (f.visitesRave > 0) {
      const part = f.visitesRave / (f.visitesRave + f.visites + (f.visitesRave * f.visites) / CONFIANCE_RAVE);
      note = (part * f.gagneesRave) / f.visitesRave + (1 - part) * note;
    }
    note += Math.random() * 1e-4; // départage les égalités
    if (note > max) {
      max = note;
      choix = f;
    }
  }
  return choix;
}

function developpe(b, couleur, interdits) {
  const fils = [];
  for (const p of b.pointsVides()) {
    if (b.oeil(p, couleur) || !b.legal(p, couleur) || interdits?.has(p)) continue;
    fils.push(noeud(p, ...aPriori(b, p, couleur)));
  }
  if (!fils.length || b.nbVides < b.n * b.n * 0.3) fils.push(noeud(PASSE, 10, b.dernier === PASSE ? 5 : 2));
  return fils;
}

/* Ce qu'on pense d'un coup avant de l'essayer : [visites, gagnees] fictives.
   Un bon signe ajoute aux deux, un mauvais aux visites seulement. */
function aPriori(b, p, couleur) {
  let visites = 10;
  let gagnees = 5;
  const bon = (poids) => {
    visites += poids;
    gagnees += poids;
  };
  const mauvais = (poids) => {
    visites += poids;
  };

  let prises = 0;
  let sauvees = 0;
  for (const d of b.directions) {
    const v = b.cases[p + d];
    if ((v !== NOIR && v !== BLANC) || !b.enAtari(p + d)) continue;
    if (v === couleur) sauvees += b.taille(p + d);
    else prises += b.taille(p + d);
  }
  const libertes = b.libertesApres(p, couleur, 3);
  if (prises) bon(prises > 1 ? 30 : 12);
  if (sauvees && libertes >= 2) bon(sauvees > 1 ? 25 : 10);
  if (libertes < 2) mauvais(12);
  if (estMotif(b, p)) bon(10);
  if (b.dernier) {
    const distance = b.distance(p, b.dernier);
    if (distance <= 3) bon([0, 14, 12, 7][distance]);
  }
  const ligne = b.ligne(p);
  if (ligne <= 3 && !b.presPierre(p, 3)) {
    if (ligne < 3) mauvais(12);
    else bon(10);
  } else if (ligne === 1 && !b.presPierre(p, 1)) mauvais(10);
  return [visites, gagnees];
}
