/* Génère web/problemes.js : positions issues de parties simulées, gardées seulement
   si le solveur prouve qu'il existe UN SEUL bon premier coup.  node outils/genere-problemes.js */
const fs = require("fs"), path = require("path"), M = require("../web/moteur.js")(), { Plateau } = M;
let g = +process.argv[2] || 7; Math.random = () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const code = p => p.map(v => ".XO"[v]).join(""), tous = b => Array.from(b.vides.slice(0, b.nv));
const inverse = p => p.map(v => v ? 3 - v : 0);
const prise = [[], [], []], sauve = [], fin = Date.now() + 300000;
const quota = [12, 26, 26], qs = 26;
const plein = () => prise.every((l, i) => l.length >= quota[i]) && sauve.length >= qs;
function essaie(pierres, partie) {
  for (const inv of [0, 1]) {
    const pp = inv ? inverse(pierres) : pierres, b = Plateau.depuis(9, pp), vu = new Set();
    for (let i = 0; i < 81; i++) {
      const t = b.int(i), v = b.c[t]; if (!v || vu.has(b.tete[t])) continue; vu.add(b.tete[t]);
      const L = b.libertes(t, 4); if (L.length > 3) continue;
      if (v === 2) { // Noir capture
        const s = new M.Capture(true); s.max = 6e4;
        const at1 = L.length === 1; if (at1 && (prise[0].length >= quota[0] || b.nb[b.tete[t]] < 3)) continue;
        const p = s.attaque(b, t, 2); if (!p) continue;
        if (!at1 && L.length > 3) continue;
        const bons = tous(b).filter(q => s.gagneApres(b, t, q, 2)); if (s.noeuds > s.max || bons.length !== 1) continue;
        const n = b.clone(); n.joue(bons[0], 1);
        const sacr = n.c[bons[0]] && n.atari(n.tete[bons[0]]), filet = n.c[t] && n.libertes(t).length > 1;
        const niv = at1 ? 0 : (sacr || filet) ? 2 : 1;
        if (prise[niv].length >= quota[niv] || prise[niv].filter(x => x.partie === partie).length) continue;
        const s3 = new M.Capture(false); s3.max = 1.5e5; // aucun autre coup ne doit marcher, même en lisant plus loin
        if (tous(b).some(q => q !== bons[0] && s3.gagneApres(b, t, q, 3)) || s3.noeuds > s3.max) continue;
        if (niv === 1 && b.nb[b.tete[t]] < 2) continue;
        prise[niv].push({ partie, t: "prend", n: 9, p: code(pp), c: i, s: b.ext(bons[0]), th: at1 ? "capture" : sacr ? "sacrifice" : filet ? "filet" : "poursuite" });
      } else if (sauve.length < qs && b.nb[b.tete[t]] >= 2) { // Noir sauve
        const s = new M.Capture(true); s.max = 1.5e5;
        if (!s.attaque(b, t, 1)) continue;
        const bons = tous(b).filter(q => { if (!b.legal(q, 1)) return false; const n = b.clone(); n.joue(q, 1); return !s.attaque(n, t, 2); });
        if (s.noeuds > s.max || bons.length !== 1 || sauve.some(x => x.partie === partie)) continue;
        const pr = Plateau.depuis(9, pp).joue(bons[0], 1);
        sauve.push({ partie, t: "sauve", n: 9, p: code(pp), c: i, s: b.ext(bons[0]), th: pr ? "contre-prise" : "fuite" });
      }
    }
  }
}
for (let k = 0; Date.now() < fin && !plein(); k++) {
  const b = new Plateau(9); let col = 1;
  for (let m = 0; m < 50; m++) {
    const r = M.coupIA({ n: 9, pierres: b.pierres(), ko: b.ext(b.ko), dernier: b.ext(b.dernier), trait: col, komi: 6.5, sims: 150, erreur: .12 });
    if (r.p < 0) break; b.joue(b.int(r.p), col); col = 3 - col;
    if (m > 12 && !b.ko && m % 2 === k % 2) essaie(b.pierres(), k);
  }
}
/* vie et mort : espaces d'yeux tirés au hasard dans un coin ou au bord d'un 7x7 */
const vie = { vit: [], tue: [] }, formes = new Set(), qv = 26, fin2 = Date.now() + 150000;
while (Date.now() < fin2 && (vie.vit.length < qv || vie.tue.length < qv)) {
  const n = 7, k = 3 + (Math.random() * 5 | 0), V = i => { const x = i % n, r = []; if (x) r.push(i - 1); if (x < n - 1) r.push(i + 1); if (i >= n) r.push(i - n); if (i < n * n - n) r.push(i + n); return r; };
  const V8 = i => { const x = i % n, y = i / n | 0, r = []; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) if ((a || c) && x + c >= 0 && x + c < n && y + a >= 0 && y + a < n) r.push((y + a) * n + x + c); return r; };
  const z = [Math.random() < .7 ? 0 : 2]; while (z.length < k) { const c = V(z[Math.random() * z.length | 0]).filter(j => !z.includes(j) && j % n < 5 && j < 28); if (c.length) z.push(c[Math.random() * c.length | 0]); }
  const g0 = Array(49).fill(0), dedans = new Set(z);
  z.forEach(i => V(i).forEach(j => { if (!dedans.has(j)) g0[j] = 1; }));
  z.forEach(i => V8(i).forEach(j => { if (!dedans.has(j) && !g0[j] && Math.random() < .55) g0[j] = 1; }));
  for (let i = 0; i < 49; i++) if (g0[i] === 1) V(i).forEach(j => { if (!dedans.has(j) && !g0[j]) g0[j] = 2; });
  z.forEach(i => { if (Math.random() < .22) g0[i] = Math.random() < .75 ? 2 : 1; });
  const b = Plateau.depuis(n, g0), c = g0.indexOf(1); if (c < 0) continue; const t = b.int(c);
  if (g0.some((v, i) => v && (b.c[b.int(i)] !== v))) continue;
  if (new Set(g0.map((v, i) => v === 1 && !dedans.has(i) ? b.tete[b.int(i)] : 0)).size !== 2) continue;
  if (g0.some((v, i) => v === 2 && !b.libertes(b.int(i)).length)) continue;
  // le mur blanc doit respirer dehors, sans quoi Noir pourrait le capturer
  const zone = M.zoneDe(b, t); if (zone.length < 3 || zone.length > 8) continue;
  if (g0.some((v, i) => v === 2 && !dedans.has(i) && b.libertes(b.int(i)).filter(l => !zone.includes(l)).length < 2)) continue;
  for (const mode of ["vit", "tue"]) {
    if (vie[mode].length >= qv) continue; const cle = mode + code(g0), tr = mode + code(g0.map((_, i) => g0[(i % n) * n + (i / n | 0)])); if (formes.has(cle) || formes.has(tr)) continue;
    const s = new M.VieMort(zone); if (!s.tue(b, t) || !s.vit(b, t)) continue;
    const col = mode === "vit" ? 1 : 2, bons = zone.filter(q => { const m = s.joue(b, q, col, [b.cle()]); return m && (mode === "vit" ? !s.tue(m, t, [b.cle(), m.cle()]) : !m.c[t] || !s.vit(m, t, [b.cle(), m.cle()])); });
    if (s.ko || s.noeuds >= 3e5 || bons.length !== 1) continue;
    formes.add(cle);
    // le joueur a toujours Noir : on inverse les couleurs pour « tue »
    vie[mode].push({ t: mode, n, p: code(mode === "vit" ? g0 : inverse(g0)), c, s: b.ext(bons[0]), z: zone.map(q => b.ext(q)), k: b.nv - 49 + zone.length + 0 });
  }
}
const taille = x => [...x.z].filter(i => x.p[i] === ".").length;
for (const m of ["vit", "tue"]) vie[m].sort((a, b) => taille(a) - taille(b)).forEach(x => delete x.k);
prise.flat().concat(sauve).forEach(x => delete x.partie);
const series = [
  { id: "prend1", nom: "Capturer : une chaîne en atari", but: "Capture la chaîne marquée.", l: prise[0] },
  { id: "prend2", nom: "Capturer : la poursuite", but: "Capture la chaîne marquée, même si elle fuit.", l: prise[1] },
  { id: "prend3", nom: "Capturer : filets et sacrifices", but: "Capture la chaîne marquée. L'atari direct ne suffit pas toujours.", l: prise[2] },
  { id: "sauve", nom: "Sauver ses pierres", but: "Sauve ta chaîne marquée.", l: sauve },
  { id: "vit", nom: "Vivre : faire deux yeux", but: "Fais vivre ton groupe marqué.", l: vie.vit },
  { id: "tue", nom: "Tuer : empêcher deux yeux", but: "Tue le groupe blanc marqué.", l: vie.tue }];
fs.writeFileSync(path.join(__dirname, "../web/problemes.js"), "/* Généré par outils/genere-problemes.js ; chaque solution est unique et prouvée par le solveur.\n   t type, n taille, p pierres (X noir, O blanc), c chaîne visée, s solution, z zone, th thème */\nconst SERIES = [\n" +
  series.map(s => `{id:${JSON.stringify(s.id)},nom:${JSON.stringify(s.nom)},but:${JSON.stringify(s.but)},l:[\n${s.l.map(x => JSON.stringify(x)).join(",\n")}\n]}`).join(",\n") + "\n];\nif (typeof module !== \"undefined\") module.exports = SERIES;\n");
for (const s of series) { console.log(s.id, s.l.length); for (const x of s.l.slice(-2)) { console.log(x.th || "", "cible", x.c, "sol", x.s); for (let y = 0; y < x.n; y++) console.log([...x.p.slice(y * x.n, y * x.n + x.n)].map((c, i) => y * x.n + i === x.s ? "*" : y * x.n + i === x.c ? c.toLowerCase() : c).join(" ")); } }
