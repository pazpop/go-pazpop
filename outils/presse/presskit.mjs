/* Refait les images et la vidéo du kit de presse (press/). Le jeu est joué pour de vrai, en anglais.
   Depuis la racine du dépôt :
     docker build -t essai-presse outils/presse
     docker run --rm --init --shm-size 512m -v "$PWD/web:/web:ro" -v "$PWD/press:/press" essai-presse
   Un seul groupe : ajouter à la fin  node presskit.mjs captures  (ou video, ou affiches). */
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { AFFICHES, compose } from "./affiches.mjs";
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { execFileSync } from "node:child_process";

const PORT = 5510;
const TAILLE = { width: 1280, height: 720 };
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const serveur = createServer((demande, reponse) => {
  const chemin = new URL(demande.url, "http://x").pathname;
  try {
    const fichier = join("/web", chemin === "/" ? "index.html" : chemin);
    reponse.setHeader("Content-Type", TYPES[extname(fichier)] ?? "application/octet-stream");
    reponse.end(readFileSync(fichier));
  } catch {
    reponse.writeHead(404).end();
  }
}).listen(PORT);
const navigateur = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });

async function ouvre(options = {}, memoire = null) {
  const contexte = await navigateur.newContext({ viewport: TAILLE, locale: "en-US", colorScheme: "light", ...options });
  if (memoire) await contexte.addInitScript((m) => (localStorage["deux-yeux"] ??= m), JSON.stringify(memoire));
  const page = await contexte.newPage();
  await page.goto(`http://localhost:${PORT}/#lecons`);
  return { contexte, page };
}

const bouton = (page, texte) => page.click(`#actions button:text-is("${texte}")`);
const attendsBulle = (page, texte) =>
  page.waitForFunction((x) => document.getElementById("bulle").textContent.includes(x), texte);
const photo = (page, nom, options = {}) => page.screenshot({ path: `/press/${nom}.png`, ...options });

// Pose une pierre en colonne x, rang y, comptés depuis 0, sur un plateau n × n.
async function pose(page, x, y, n) {
  const cadre = await page.locator("#goban").boundingBox();
  const cote = (n - 1) * 40 + 68; // voir web/js/dessin.js
  const vers = (v) => ((34 + v * 40) / cote) * cadre.width;
  await page.mouse.click(cadre.x + vers(x), cadre.y + vers(y));
}

// L'échelle de la leçon 9 : les coups noirs, Blanc répond seul.
const ECHELLE = [
  [4, 3],
  [3, 5],
  [5, 4],
  [4, 6],
  [6, 5],
  [5, 7],
  [7, 6],
  [7, 7],
  [5, 8],
  [8, 8],
];
const LECON_ECHELLE = { vue: [8, 0], son: false };

async function joueEchelle(page, coups, pause) {
  for (const [x, y] of coups) {
    const bulle = await page.textContent("#bulle");
    await pose(page, x, y, 9);
    if (bulle) await page.waitForTimeout(pause);
  }
}

// Se tromper dans un problème « tuer », puis demander pourquoi.
async function montrePourquoi(page) {
  await page.click('nav a[href="#problemes"]');
  await page.click('[data-probleme="116"]');
  await page.waitForTimeout(700);
  await pose(page, 5, 5, 7);
  await page.click('#actions button:text-is("Show me why")');
  await attendsBulle(page, "White has two eyes");
}

async function captures() {
  {
    const { contexte, page } = await ouvre();
    await page.click(".logo");
    await page.waitForTimeout(700);
    await photo(page, "screenshot-home");
    await contexte.close();
  }
  {
    const { contexte, page } = await ouvre({}, LECON_ECHELLE);
    await joueEchelle(page, ECHELLE.slice(0, 5), 900);
    await attendsBulle(page, "keep going");
    await photo(page, "screenshot-lesson");
    await montrePourquoi(page);
    await photo(page, "screenshot-show-me-why");
    await page.click('nav a[href="#regles"]');
    await page.locator(".fiche").nth(9).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await page.locator(".fiche").nth(13).scrollIntoViewIfNeeded();
    await page.waitForTimeout(16000); // la fin des animations
    await photo(page, "screenshot-rules");
    await contexte.close();
  }
  {
    // Une vraie partie : l'IA conseille les premiers coups, puis le joueur en rate un.
    const { contexte, page } = await ouvre({}, { son: false });
    await page.click('nav a[href="#partie"]');
    const libre = () => page.waitForFunction(() => !document.querySelector("#actions button").disabled);
    for (let k = 0; k < 9; k++) {
      await libre();
      await bouton(page, "Advice");
      await attendsBulle(page, "I would play A");
      if (k === 8) break;
      const [x, y] = await page.evaluate(() => {
        const lettre = [...document.querySelectorAll("#goban text")].find(
          (e) => e.textContent === "A" && e.getAttribute("font-size") === "17",
        );
        return [(lettre.getAttribute("x") - 34) / 40, (lettre.getAttribute("y") - 40) / 40];
      });
      await pose(page, x, y, 9);
      await page.waitForTimeout(600);
    }
    await photo(page, "screenshot-game");
    for (const [x, y] of [
      [0, 0],
      [8, 0],
      [0, 8],
    ]) {
      await libre();
      await pose(page, x, y, 9);
      await page.waitForTimeout(600);
    }
    await libre();
    await bouton(page, "Resign");
    await bouton(page, "Yes, resign");
    await page.click("[data-coup]");
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(300);
    await photo(page, "screenshot-review");
    await contexte.close();
  }
}

async function video() {
  const dossier = mkdtempSync("/tmp/video-");
  const { contexte, page } = await ouvre({ recordVideo: { dir: dossier, size: TAILLE } }, LECON_ECHELLE);
  await page.waitForTimeout(1200);
  await joueEchelle(page, ECHELLE, 1000);
  await page.waitForTimeout(1800);
  await montrePourquoi(page);
  await page.waitForTimeout(2500);
  await contexte.close(); // la vidéo est écrite à la fermeture
  const brute = join(dossier, readdirSync(dossier)[0]);
  // Sans la première seconde, où la page se charge.
  const convertis = (nom, ...codec) =>
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "1", "-i", brute, ...codec, `/press/${nom}`]);
  convertis("gameplay.webm", "-c:v", "libvpx-vp9", "-crf", "32", "-b:v", "0");
  convertis("gameplay.mp4", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart");
}

async function affiches() {
  for (const [nom, affiche] of Object.entries(AFFICHES)) {
    const { contexte, page } = await ouvre();
    await compose(page, affiche);
    await photo(page, nom, { omitBackground: Boolean(affiche.transparent) });
    await contexte.close();
  }
}

const GROUPES = { captures, video, affiches };
const choisi = process.argv[2];
await Promise.all(choisi ? [GROUPES[choisi]()] : Object.values(GROUPES).map((groupe) => groupe()));
await navigateur.close();
serveur.close();
console.log("press/ :", readdirSync("/press").join(", "));
