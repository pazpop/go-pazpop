/* Les motifs 3 × 3 (contournements, coupes, bord) qui rendent les parties simulées plus réalistes.
   Le centre est le coup envisagé. X et O : les deux couleurs ; . : vide ; # : bord ; ? : n'importe quoi ;
   x : tout sauf X ; o : tout sauf O. */
const MOTIFS = [
  ["XOX", "...", "???"],
  ["XO.", "...", "?.?"],
  ["XO?", "X..", "x.?"],
  [".O.", "X..", "..."],
  ["XO?", "O.o", "?o?"],
  ["XO?", "O.X", "???"],
  ["?X?", "O.O", "ooo"],
  ["OX?", "o.O", "???"],
  ["X.?", "O.?", "###"],
  ["OX?", "X.O", "###"],
  ["?X?", "x.O", "###"],
  ["?XO", "x.x", "###"],
  ["?OX", "X.O", "###"],
];
const VALEURS = { ".": [0], X: [1], O: [2], "#": [3], "?": [0, 1, 2, 3], x: [0, 2, 3], o: [0, 1, 3] };
const INVERSE = { X: "O", O: "X", x: "o", o: "x" };

const tourne = (motif) => [0, 1, 2].map((y) => [0, 1, 2].map((x) => motif[2 - x][y]).join(""));
const miroir = (motif) => motif.slice().reverse();
const inverse = (motif) => motif.map((rang) => rang.replace(/[XOxo]/g, (c) => INVERSE[c]));

// Les 8 voisins tiennent sur 16 bits (2 par voisin) : la table dit si ce voisinage est un motif.
const table = new Uint8Array(65536);

function inscrit(motif, voisin = 0, code = 0) {
  if (voisin === 8) {
    table[code] = 1;
    return;
  }
  const place = voisin < 4 ? voisin : voisin + 1; // on saute le centre
  for (const v of VALEURS[motif[(place / 3) | 0][place % 3]]) inscrit(motif, voisin + 1, code | (v << (2 * voisin)));
}

for (let motif of MOTIFS) {
  for (let quart = 0; quart < 4; quart++) {
    motif = tourne(motif);
    for (const m of [motif, miroir(motif)]) {
      inscrit(m);
      inscrit(inverse(m));
    }
  }
}

export function estMotif(b, p) {
  const c = b.cases;
  const l = b.largeur;
  const code =
    c[p - l - 1] |
    (c[p - l] << 2) |
    (c[p - l + 1] << 4) |
    (c[p - 1] << 6) |
    (c[p + 1] << 8) |
    (c[p + l - 1] << 10) |
    (c[p + l] << 12) |
    (c[p + l + 1] << 14);
  return table[code] === 1;
}
