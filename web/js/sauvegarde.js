/* Ce que le navigateur garde d'une visite à l'autre (localStorage).
   lecons : { numéro: 1 } pour les leçons finies ; vue : [leçon, étape] en cours
   pb     : { identifiant du problème: note de revision.js }
   erreurs : les erreurs de partie à rejouer, voir partie/erreurs.js
   partie : la partie en cours, voir partie/modele.js
   son, coach : réglages ; langue : "fr" ou "en", null tant que le joueur n'a pas choisi */
const CLE = "deux-yeux";

export const sauvegarde = {
  lecons: {},
  pb: {},
  erreurs: [],
  partie: null,
  son: true,
  coach: true,
  langue: null,
  vue: [0, 0],
};

try {
  Object.assign(sauvegarde, JSON.parse(localStorage.getItem(CLE) || "{}"));
} catch {
  // Stockage interdit ou illisible : on joue sans.
}

export function garde() {
  try {
    localStorage.setItem(CLE, JSON.stringify(sauvegarde));
  } catch {
    // Stockage interdit ou plein : la partie continue, sans être gardée.
  }
}
