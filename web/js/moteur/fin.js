/* La fin de partie : reste-t-il des points à gagner ? `own` : à qui finit chaque point, voir recherche.js. */
const DECIDE = 0.6; // en dessous, un point peut encore changer de camp
const REGLE = 0.8; // au-dessus, il est acquis
const REMPLI = 0.35; // part du plateau occupée ; avant, tout peut encore basculer

// Les points encore disputés.
export const indecis = (own) => own.flatMap((v, i) => (Math.abs(v) < DECIDE ? [i] : []));

// Chaque point a son maître : jouer encore ne rapporterait rien.
export const estReglee = (pierres, own) =>
  pierres.filter(Boolean).length > pierres.length * REMPLI && own.every((v) => Math.abs(v) > REGLE);

// Deux estimations, chaque camp ayant le trait à son tour, donnent-elles le même partage ?
export const memePartage = (own, autre) => own.every((v, i) => v * autre[i] > 0);
