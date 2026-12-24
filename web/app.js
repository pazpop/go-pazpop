{
const M = MoteurGo(), { Plateau } = M, $ = id => document.getElementById(id);
const LETTRES = "ABCDEFGHJKLMNOPQRST", nomPoint = (i, n) => i < 0 ? "passer" : LETTRES[i % n] + (n - (i / n | 0));
const attends = ms => new Promise(r => setTimeout(r, ms));

/* ---------- sauvegarde ---------- */
let S = { lecons: {}, pb: {}, partie: null, son: true, coach: true, vue: [0, 0] };
try { Object.assign(S, JSON.parse(localStorage.getItem("deux-yeux") || "{}")); } catch (e) {}
const garde = () => { try { localStorage.setItem("deux-yeux", JSON.stringify(S)); } catch (e) {} };

/* ---------- calculs dans un Web Worker (secours : fil principal) ---------- */
let worker = null, nReq = 0; const attente = new Map();
function secours() { worker = null; for (const [id, a] of attente) { attente.delete(id); setTimeout(() => a.ok(M[a.f](a.q)), 30); } }
try {
  const url = URL.createObjectURL(new Blob([`const M=(${MoteurGo.toString()})();onmessage=e=>postMessage({id:e.data.id,r:M[e.data.f](e.data.q)})`], { type: "text/javascript" }));
  worker = new Worker(url); worker.onmessage = e => { const a = attente.get(e.data.id); if (a) { attente.delete(e.data.id); a.ok(e.data.r); } };
  worker.onerror = secours;
} catch (e) { worker = null; }
const calcule = (f, q) => new Promise(ok => { const id = ++nReq; if (worker) { attente.set(id, { f, q, ok }); worker.postMessage({ id, f, q }); } else setTimeout(() => ok(M[f](q)), 30); });

/* ---------- son : un clac de pierre synthétisé ---------- */
let ac = null;
function clac(fort) {
  if (!S.son) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime, n = ac.sampleRate * .06 | 0, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 9);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = "bandpass"; f.frequency.value = fort ? 900 : 1900; f.Q.value = 2.2; g.gain.value = .9;
    s.connect(f).connect(g).connect(ac.destination); s.start(t);
  } catch (e) {}
}

/* ---------- dessin du plateau ----------
   A = {n, pierres, dernier, marques:{i:{l,c,anneau}}, zones, morts, fantome, clic(i)} */
let A = { n: 9, pierres: Array(81).fill(0) }, curseur = -1, clavier = false;
const HOSHI = { 9: [2, 4, 6], 13: [3, 6, 9], 19: [3, 9, 15] };
const C = 40, MG = 34;
function dessine() {
  const { n } = A, T = (n - 1) * C + MG * 2, X = i => MG + (i % n) * C, Y = i => MG + (i / n | 0) * C; let h = "";
  h += `<defs><linearGradient id="bois" x2="1" y2=".25"><stop stop-color="#e9bd74"/><stop offset=".5" stop-color="#dfae62"/><stop offset="1" stop-color="#e6b86d"/></linearGradient>
  <radialGradient id="gN" cx=".34" cy=".3" r=".8"><stop stop-color="#6d625d"/><stop offset=".35" stop-color="#2d2623"/><stop offset="1" stop-color="#0c0908"/></radialGradient>
  <radialGradient id="gB" cx=".36" cy=".3" r=".85"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f4f0ea"/><stop offset="1" stop-color="#c3bab0"/></radialGradient></defs><rect width="${T}" height="${T}" fill="url(#bois)"/>`;
  for (let k = 1; k < 12; k++) { const y = T * k / 12, a = Math.sin(k * 2.7) * 14; h += `<path d="M0 ${y}C${T * .3} ${y + a} ${T * .6} ${y - a} ${T} ${y + a * .6}" stroke="#a86f28" stroke-opacity="${.10 + .07 * (k % 3)}" stroke-width="${1 + k % 3}" fill="none"/>`; }
  const f = MG, l = T - MG; let g = "";
  for (let i = 0; i < n; i++) { const p = MG + i * C; g += `M${f} ${p}H${l}M${p} ${f}V${l}`; }
  h += `<path d="${g}" stroke="#3b2410" stroke-width="1.5"/><rect x="${f}" y="${f}" width="${l - f}" height="${l - f}" fill="none" stroke="#3b2410" stroke-width="2.6"/>`;
  if (HOSHI[n]) for (const y of HOSHI[n]) for (const x of HOSHI[n]) if (n !== 9 && n !== 13 || (x === HOSHI[n][1]) === (y === HOSHI[n][1])) h += `<circle cx="${MG + x * C}" cy="${MG + y * C}" r="4.4" fill="#3b2410"/>`;
  if (n >= 9) for (let i = 0; i < n; i++) h += `<text x="${MG + i * C}" y="${T - 4}" text-anchor="middle" font-size="12" fill="#5a3812">${LETTRES[i]}</text><text x="7" y="${MG + i * C + 4}" text-anchor="middle" font-size="12" fill="#5a3812">${n - i}</text>`;
  const vide = "#fff4d6";
  for (let i = 0; i < n * n; i++) {
    const v = A.pierres[i], x = X(i), y = Y(i), mort = A.morts && A.morts[i], m = A.marques && A.marques[i];
    if (v) h += `<g opacity="${mort ? .42 : 1}"><ellipse cx="${x + 2}" cy="${y + 4}" rx="18" ry="17.4" fill="#2a1503" fill-opacity=".32"/><circle cx="${x}" cy="${y}" r="18.4" fill="url(#g${v === 1 ? "N" : "B"})"/></g>`;
    if (A.zones && Math.abs(A.zones[i]) > .35 && (!v || mort || (A.zones[i] > 0) !== (v === 1))) h += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2" fill="${A.zones[i] > 0 ? "#120d0b" : "#fff"}" fill-opacity="${Math.min(1, Math.abs(A.zones[i]) * .9)}"/>`;
    if (i === A.dernier && v) h += `<circle cx="${x}" cy="${y}" r="7.5" fill="none" stroke="${v === 1 ? "#fff" : "#17120f"}" stroke-width="2.6"/>`;
    if (m) {
      const cl = v === 1 ? "#fff" : "#17120f";
      if (m.anneau) h += `<path d="M${x} ${y - 9.5}l8.5 15h-17z" fill="none" stroke="${m.c || (v === 1 ? "#ff8d7e" : "#c3281d")}" stroke-width="3.2" stroke-linejoin="round"/>`;
      else if (m.l) h += (v ? "" : `<circle cx="${x}" cy="${y}" r="14" fill="${m.c || vide}"/>`) + `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${m.c ? "#fff" : cl}">${m.l}</text>`;
      else h += `<circle cx="${x}" cy="${y}" r="9" fill="${m.c || "#a3221c"}" stroke="#fff" stroke-width="2.5"/>`;
    }
  }
  if (A.fantome >= 0) h += `<circle cx="${X(A.fantome)}" cy="${Y(A.fantome)}" r="18" fill="url(#g${A.trait === 2 ? "B" : "N"})" opacity=".6"/><circle cx="${X(A.fantome)}" cy="${Y(A.fantome)}" r="22" fill="none" stroke="#a3221c" stroke-width="3"/>`;
  if (clavier && curseur >= 0) h += `<rect x="${X(curseur) - 19}" y="${Y(curseur) - 19}" width="38" height="38" rx="6" fill="none" stroke="#a3221c" stroke-width="3.5"/>`;
  $("goban").innerHTML = `<svg viewBox="0 0 ${T} ${T}" font-family="Zen,system-ui,sans-serif">${h}</svg>`;
}
function montre(o) { A = Object.assign({ marques: {}, fantome: -1, dernier: -1, trait: 1 }, o); dessine(); }
function touche(i, tactile) {
  if (!A.clic) return;
  // sur grand plateau au doigt : un premier appui vise, le second confirme
  if (tactile && A.n >= 13 && A.confirme && A.fantome !== i) { if (A.pierres[i]) return; A.fantome = i; dessine(); return; }
  A.fantome = -1; A.clic(i);
}
$("goban").addEventListener("pointerup", e => {
  if (e.button) return; const r = $("goban").getBoundingClientRect(), { n } = A, T = (n - 1) * C + MG * 2;
  const x = Math.round(((e.clientX - r.left) / r.width * T - MG) / C), y = Math.round(((e.clientY - r.top) / r.height * T - MG) / C);
  clavier = false; if (x >= 0 && y >= 0 && x < n && y < n) touche(y * n + x, e.pointerType === "touch");
});
$("goban").addEventListener("keydown", e => {
  const { n } = A, d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (d) {
    e.preventDefault(); clavier = true; if (curseur < 0 || curseur >= n * n) curseur = (n * n) >> 1;
    const x = Math.max(0, Math.min(n - 1, curseur % n + d[0])), y = Math.max(0, Math.min(n - 1, (curseur / n | 0) + d[1])); curseur = y * n + x;
    $("lecture").textContent = nomPoint(curseur, n) + ", " + ["vide", "noir", "blanc"][A.pierres[curseur]]; dessine();
  } else if ((e.key === "Enter" || e.key === " ") && curseur >= 0) { e.preventDefault(); touche(curseur); }
});

/* ---------- panneau ---------- */
function dit(t, humeur = "") { $("bulle").textContent = t; $("tete").setAttribute("class", humeur); }
function actions(L) {
  $("actions").replaceChildren(...L.filter(Boolean).map(([t, f, o = {}]) => { const b = document.createElement("button"); b.className = "b" + (o.fort ? " fort" : ""); b.textContent = t; b.disabled = !!o.off; if (o.on !== undefined) b.setAttribute("aria-pressed", o.on); b.onclick = f; return b; }));
}
const entete = (t, s = "") => { $("titre").textContent = t; $("sous").textContent = s; };
const pourquoiPas = (b, p, col) => b.c[p] ? "Il y a déjà une pierre ici." : p === b.ko ? "C'est un ko : joue ailleurs avant de reprendre." : "Coup interdit : ta pierre n'aurait aucune liberté.";
let jeton = 0; // annule les suites d'une vue quittée

/* ---------- exercice vérifié par le solveur (leçons et problèmes) ---------- */
function exercice({ n, pierres, cible, mode, prof = 2, consigne, reussi, rate }) {
  const j = ++jeton; let b = Plateau.depuis(n, pierres), bloque = false; const t = b.int(cible);
  const moi = 1, vm = mode === "vit" || mode === "tue" ? new M.VieMort(M.zoneDe(b, t)) : null; let essais = 0, dern = -1;
  const vue = (extra = {}) => montre({ n, pierres: b.pierres(), dernier: dern, marques: Object.assign(b.c[t] ? { [cible]: { anneau: 1 } } : {}, extra), clic });
  async function echec(rep, msg) {
    essais++; bloque = true; rate && rate();
    dit(msg, "oups");
    await attends(700); if (j !== jeton) return;
    if (rep > 0) { b.joue(rep, 2); dern = b.ext(rep); clac(!b.c[t]); vue(); }
    actions([["Réessayer", recommence, { fort: 1 }], ["Un indice", indice]]);
  }
  function recommence() { if (j !== jeton) return; b = Plateau.depuis(n, pierres); dern = -1; bloque = false; dit(consigne); vue(); base(); }
  function solution() {
    if (!vm) { const s = new M.Capture(false); if (mode === "prend") return s.attaque(b, t, prof); for (const p of b.vides.slice(0, b.nv)) { if (!b.legal(p, 1)) continue; const m = b.clone(); m.joue(p, 1); if (!s.attaque(m, t, prof)) return p; } return 0; }
    return mode === "vit" ? vm.vit(b, t) : vm.tue(b, t);
  }
  function indice() {
    recommence(); essais++; rate && rate(true); const p = solution(); if (p > 0) { vue({ [b.ext(p)]: {} }); dit("Regarde le point rouge. Avant de jouer, essaie d'imaginer la réponse blanche.", "pense"); }
  }
  const base = () => actions([["Un indice", indice]]);
  async function clic(i) {
    if (bloque || j !== jeton) return; const p = b.int(i);
    if (!b.legal(p, moi)) { if (!b.c[p]) dit(pourquoiPas(b, p, moi), "oups"); return; }
    const pris = b.joue(p, moi); dern = i; clac(pris); vue(); bloque = true;
    const gagne = msg => { dit("", ""); reussi(essais === 0, msg); };
    await attends(60); if (j !== jeton) return;
    if (mode === "prend") {
      if (!b.c[t]) return gagne();
      const s = new M.Capture(false), r = s.defend(b, t, prof - (b.atari(b.tete[t]) ? 0 : 1));
      if (r) return echec(r, r > 0 ? "Pas encore : Blanc s'échappe comme ceci." : "Trop lent : la chaîne garde trop de libertés.");
      // Blanc est perdu, mais résiste
      const L = b.libertes(t).filter(q => b.legal(q, 2)); await attends(450); if (j !== jeton) return;
      let best = 0, bl = -1; for (const q of L) { const m = b.clone(); m.joue(q, 2); const l = m.libertes(q).length; if (l > bl) { bl = l; best = q; } }
      if (best) { b.joue(best, 2); dern = b.ext(best); clac(); }
      bloque = false; vue(); dit("Oui, continue. Blanc résiste.", "content"); return;
    }
    if (mode === "sauve") {
      const r = b.c[t] ? new M.Capture(false).attaque(b, t, prof) : -1;
      return r ? echec(r, "Blanc capture quand même. Regarde sa réponse.") : gagne();
    }
    if (mode === "vit") { const r = vm.tue(b, t); return r ? echec(r, "Blanc joue ici et ton groupe n'a plus deux yeux.") : gagne(); }
    if (!b.c[t]) return gagne();
    const r = vm.vit(b, t); return r ? echec(r, r > 0 ? "Blanc joue ici et fait deux yeux." : "Blanc a déjà deux yeux assurés.") : gagne();
  }
  dit(consigne); vue(); base();
}

/* ---------- leçons ---------- */
function vueLecon(li = S.vue[0], ei = S.vue[1]) {
  li = Math.min(li, LECONS.length - 1); ei = Math.min(ei, LECONS[li].e.length - 1);
  const j = ++jeton, L = LECONS[li], e = L.e[ei], n = e.d.length, s = [...e.d.join("")];
  S.vue = [li, ei]; garde(); entete(L.nom, `Leçon ${li + 1} sur ${LECONS.length}, étape ${ei + 1} sur ${L.e.length}`); $("infos").replaceChildren(); basLecons();
  let p = s.map(c => /x/i.test(c) ? 1 : /o/i.test(c) ? 2 : 0); const mq = {};
  s.forEach((c, i) => { if (c === "*") mq[i] = {}; if (c === "x" || c === "o") mq[i] = { anneau: 1 }; });
  const suivant = () => {
    if (ei + 1 < L.e.length) return vueLecon(li, ei + 1);
    S.lecons[li] = 1; garde(); li + 1 < LECONS.length ? vueLecon(li + 1, 0) : (location.hash = "#partie");
  };
  const nomSuite = () => ei + 1 < L.e.length ? "Continuer" : li + 1 < LECONS.length ? "Leçon suivante" : "Jouer une partie";
  const retour = ei || li ? ["Précédent", () => ei ? vueLecon(li, ei - 1) : vueLecon(li - 1, LECONS[li - 1].e.length - 1)] : null;
  const bravo = () => { if (ei + 1 === L.e.length) { S.lecons[li] = 1; garde(); basLecons(); } dit(e.ok, "content"); actions([[nomSuite(), suivant, { fort: 1 }], retour]); A.clic = null; };
  if (e.k === "solve") {
    exercice({ n, pierres: p, cible: s.findIndex(c => c === "x" || c === "o"), mode: e.mode, prof: e.prof, consigne: e.t, reussi: bravo }); return;
  }
  dit(e.t); const vue = (d = -1, clic) => montre({ n, pierres: p, marques: mq, dernier: d, clic });
  if (e.k === "info") { vue(); actions([[nomSuite(), suivant, { fort: 1 }], retour]); if (ei + 1 === L.e.length) { S.lecons[li] = 1; garde(); basLecons(); } return; }
  if (e.k === "quiz") {
    vue(); const pose = () => actions(e.ch.map((c, k) => [c, () => k === e.b ? bravo() : dit("Pas tout à fait. Regarde encore le plateau et essaie l'autre idée.", "oups")])); return pose();
  }
  if (e.k === "points") {
    const but = s.map((c, i) => c === "a" ? i : -1).filter(i => i >= 0), vus = new Set();
    const clic = i => {
      if (!but.includes(i)) return dit(p[i] ? "C'est une pierre. Cherche des croisements vides." : "Pas celui-là. " + (e.t.includes("libert") ? "Une liberté touche la chaîne en ligne droite." : "Regarde bien ce qui l'entoure."), "oups");
      vus.add(i); mq[i] = { c: "#1d6b45" }; clac(); vue(-1, clic);
      vus.size === but.length ? bravo() : dit(`Oui ! Encore ${but.length - vus.size}.`, "content");
    }; vue(-1, clic); return actions([retour]);
  }
  const clic = async i => {
    const b = Plateau.depuis(n, p), q = b.int(i); if (!b.legal(q, 1)) { if (!p[i]) dit(pourquoiPas(b, q, 1), "oups"); return; }
    const x = Math.min(i % n, n - 1 - i % n) + 1, y = Math.min(i / n | 0, n - 1 - (i / n | 0)) + 1;
    const bon = e.libre || (e.coin ? x >= 3 && x <= 5 && y >= 3 && y <= 5 && x + y <= 8 : s[i] === "a");
    const pris = b.joue(q, 1), avant = p; p = b.pierres(); clac(pris); vue(i);
    if (bon) return bravo();
    dit(e.coin ? "Plutôt près d'un coin : compte 3 ou 4 lignes depuis chacun des deux bords." : "Pas cette fois. Compte les libertés et réessaie.", "oups"); await attends(900); if (j !== jeton) return; p = avant; vue(-1, clic);
  };
  vue(-1, clic); actions([retour]);
}
function basLecons() {
  const f = Object.keys(S.lecons).length;
  $("bas").innerHTML = `<h2>Ton parcours</h2><p class="n">${f ? `${f} leçon${f > 1 ? "s" : ""} terminée${f > 1 ? "s" : ""} sur ${LECONS.length}.` : "Tu peux t'arrêter quand tu veux, ta progression est gardée."}</p><ol class="parcours">${LECONS.map((l, i) => `<li><button data-l="${i}" class="${S.lecons[i] ? "fait" : ""}" ${i === S.vue[0] ? 'aria-current="step"' : ""}><i>${i + 1}</i>${l.nom}</button></li>`).join("")}</ol>
  <h2>Les mots du Go</h2><dl>${LEXIQUE.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
  $("bas").querySelectorAll("[data-l]").forEach(b => b.onclick = () => { vueLecon(+b.dataset.l, 0); scrollTo({ top: 0 }); });
}

/* ---------- problèmes, avec révision espacée ---------- */
const JOURS = [0, 1, 3, 7, 16, 35], jour = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
const TOUS = SERIES.flatMap(s => s.l.map((x, i) => { let h = 7; for (const c of x.t + x.p + x.c) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Object.assign(x, { id: h.toString(36), serie: s, no: i + 1 }); }));
const aRevoir = () => TOUS.filter(x => S.pb[x.id] && S.pb[x.id].j <= jour());
let courant = null, revise = false;
function vueProbleme(x) {
  if (!x) x = TOUS.find(y => !(S.pb[y.id] && S.pb[y.id].b)) || TOUS[0];
  courant = x; entete(x.serie.nom, revise ? `Révision, encore ${aRevoir().length}` : `Problème ${x.no} sur ${x.serie.l.length}. Tu as les noirs.`); $("infos").replaceChildren(); let note = false;
  const inscrit = ok => { if (note) return; note = true; const a = S.pb[x.id] || { b: 0 }; const b = ok ? Math.min(5, a.b + 1) : 0; S.pb[x.id] = { b, j: jour() + JOURS[b] }; garde(); basProblemes(); };
  const TH = { capture: "Une chaîne en atari se prend tout de suite.", poursuite: "Tu as su de quel côté pousser l'adversaire : c'est toute la différence.", filet: "Un filet : encercler sans donner atari.", sacrifice: "Un sacrifice : donner une pierre pour en prendre plus.", "contre-prise": "Tu t'es sauvé en capturant l'attaquant.", fuite: "Tu as gagné assez de libertés pour respirer." };
  exercice({
    n: x.n, pierres: [...x.p].map(c => ".XO".indexOf(c)), cible: x.c, mode: x.t, consigne: x.serie.but, rate: () => inscrit(false),
    reussi: premier => { inscrit(premier); A.clic = null; dit((premier ? "Bravo, du premier coup ! " : "C'est bon ! Je te le reposerai pour vérifier. ") + (TH[x.th] || (x.t === "vit" ? "C'était le point vital : ton groupe a ses deux yeux." : "C'était le point vital : Blanc ne peut plus faire deux yeux.")), "content"); actions([["Problème suivant", suite, { fort: 1 }]]); }
  });
  basProblemes();
}
function suite() {
  if (revise) { const r = aRevoir().filter(x => x !== courant); if (r.length) return vueProbleme(r[0]); revise = false; }
  vueProbleme(courant.serie.l[courant.no] || TOUS[(TOUS.indexOf(courant) + 1) % TOUS.length]);
}
function basProblemes() {
  const r = aRevoir().length, f = TOUS.filter(x => S.pb[x.id] && S.pb[x.id].b).length;
  $("bas").innerHTML = `<h2>${TOUS.length} problèmes</h2><p class="n">${f} réussi${f > 1 ? "s" : ""} du premier coup. Ceux que tu rates reviennent le jour même, les autres après 1, 3, 7, 16 puis 35 jours. Dix minutes par jour valent mieux qu'une longue séance.</p><div class="rang" style="margin-bottom:24px"><button class="b" id="rev" ${r ? "" : "disabled"}>${r ? `Réviser (${r})` : "Rien à réviser"}</button></div>` +
    SERIES.map((s, k) => `<div class="serie"><h3>${s.nom}<span>${s.l.filter(x => S.pb[x.id] && S.pb[x.id].b).length} / ${s.l.length}</span></h3><div class="pierres">${s.l.map((x, i) => `<button data-p="${k},${i}" aria-label="${s.nom}, problème ${i + 1}" class="${S.pb[x.id] ? S.pb[x.id].b ? "fait" : "rate" : ""}" ${x === courant ? 'aria-current="true"' : ""}>${i + 1}</button>`).join("")}</div></div>`).join("");
  $("bas").querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const [k, i] = b.dataset.p.split(","); revise = false; vueProbleme(SERIES[k].l[i]); scrollTo({ top: 0 }); });
  $("rev").onclick = () => { revise = true; vueProbleme(aRevoir()[0]); scrollTo({ top: 0 }); };
}

/* ---------- partie contre l'IA ---------- */
const NIVEAUX = [["1. Tout débutant", 30, .35], ["2. Débutant", 100, .15], ["3. Initié", 400, .05], ["4. Régulier", 1500, 0], ["5. Solide", 6000, 0], ["6. Costaud", 40000, 0]];
let P = null;
/* P = {n,niv,coul,hand,komi, coups:[i], H:[positions], ana:{}, etat:"jeu"|"morts"|"fini", morts, vue} */
const position0 = o => { const p = Array(o.n * o.n).fill(0), h = HOSHI[o.n], [a, , c] = h, pts = [[c, a], [a, c], [c, c], [a, a]]; for (let k = 0; k < o.hand; k++) p[pts[k][1] * o.n + pts[k][0]] = 1; return { pierres: p, ko: -1, dernier: -1, trait: o.hand ? 2 : 1, pris: [0, 0, 0] }; };
function avance(o, i) {
  const a = o.H[o.H.length - 1], b = Plateau.depuis(o.n, a.pierres, a.ko, a.dernier); b.joue(b.int(i), a.trait);
  const pris = a.pris.slice(); pris[a.trait] += b.pris[a.trait];
  o.coups.push(i); o.H.push({ pierres: b.pierres(), ko: b.ext(b.ko), dernier: i, trait: 3 - a.trait, pris });
}
function cree(o) { const q = Object.assign({ coups: [], ana: {}, etat: "jeu", morts: null }, o, { komi: o.hand ? .5 : 6.5, vue: null }); const L = q.coups; q.coups = []; q.H = [position0(q)]; L.forEach(i => avance(q, i)); return q; }
const sauvePartie = () => { const { n, niv, coul, hand, coups, ana, etat, morts, resultat } = P; S.partie = { n, niv, coul, hand, coups, ana, etat, morts, resultat }; garde(); };
const ici = () => P.H[P.H.length - 1];
// superko : points qui recréeraient une position déjà vue
function interdits() {
  const a = ici(), vues = new Set(P.H.map(h => h.pierres.join(""))), b = Plateau.depuis(P.n, a.pierres, a.ko), r = [];
  for (const p of [...b.vides.slice(0, b.nv)]) { if (!b.legal(p, a.trait)) continue; const m = b.clone(); if (m.joue(p, a.trait) && vues.has(m.pierres().join(""))) r.push(b.ext(p)); } return r;
}
const demande = (h, sims, ms) => ({ n: P.n, pierres: h.pierres, ko: h.ko, dernier: h.dernier, trait: h.trait, komi: P.komi, sims, ms, interdits: h === ici() ? interdits() : [] });
let avant = null, montreZones = false, zones = null, reflechit = false, conseil = null;
const simsCoach = () => P.n === 9 ? 3000 : 2500;

function nouvelle(o) { P = cree(o); avant = null; zones = null; conseil = null; reflechit = false; sauvePartie(); vuePartie(true); }
function vuePartie(debut) {
  const j = ++jeton; reflechit = false;
  if (!P) { P = S.partie ? cree(S.partie) : cree({ n: 9, niv: 0, coul: 1, hand: 0 }); }
  if (P.etat === "jeu") {
    const vide = !P.coups.length;
    dit(ici().trait === P.coul ? (vide ? "À toi ! Commence près d'un coin. Si tu bloques, demande-moi un conseil." : "On reprend la partie. À toi de jouer.") : "Blanc réfléchit…");
    rafraichit(); if (ici().trait !== P.coul) repondIA(j); else prepare(j);
  } else if (P.etat === "morts") phaseMorts(); else fini();
}
function rafraichit(marques) {
  const h = P.vue === null ? ici() : P.H[P.vue], jeu = P.etat === "jeu";
  montre({ n: P.n, pierres: h.pierres, dernier: h.dernier, trait: h.trait, confirme: 1, marques: marques || conseil || {}, zones: P.etat === "morts" ? comptePartie().qui.map((v, i) => v === 1 ? 1 : v === 2 ? -1 : 0) : montreZones ? zones : null, morts: P.etat === "morts" || (P.etat === "fini" && P.vue === null) ? P.morts : null, clic: jeu ? jouePartie : P.etat === "morts" ? basculeMort : null });
  entete(jeu ? "Partie contre l'IA" : P.etat === "morts" ? "Fin de partie" : P.resultat, jeu ? `${P.n} × ${P.n}, niveau ${P.niv + 1}, komi ${String(P.komi).replace(".", ",")}` : P.etat === "fini" && P.vue !== null ? `Coup ${P.vue} sur ${P.coups.length}` : "");
  if (jeu) actions([["Conseil", donneConseil, { fort: 1, off: reflechit }], ["Annuler", annule, { off: P.coups.length < (P.coul === 1 && !P.hand ? 1 : 2) }], ["Passer", () => jouePartie(-1), { off: reflechit }], ["Qui domine ?", basculeZones, { on: montreZones }], ["Abandonner", abandonne, { off: !P.coups.length }]]);
  if (P.etat !== "fini") panneauPartie(h);
}
function panneauPartie(h) {
  const nom = c => c === P.coul ? "Toi" : "IA", t = P.etat === "jeu" && h.trait, r = P.etat === "morts" ? comptePartie() : null;
  $("infos").innerHTML = `<div class="camp"><div class="${t === 1 ? "trait" : ""}"><span>Noir (${nom(1)})</span><b>${r ? r.noir : h.pris[1]}</b><span>${r ? "points" : "prises"}</span></div><div class="${t === 2 ? "trait" : ""}"><span>Blanc (${nom(2)})</span><b>${r ? String(r.blanc + P.komi).replace(".", ",") : h.pris[2]}</b><span>${r ? "points, komi compris" : "prises"}</span></div></div>`;
}
// analyse de la position avant que le joueur réponde, pour juger son coup ensuite
function prepare(j) { avant = S.coach && P.n <= 13 && P.etat === "jeu" ? { k: P.coups.length, r: calcule("cherche", demande(ici(), simsCoach(), 4000)) } : null; if (montreZones) majZones(j); }
async function jouePartie(i) {
  if (reflechit || P.etat !== "jeu" || ici().trait !== P.coul) return; const j = jeton, h = ici();
  if (i >= 0) {
    const b = Plateau.depuis(P.n, h.pierres, h.ko), p = b.int(i);
    if (!b.legal(p, h.trait)) { if (!b.c[p]) dit(pourquoiPas(b, p, h.trait), "oups"); return; }
    if (interdits().includes(i)) return dit("Ce coup recréerait une position déjà vue. Joue d'abord ailleurs.", "oups");
  }
  const a = avant, k = P.coups.length; avant = null; conseil = null; avance(P, i); clac(ici().pris[P.coul] > h.pris[P.coul]); sauvePartie(); reflechit = true; rafraichit();
  let texte = "";
  if (i >= 0) { const b = Plateau.depuis(P.n, ici().pierres); if (b.atari(b.tete[b.int(i)])) texte = "Attention, cette chaîne est en atari."; }
  dit(texte || "Je regarde ton coup…", "pense");
  let avis = null;
  if (a && a.k === k && i >= 0) {
    const [r, s] = await Promise.all([a.r, calcule("cherche", demande(ici(), simsCoach(), 4000))]); if (j !== jeton) return;
    const perte = r.gain - (1 - s.gain), m = r.coups[0].p; P.ana[k] = { g: +(1 - s.gain).toFixed(3), d: +perte.toFixed(3), m };
    if (perte > .15 && m !== i && k > 1) avis = { m, t: `Ce coup te coûte environ ${Math.round(perte * 100)} % de chances de gagner. J'aimais mieux ${nomPoint(m, P.n)} : ${M.explique(P.n, h.pierres, h.ko, m, P.coul)} Tu peux annuler et l'essayer.` };
    sauvePartie();
  }
  await repondIA(j, avis, texte);
}
async function repondIA(j, avis, texte) {
  reflechit = true; const h = ici(), [, sims, erreur] = NIVEAUX[P.niv], t0 = Date.now();
  if (P.coups.length > 1 && h.dernier < 0 && P.H[P.H.length - 2].dernier < 0) return finDeJeu();
  const r = await calcule("coupIA", Object.assign(demande(h, sims, 6000), { erreur, dernierPasse: h.dernier < 0 && P.coups.length > 0 }));
  await attends(Math.max(0, 450 - (Date.now() - t0))); if (j !== jeton) return;
  const av = h.pris[h.trait]; avance(P, r.p); reflechit = false; if (r.p >= 0) clac(ici().pris[h.trait] > av); sauvePartie();
  if (r.p < 0 && h.dernier < 0 && P.coups.length > 1) return finDeJeu();
  conseil = avis ? { [avis.m]: ici().pierres[avis.m] ? { anneau: 1 } : { l: "!", c: "#a3221c" } } : null;
  if (r.p < 0) dit("L'IA passe : elle pense que tout est réglé. Si tu es d'accord, passe aussi et on compte.");
  else if (avis) dit(avis.t, "oups");
  else {
    const b = Plateau.depuis(P.n, ici().pierres), vu = new Set(); let at = 0; for (let q = 0; q < P.n * P.n; q++) if (ici().pierres[q] === P.coul) { const t = b.tete[b.int(q)]; if (!vu.has(t)) { vu.add(t); if (b.atari(t)) at += b.nb[t]; } }
    dit(at ? `Atari ! ${at > 1 ? at + " de tes pierres n'ont" : "Une de tes pierres n'a"} plus qu'une liberté.` : P.ana[P.coups.length - 2] && P.ana[P.coups.length - 2].d < .03 && P.coups.length > 4 ? "Bon coup. À toi." : "À toi de jouer.", at ? "oups" : "");
  }
  rafraichit(); prepare(j);
}
async function donneConseil() {
  const j = jeton, k = P.coups.length; if (reflechit) return; dit("Laisse-moi lire un peu…", "pense");
  const h = ici(), r = await calcule("cherche", demande(h, P.n === 19 ? 6000 : 12000, 5000)); if (j !== jeton || k !== P.coups.length) return;
  const L = r.coups.filter((c, i) => c.p >= 0 && (!i || c.n > r.coups[0].n * .25)).slice(0, 3);
  if (r.coups[0].p < 0 || !L.length) return dit("Je passerais : il ne reste rien d'utile à jouer.");
  conseil = {}; L.forEach((c, i) => conseil[c.p] = { l: "ABC"[i] });
  dit(`Je jouerais A (${nomPoint(L[0].p, P.n)}) : ${M.explique(P.n, h.pierres, h.ko, L[0].p, h.trait)}${L.length > 1 ? " Les autres lettres sont aussi de bons choix." : ""}\nTes chances de gagner : environ ${Math.round(r.gain * 100)} %.`, "content"); rafraichit();
}
async function majZones(j) { const h = ici(), r = await calcule("cherche", demande(h, 1500, 3000)); if (j !== jeton || h !== ici()) return; zones = r.own; rafraichit(); }
function basculeZones() { montreZones = !montreZones; zones = null; if (montreZones) { majZones(jeton); dit("Les petits carrés montrent qui contrôlera probablement chaque point.", "pense"); } rafraichit(); }
function annule() {
  const min = P.hand || P.coul === 2 ? 1 : 0; let k = P.coups.length - 1; while (k > min && P.H[k].trait !== P.coul) k--; if (P.H[k].trait !== P.coul) return;
  ++jeton; P.coups.length = k; P.H.length = k + 1; for (const q in P.ana) if (+q >= k) delete P.ana[q]; conseil = null; reflechit = false; sauvePartie(); dit("Coup repris. Essaie autre chose."); rafraichit(); prepare(jeton);
}
function abandonne() { const j = ++jeton; dit("Tu veux vraiment abandonner cette partie ?"); reflechit = false; actions([["Oui, abandonner", () => { P.etat = "fini"; P.resultat = "Tu as abandonné"; sauvePartie(); fini(); }, { fort: 1 }], ["Continuer à jouer", () => vuePartie()]]); }

/* comptage */
const comptePartie = () => M.compte(P.n, ici().pierres, P.morts);
async function finDeJeu() {
  const j = ++jeton; reflechit = false; dit("On compte…", "pense"); actions([]);
  const h = ici(), r = await calcule("cherche", Object.assign(demande(h, 1500, 4000), { dernier: -1 })); if (j !== jeton) return;
  // une chaîne est morte si ses points finissent surtout chez l'adversaire
  const b = Plateau.depuis(P.n, h.pierres); P.morts = Array(P.n * P.n).fill(false);
  for (let i = 0; i < P.n * P.n; i++) if (h.pierres[i]) { const L = b.chaine(b.int(i)).map(q => r.own[b.ext(q)]), m = L.reduce((a, v) => a + v, 0) / L.length; P.morts[i] = h.pierres[i] === 1 ? m < -.3 : m > .3; }
  P.etat = "morts"; sauvePartie(); phaseMorts();
}
function phaseMorts() {
  dit("J'ai pâli les pierres que je crois mortes. Touche une chaîne pour me corriger, puis valide."); rafraichit();
  actions([["Valider le score", () => { const s = comptePartie(), d = s.noir - s.blanc - P.komi, g = d > 0 ? 1 : 2; P.etat = "fini"; P.resultat = `${g === P.coul ? "Tu gagnes" : "L'IA gagne"} de ${String(Math.abs(d)).replace(".", ",")} point${Math.abs(d) >= 2 ? "s" : ""}`; sauvePartie(); fini(); }, { fort: 1 }], ["Reprendre la partie", () => { P.etat = "jeu"; P.morts = null; const k = P.coups.length; P.coups.length = k - 2; P.H.length = k - 1; if (ici().trait !== P.coul) { P.coups.length--; P.H.length--; } sauvePartie(); vuePartie(); }]]);
}
function basculeMort(i) { if (!ici().pierres[i]) return; const b = Plateau.depuis(P.n, ici().pierres), v = !P.morts[i]; for (const q of b.chaine(b.int(i))) P.morts[b.ext(q)] = v; sauvePartie(); rafraichit(); }

/* revue après la partie */
function sgf() { const c = i => i < 0 ? "" : String.fromCharCode(97 + i % P.n, 97 + (i / P.n | 0)); return `(;GM[1]FF[4]CA[UTF-8]SZ[${P.n}]KM[${P.komi}]RU[Chinese]PB[${P.coul === 1 ? "Moi" : "IA"}]PW[${P.coul === 2 ? "Moi" : "IA"}]` + (P.hand ? `HA[${P.hand}]AB` + P.H[0].pierres.map((v, i) => v ? `[${c(i)}]` : "").join("") : "") + P.coups.map((i, k) => `;${P.H[k].trait === 1 ? "B" : "W"}[${c(i)}]`).join("") + ")"; }
function fini() {
  ++jeton; const K = Object.keys(P.ana).map(Number).sort((a, b) => a - b), pire = K.filter(k => P.ana[k].d > .08 && P.ana[k].m !== P.coups[k]).sort((a, b) => P.ana[b].d - P.ana[a].d).slice(0, 3);
  const va = k => {
    P.vue = Math.max(0, Math.min(P.coups.length, k)); const a = P.ana[P.vue], m = {};
    if (a && P.vue < P.coups.length) { const c = P.coups[P.vue]; if (c >= 0) m[c] = { l: "?", c: "#a3221c" }; if (a.m >= 0) m[a.m] = { l: "A", c: "#1d6b45" };
      if (a.m === c) { dit(`Tu as joué ${nomPoint(c, P.n)}, mon premier choix.`, "content"); } else dit(`Tu as joué ${nomPoint(c, P.n)}. Je proposais A (${nomPoint(a.m, P.n)}) : ${M.explique(P.n, P.H[P.vue].pierres, P.H[P.vue].ko, a.m, P.coul)}`, "pense");
    } rafraichit(m); courbe();
  };
  const courbe = () => { const el = $("courbe"); if (!el || K.length < 2) return; const x = k => 10 + k / Math.max(1, P.coups.length) * 280, y = g => 10 + (1 - g) * 100; el.innerHTML = `<path d="M10 60H290" stroke="var(--doux)" stroke-dasharray="3 4"/><polyline points="${K.map(k => x(k).toFixed(1) + "," + y(P.ana[k].g).toFixed(1)).join(" ")}" fill="none" stroke="var(--encre)" stroke-width="2.5" stroke-linejoin="round"/>${pire.map(k => `<circle cx="${x(k)}" cy="${y(P.ana[k].g)}" r="5" fill="var(--non)"/>`).join("")}${P.vue !== null ? `<path d="M${x(P.vue)} 6V114" stroke="var(--non)" stroke-width="2"/>` : ""}`; };
  P.vue = null; dit(pire.length ? "Revoir ses erreurs, c'est là qu'on progresse le plus. Voici les coups à revoir." : K.length ? "Belle partie, je n'ai pas vu de grosse erreur. Essaie le niveau suivant !" : "Partie terminée. Active mes conseils pour avoir une revue la prochaine fois.", pire.length ? "" : "content");
  $("infos").innerHTML = (K.length > 1 ? `<div><b>Tes chances de gagner</b><svg id="courbe" class="courbe" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Courbe de tes chances de gagner"></svg></div>` : "") + `<div class="erreurs">${pire.map(k => `<button class="b" data-k="${k}">Coup ${k + 1}, ${nomPoint(P.coups[k], P.n)} : environ ${Math.round(P.ana[k].d * 100)} % perdus</button>`).join("")}</div><details><summary>Exporter la partie (SGF)</summary><textarea id="sgf" rows="4" readonly aria-label="Partie au format SGF"></textarea></details>`;
  $("sgf").value = sgf(); $("sgf").onfocus = e => e.target.select();
  $("infos").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { va(+b.dataset.k); $("goban").scrollIntoView({ block: "center" }); });
  const cv = $("courbe"); if (cv) cv.onclick = e => { const r = cv.getBoundingClientRect(); va(Math.round(((e.clientX - r.left) / r.width * 300 - 10) / 280 * P.coups.length)); };
  rafraichit(); courbe();
  const nav = d => va((P.vue === null ? P.coups.length : P.vue) + d);
  actions([["Nouvelle partie", () => nouvelle({ n: P.n, niv: P.niv, coul: P.coul, hand: P.hand }), { fort: 1 }], ["Coup précédent", () => nav(-1)], ["Coup suivant", () => nav(1)]]);
}
function basPartie() {
  const o = (id, L, v) => `<select id="${id}">${L.map(([a, b]) => `<option value="${a}" ${a === v ? "selected" : ""}>${b}</option>`).join("")}</select>`, q = S.partie || { n: 9, niv: 0, coul: 1, hand: 0 };
  $("bas").innerHTML = `<h2>Nouvelle partie</h2><div class="champs"><label>Plateau${o("rN", [[9, "9 × 9, rapide"], [13, "13 × 13"], [19, "19 × 19, officiel"]], q.n)}</label><label>Niveau de l'IA${o("rL", NIVEAUX.map((v, i) => [i, v[0]]), q.niv)}</label><label>Tu joues${o("rC", [[1, "Noir"], [2, "Blanc"]], q.coul)}</label><label>Pierres d'avance pour toi${o("rH", [[0, "Aucune"], [2, "2"], [3, "3"], [4, "4"]], q.hand)}</label><label>Mes conseils${o("rA", [[1, "Oui, corrige mes coups"], [0, "Non"]], +S.coach)}</label></div>
  <div class="rang" style="margin-top:16px"><button class="b fort" id="go">Commencer</button></div>
  <h2>Pour vraiment progresser</h2><p class="n">Reste sur 9 × 9 jusqu'à battre régulièrement le niveau 3, passe à 13 × 13, puis à 19 × 19. Monte d'un niveau dès que tu gagnes trois parties de suite. Sur 19 × 19, cette IA reste faible en stratégie : affronte aussi des humains, par exemple sur <a href="https://online-go.com">online-go.com</a>, gratuit.</p>`;
  const maj = () => { const b = $("rC").value === "2"; $("rH").disabled = b; if (b) $("rH").value = "0"; }; $("rC").onchange = maj; maj();
  $("rA").onchange = e => { S.coach = e.target.value === "1"; garde(); };
  $("go").onclick = () => { S.coach = $("rA").value === "1"; montreZones = false; nouvelle({ n: +$("rN").value, niv: +$("rL").value, coul: +$("rC").value, hand: +$("rH").value }); scrollTo({ top: 0 }); };
}

/* ---------- navigation ---------- */
function route() {
  const v = { "#problemes": "problemes", "#partie": "partie" }[location.hash] || "lecons"; ++jeton; conseil = null;
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (v === "lecons") vueLecon(); else if (v === "problemes") vueProbleme(courant); else { basPartie(); vuePartie(); }
}
$("son").onclick = () => { S.son = !S.son; $("son").setAttribute("aria-pressed", S.son); garde(); clac(); };
$("son").setAttribute("aria-pressed", S.son);
addEventListener("hashchange", () => { route(); scrollTo({ top: 0 }); });
route();
}
