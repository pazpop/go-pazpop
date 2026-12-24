/* Ce que partagent les deux générateurs. Une position : un tableau de 0 (vide), 1 (Noir), 2 (Blanc). */
export const texte = (position) => position.map((v) => ".XO"[v]).join("");
export const inverse = (position) => position.map((v) => (v ? 3 - v : 0));
