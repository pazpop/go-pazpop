/* Les captures à jouer : d, le plateau (X noir, O blanc) ; but, l'indice du dernier trou des pierres blanches.
   La seconde montre un groupe avec un seul œil : tests/accueil.test.js vérifie les deux. */
export const ESSAIS = [
  { d: [".......", ".......", "...X...", "..XO...", "...X...", ".......", "......."], but: 25 },
  { d: [".......", "..XXX..", ".XOOOX.", ".XO.OX.", ".XOOOX.", "..XXX..", "......."], but: 24 },
];
