/* Le score à la chinoise : pierres vivantes et points entourés.
   `morts[i]` : la pierre en i est à retirer. `qui[i]` : la couleur qui possède le point, ou 0. */
import { BLANC, NOIR } from "./plateau.js";

export function compte(n, pierres, morts) {
  const reste = pierres.map((c, i) => (morts?.[i] ? 0 : c));
  const qui = reste.slice();
  const vus = new Set();
  for (let i = 0; i < n * n; i++) {
    if (reste[i] || vus.has(i)) continue;
    const zone = [i];
    const bords = new Set();
    vus.add(i);
    for (const point of zone) {
      for (const j of voisins(point, n)) {
        if (reste[j]) bords.add(reste[j]);
        else if (!vus.has(j)) {
          vus.add(j);
          zone.push(j);
        }
      }
    }
    if (bords.size === 1) for (const point of zone) qui[point] = [...bords][0];
  }
  const total = (couleur) => qui.filter((v) => v === couleur).length;
  return { noir: total(NOIR), blanc: total(BLANC), qui };
}

export function voisins(i, n) {
  const x = i % n;
  const liste = [];
  if (x > 0) liste.push(i - 1);
  if (x < n - 1) liste.push(i + 1);
  if (i >= n) liste.push(i - n);
  if (i < n * n - n) liste.push(i + n);
  return liste;
}
