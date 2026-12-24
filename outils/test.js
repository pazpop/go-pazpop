/* Vérifie leçons et problèmes : node outils/test.js */
const M = require("../web/moteur.js")(), { LECONS } = require("../web/lecons.js"), SERIES = require("../web/problemes.js");
const { Plateau } = M; let err = 0, nb = 0; const dit = (n, m) => { err++; console.log("ERREUR", n, m); };
function bons(mode, n, p, c, prof, large) {
  const b = Plateau.depuis(n, p), t = b.int(c), E = [...b.vides.slice(0, b.nv)];
  if (b.pierres().join() !== p.join()) return "position impossible";
  if (mode === "prend") { const s = new M.Capture(large); return E.filter(q => s.gagneApres(b, t, q, prof)).map(q => b.ext(q)); }
  if (mode === "sauve") { const s = new M.Capture(large); if (!s.attaque(b, t, prof)) return "aucune menace"; return E.filter(q => { if (!b.legal(q, 1)) return 0; const m = b.clone(); m.joue(q, 1); return !s.attaque(m, t, prof); }).map(q => b.ext(q)); }
  const s = new M.VieMort(M.zoneDe(b, t)); if (mode === "vit" && !s.tue(b, t)) return "déjà vivant"; if (mode === "tue" && !s.vit(b, t)) return "déjà mort";
  return s.zone.filter(q => { const m = s.joue(b, q, 1, [b.cle()]); return m && (mode === "vit" ? !s.tue(m, t) : !m.c[t] || !s.vit(m, t)); }).map(q => b.ext(q));
}
const lis = s => [...s].map(x => /x/i.test(x) ? 1 : /o/i.test(x) ? 2 : 0);
LECONS.forEach((L, i) => L.e.forEach((e, j) => {
  const id = `leçon ${i + 1}.${j + 1}`, n = e.d.length, s = e.d.join(""); nb++;
  if (e.d.some(r => r.length !== n)) return dit(id, "plateau non carré");
  const p = lis(s), b = Plateau.depuis(n, p); if (b.pierres().join() !== p.join()) dit(id, "position impossible");
  if (e.k === "joue" && !e.libre && !e.coin) { if (!s.includes("a")) dit(id, "sans réponse"); [...s].forEach((c, q) => { if (c === "a" && !b.legal(b.int(q), 1)) dit(id, "réponse illégale"); }); }
  if (e.k === "solve") { const r = bons(e.mode, n, p, [...s].findIndex(c => c === "x" || c === "o"), e.prof || 2, true); console.log(id, e.mode, JSON.stringify([].concat(r).map(q => q >= 0 ? [q / n | 0, q % n] : q))); if (!r.length || typeof r === "string") dit(id, r); }
}));
{ const b = Plateau.depuis(7, lis(LECONS[6].e[3].d.join(""))), s = new M.VieMort(M.zoneDe(b, b.int(2))); if (s.vit(b, b.int(2))) dit("carré", "devrait être mort"); }
const vus = new Set();
for (const S of SERIES) for (const x of S.l) { nb++; const r = bons(x.t, x.n, lis(x.p), x.c, 2, x.t === "prend" || x.t === "sauve"); if (r.length !== 1 || r[0] !== x.s) dit(S.id, JSON.stringify(r) + " attendu " + x.s); if (vus.has(x.t + x.p)) dit(S.id, "doublon"); vus.add(x.t + x.p); }
console.log(nb, "éléments vérifiés,", err, "erreur(s)", SERIES.map(s => s.id + ":" + s.l.length).join(" ")); process.exit(err ? 1 : 0);
