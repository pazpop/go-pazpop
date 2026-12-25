/* Les images de la page itch.io, composées avec le plateau, la police et le visage d'Ishi du jeu.
   Chaque affiche est du HTML placé dans la page du jeu : `plateau` y dessine un vrai plateau (web/js/dessin.js). */
const TITRE = "Two Eyes";
const ACCROCHE = "Learn the game of Go from zero";

// Une position ouverte et lisible. « I » : la pierre noire où se pose le visage d'Ishi.
const POSITION = [".......", "..XO...", "..XXO..", ".OIOO..", "..XO.X.", "...X...", "......."];

const ISHI = `<svg viewBox="7 5 66 66"><circle cx="40" cy="38" r="33" fill="#1b1512"/>
  <path d="M15 26a31 31 0 0 1 28-19" stroke="#6b5c54" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="28" cy="36" r="9.5" fill="#fff"/><circle cx="52" cy="36" r="9.5" fill="#fff"/>
  <circle cx="30" cy="37" r="4.2" fill="#1b1512"/><circle cx="50" cy="37" r="4.2" fill="#1b1512"/>
  <path d="M29 51q11 13 22 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

/* fond : faux pour une image transparente ; plateau : { taille, x, y } en pixels, le coin du plateau
   bandeau : hauteur du rouge posé sur le haut du plateau, sous le titre
   titre : { x, y, taille, centre } ; ishi : { x, y, taille }, un grand visage hors du plateau */
export const AFFICHES = {
  "itch-cover": {
    largeur: 630,
    hauteur: 500,
    plateau: { taille: 1000, x: -55, y: -160 },
    bandeau: 178,
    titre: { x: 0, y: 22, taille: 92, centre: true },
  },
  "itch-banner": {
    largeur: 960,
    hauteur: 220,
    plateau: { taille: 620, x: 520, y: -190 },
    titre: { x: 44, y: 44, taille: 84 },
  },
  "itch-wide-cover": {
    largeur: 1260,
    hauteur: 540,
    plateau: { taille: 860, x: 620, y: -150 },
    titre: { x: 70, y: 170, taille: 122 },
  },
  "key-art": {
    largeur: 1200,
    hauteur: 630,
    plateau: { taille: 900, x: 600, y: -130 },
    titre: { x: 64, y: 210, taille: 116 },
  },
  "itch-logo": {
    largeur: 900,
    hauteur: 260,
    transparent: true,
    ishi: { x: 20, y: 30, taille: 200 },
    titre: { x: 250, y: 58, taille: 140, seul: true },
  },
  "itch-favicon": { largeur: 256, hauteur: 256, transparent: true, ishi: { x: 8, y: 8, taille: 240 } },
};

// Remplace la page du jeu par l'affiche.
export async function compose(page, { largeur, hauteur, transparent, plateau, bandeau, titre, ishi }) {
  await page.setViewportSize({ width: largeur, height: hauteur });
  await page.evaluate(
    async ({ transparent, plateau, bandeau, titre, ishi, POSITION, ISHI, TITRE, ACCROCHE }) => {
      const { dessin, PAS, MARGE, cote } = await import("/js/dessin.js");
      const n = POSITION.length;
      const points = [...POSITION.join("")];
      const place = (x, y, taille, contenu, style = "") =>
        `<div style="position:absolute;left:${x}px;top:${y}px;width:${taille}px;${style}">${contenu}</div>`;
      let html = "";
      if (plateau) {
        const { taille, x, y } = plateau;
        const pierres = points.map((c) => (c === "." ? 0 : c === "O" ? 2 : 1));
        html += place(
          x,
          y,
          taille,
          dessin({ n, pierres, marques: {}, dernier: -1 }, -1),
          "box-shadow:0 12px 40px #0008",
        );
        const echelle = taille / cote(n);
        const i = points.indexOf("I");
        const rayon = 18.4 * echelle;
        const centre = (rang) => (MARGE + rang * PAS) * echelle;
        html += place(x + centre(i % n) - rayon, y + centre((i / n) | 0) - rayon, rayon * 2, ISHI);
      }
      if (bandeau)
        html += `<div style="position:absolute;inset:0 0 auto;height:${bandeau}px;background:#a3221c;box-shadow:0 6px 18px #0007"></div>`;
      if (ishi) html += place(ishi.x, ishi.y, ishi.taille, ISHI);
      if (titre) {
        const { x, y, taille, centre, seul } = titre;
        const accroche = seul
          ? ""
          : `<p style="font-size:${taille * 0.27}px;font-weight:700;margin:${taille * 0.12}px 0 0">${ACCROCHE}</p>`;
        html += `<div style="position:absolute;left:${x}px;top:${y}px;color:#fff;white-space:nowrap;
          ${centre ? "right:0;text-align:center" : ""}"><h1 style="font-size:${taille}px;line-height:1">${TITRE}</h1>${accroche}</div>`;
      }
      document.documentElement.style.background = transparent ? "transparent" : "";
      document.body.style.cssText = `overflow:hidden;background:${transparent ? "transparent" : "#a3221c"}`;
      document.body.innerHTML = html;
      await document.fonts.ready;
    },
    { transparent, plateau, bandeau, titre, ishi, POSITION, ISHI, TITRE, ACCROCHE },
  );
  await page.waitForTimeout(300); // le temps que la police s'applique
}
