/* Le plateau dessiné en SVG. Le contenu attendu est décrit dans goban.js. */
import { ETOILES, LETTRES } from "./coordonnees.js";

export const PAS = 40; // distance entre deux lignes
export const MARGE = 34;
export const cote = (n) => (n - 1) * PAS + MARGE * 2;

const ENCRE = "#17120f";
export const ROUGE = "#a3221c";
export const VERT = "#1d6b45";
const LIGNES = "#3b2410";

const DEGRADES = `<defs>
  <linearGradient id="bois" x2="1" y2=".25"><stop stop-color="#e9bd74"/><stop offset=".5" stop-color="#dfae62"/><stop offset="1" stop-color="#e6b86d"/></linearGradient>
  <radialGradient id="noir" cx=".34" cy=".3" r=".8"><stop stop-color="#6d625d"/><stop offset=".35" stop-color="#2d2623"/><stop offset="1" stop-color="#0c0908"/></radialGradient>
  <radialGradient id="blanc" cx=".36" cy=".3" r=".85"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f4f0ea"/><stop offset="1" stop-color="#c3bab0"/></radialGradient>
</defs>`;
const remplissage = (couleur) => `url(#${couleur === 1 ? "noir" : "blanc"})`;

export function dessin(contenu, curseur) {
  const { n } = contenu;
  const taille = cote(n);
  let svg = DEGRADES + bois(taille) + grille(n, taille);
  if (ETOILES[n]) svg += etoiles(n);
  if (n >= 9) svg += reperes(n, taille);
  for (let i = 0; i < n * n; i++) svg += point(contenu, i, ...centre(i, n));
  if (contenu.fantome >= 0) svg += fantome(contenu);
  if (curseur >= 0 && curseur < n * n) {
    const [x, y] = centre(curseur, n);
    svg += `<rect x="${x - 19}" y="${y - 19}" width="38" height="38" rx="6" fill="none" stroke="${ROUGE}" stroke-width="3.5"/>`;
  }
  return `<svg viewBox="0 0 ${taille} ${taille}" font-family="Zen,system-ui,sans-serif">${svg}</svg>`;
}

const centre = (i, n) => [MARGE + (i % n) * PAS, MARGE + ((i / n) | 0) * PAS];

function bois(taille) {
  let svg = `<rect width="${taille}" height="${taille}" fill="url(#bois)"/>`;
  for (let k = 1; k < 12; k++) {
    const y = (taille * k) / 12;
    const vague = Math.sin(k * 2.7) * 14;
    const courbe = `M0 ${y}C${taille * 0.3} ${y + vague} ${taille * 0.6} ${y - vague} ${taille} ${y + vague * 0.6}`;
    svg += `<path d="${courbe}" stroke="#a86f28" stroke-opacity="${0.1 + 0.07 * (k % 3)}" stroke-width="${1 + (k % 3)}" fill="none"/>`;
  }
  return svg;
}

function grille(n, taille) {
  const fin = taille - MARGE;
  let traits = "";
  for (let i = 0; i < n; i++) {
    const p = MARGE + i * PAS;
    traits += `M${MARGE} ${p}H${fin}M${p} ${MARGE}V${fin}`;
  }
  const largeur = fin - MARGE;
  return `<path d="${traits}" stroke="${LIGNES}" stroke-width="1.5"/>
    <rect x="${MARGE}" y="${MARGE}" width="${largeur}" height="${largeur}" fill="none" stroke="${LIGNES}" stroke-width="2.6"/>`;
}

function etoiles(n) {
  const milieu = ETOILES[n][1];
  let svg = "";
  for (const y of ETOILES[n]) {
    for (const x of ETOILES[n]) {
      // Les étoiles du milieu des côtés n'existent que sur 19 × 19.
      if (n < 19 && (x === milieu) !== (y === milieu)) continue;
      svg += `<circle cx="${MARGE + x * PAS}" cy="${MARGE + y * PAS}" r="4.4" fill="${LIGNES}"/>`;
    }
  }
  return svg;
}

function reperes(n, taille) {
  const texte = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" fill="#5a3812">${t}</text>`;
  let svg = "";
  for (let i = 0; i < n; i++) {
    svg += texte(MARGE + i * PAS, taille - 4, LETTRES[i]) + texte(7, MARGE + i * PAS + 4, n - i);
  }
  return svg;
}

function point({ pierres, morts, zones, dernier, marques }, i, x, y) {
  const couleur = pierres[i];
  let svg = "";
  if (couleur) svg += pierre(x, y, couleur, morts?.[i]);
  if (zones) svg += zone(x, y, zones[i], morts?.[i] ? 0 : couleur);
  if (i === dernier && couleur && !marques[i]?.l) {
    const trait = couleur === 1 ? "#fff" : ENCRE;
    svg += `<circle cx="${x}" cy="${y}" r="7.5" fill="none" stroke="${trait}" stroke-width="2.6"/>`;
  }
  if (marques[i]) svg += marque(x, y, couleur, marques[i]);
  return svg;
}

function pierre(x, y, couleur, morte) {
  return `<g opacity="${morte ? 0.42 : 1}">
    <ellipse cx="${x + 2}" cy="${y + 4}" rx="18" ry="17.4" fill="#2a1503" fill-opacity=".32"/>
    <circle cx="${x}" cy="${y}" r="18.4" fill="${remplissage(couleur)}"/></g>`;
}

export const zoneVisible = (valeur, couleur) => Math.abs(valeur) > 0.35 && (valeur > 0 ? 1 : 2) !== couleur;

// Un petit carré à la couleur du camp qui domine, sauf sur ses propres pierres.
function zone(x, y, valeur, couleur) {
  if (!zoneVisible(valeur, couleur)) return "";
  const force = Math.abs(valeur);
  const teinte = valeur > 0 ? "#120d0b" : "#fff";
  return `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2" fill="${teinte}" fill-opacity="${Math.min(1, force * 0.9)}"/>`;
}

// Un triangle, une lettre ou un simple rond.
function marque(x, y, couleur, { anneau, l, c }) {
  if (anneau) {
    const trait = couleur === 1 ? "#ff8d7e" : "#c3281d";
    return `<path d="M${x} ${y - 9.5}l8.5 15h-17z" fill="none" stroke="${trait}" stroke-width="3.2" stroke-linejoin="round"/>`;
  }
  if (!l) return `<circle cx="${x}" cy="${y}" r="9" fill="${c || ROUGE}" stroke="#fff" stroke-width="2.5"/>`;
  const fond = couleur ? "" : `<circle cx="${x}" cy="${y}" r="14" fill="${c || "#fff4d6"}"/>`;
  const teinte = c || couleur === 1 ? "#fff" : ENCRE;
  return `${fond}<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${teinte}">${l}</text>`;
}

function fantome({ fantome: i, trait, n }) {
  const [x, y] = centre(i, n);
  return `<circle cx="${x}" cy="${y}" r="18" fill="${remplissage(trait)}" opacity=".6"/>
    <circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${ROUGE}" stroke-width="3"/>`;
}
