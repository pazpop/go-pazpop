/* Tourner ou retourner un plateau : la position reste la même, l'image change. */
export const SENS = 8; // 0 : tel quel ; de 1 à 7 : les autres façons de poser le même plateau

// Où va le point d'indice i. Le sens combine trois miroirs : gauche-droite, haut-bas, diagonale.
export function tournePoint(i, n, sens) {
  let x = i % n;
  let y = (i / n) | 0;
  if (sens & 1) x = n - 1 - x;
  if (sens & 2) y = n - 1 - y;
  if (sens & 4) [x, y] = [y, x];
  return y * n + x;
}

export function tournePlateau(points, n, sens) {
  const tournes = [];
  points.forEach((point, i) => (tournes[tournePoint(i, n, sens)] = point));
  return tournes;
}
