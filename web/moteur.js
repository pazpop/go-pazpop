/* Deux yeux : moteur de Go (règles, IA Monte-Carlo, solveurs tactiques).
   Tout tient dans une fonction pour pouvoir être copié tel quel dans un Web Worker.
   Points : index 0..n*n-1 à l'extérieur, index avec bordure à l'intérieur.
   Couleurs : 0 vide, 1 Noir, 2 Blanc, 3 bordure. */
function MoteurGo() {
  const PASSE = 0;

  class Plateau {
    constructor(n) {
      this.n = n; this.W = n + 2;
      const S = this.S = this.W * this.W;
      this.D = [-this.W, -1, 1, this.W];
      this.c = new Uint8Array(S).fill(3);
      this.tete = new Int16Array(S); this.suiv = new Int16Array(S);
      this.nb = new Int16Array(S);
      // pseudo-libertés : nombre, somme, somme des carrés (détecte l'atari sans parcourir la chaîne)
      this.lc = new Float64Array(S); this.ls = new Float64Array(S); this.lq = new Float64Array(S);
      this.vides = new Int16Array(S); this.pv = new Int16Array(S); this.nv = 0;
      this.ko = 0; this.dernier = 0; this.pris = [0, 0, 0];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const p = this.int(y * n + x); this.c[p] = 0; this.pv[p] = this.nv; this.vides[this.nv++] = p;
      }
    }
    int(i) { return i < 0 ? 0 : (((i / this.n) | 0) + 1) * this.W + (i % this.n) + 1; }
    ext(p) { return p === 0 ? -1 : (((p / this.W) | 0) - 1) * this.n + (p % this.W) - 1; }
    copieDe(b) {
      this.c.set(b.c); this.tete.set(b.tete); this.suiv.set(b.suiv); this.nb.set(b.nb);
      this.lc.set(b.lc); this.ls.set(b.ls); this.lq.set(b.lq);
      this.vides.set(b.vides); this.pv.set(b.pv); this.nv = b.nv;
      this.ko = b.ko; this.dernier = b.dernier; this.pris = b.pris.slice(); return this;
    }
    clone() { return new Plateau(this.n).copieDe(this); }
    static depuis(n, pierres, ko = -1, dernier = -1) {
      const b = new Plateau(n);
      for (let i = 0; i < n * n; i++) if (pierres[i]) b.joue(b.int(i), pierres[i]);
      b.ko = b.int(ko); b.dernier = b.int(dernier); b.pris = [0, 0, 0]; return b;
    }
    pierres() { const r = []; for (let i = 0; i < this.n * this.n; i++) r.push(this.c[this.int(i)]); return r; }
    cle() { return String.fromCharCode.apply(null, this.c); }
    atari(h) { return this.lc[h] * this.lq[h] === this.ls[h] * this.ls[h]; }
    // seule liberté d'une chaîne en atari
    lib1(h) { return this.ls[h] / this.lc[h]; }
    libertes(p, max = 999) {
      const vu = new Set(), h = this.tete[p]; let q = h;
      do { for (const d of this.D) if (this.c[q + d] === 0) { vu.add(q + d); if (vu.size >= max) return [...vu]; } q = this.suiv[q]; } while (q !== h);
      return [...vu];
    }
    chaine(p) { const r = [], h = this.tete[p]; let q = h; do { r.push(q); q = this.suiv[q]; } while (q !== h); return r; }
    legal(p, col, sansKo) {
      if (p === PASSE) return true;
      const c = this.c; if (c[p] !== 0 || (p === this.ko && !sansKo)) return false;
      for (let k = 0; k < 4; k++) {
        const q = p + this.D[k], v = c[q];
        if (v === 0) return true; if (v === 3) continue;
        if (v === col ? !this.atari(this.tete[q]) : this.atari(this.tete[q])) return true;
      }
      return false;
    }
    joue(p, col) {
      this.ko = 0; this.dernier = p; if (p === PASSE) return 0;
      const c = this.c, T = this.tete, D = this.D, lc = this.lc, ls = this.ls, lq = this.lq;
      c[p] = col; const last = this.vides[--this.nv], ix = this.pv[p]; this.vides[ix] = last; this.pv[last] = ix;
      let n = 0, s = 0, q2 = 0;
      for (let k = 0; k < 4; k++) {
        const q = p + D[k], v = c[q];
        if (v === 0) { n++; s += q; q2 += q * q; }
        else if (v !== 3) { const h = T[q]; lc[h]--; ls[h] -= p; lq[h] -= p * p; }
      }
      T[p] = p; this.suiv[p] = p; this.nb[p] = 1; lc[p] = n; ls[p] = s; lq[p] = q2;
      let pris = 0, un = 0;
      for (let k = 0; k < 4; k++) {
        const q = p + D[k], v = c[q];
        if (v === col) {
          let a = T[p], b = T[q]; if (a === b) continue;
          if (this.nb[a] < this.nb[b]) { const t = a; a = b; b = t; }
          let r = b; do { T[r] = a; r = this.suiv[r]; } while (r !== b);
          const t = this.suiv[a]; this.suiv[a] = this.suiv[b]; this.suiv[b] = t;
          this.nb[a] += this.nb[b]; lc[a] += lc[b]; ls[a] += ls[b]; lq[a] += lq[b];
        } else if (v === 3 - col && lc[T[q]] === 0) { un = q; pris += this.retire(T[q]); }
      }
      this.pris[col] += pris;
      const h = T[p];
      if (pris === 1 && this.nb[h] === 1 && lc[h] === 1) this.ko = un;
      return pris;
    }
    retire(h) {
      const L = this.chaine(h);
      for (const q of L) { this.c[q] = 0; this.pv[q] = this.nv; this.vides[this.nv++] = q; }
      for (const q of L) for (let k = 0; k < 4; k++) {
        const r = q + this.D[k], v = this.c[r];
        if (v === 1 || v === 2) { const t = this.tete[r]; this.lc[t]++; this.ls[t] += q; this.lq[t] += q * q; }
      }
      return L.length;
    }
    oeil(p, col) {
      const c = this.c, D = this.D, W = this.W;
      for (let k = 0; k < 4; k++) { const v = c[p + D[k]]; if (v !== col && v !== 3) return false; }
      let adv = 0, bord = 0;
      for (const d of [-W - 1, -W + 1, W - 1, W + 1]) { const v = c[p + d]; if (v === 3) bord = 1; else if (v === 3 - col) adv++; }
      return adv + bord < 2;
    }
    // libertés de la chaîne formée si col joue en p (approché, sans compter les prises)
    libApres(p, col, max) {
      const vu = new Set();
      for (let k = 0; k < 4; k++) {
        const q = p + this.D[k], v = this.c[q];
        if (v === 0) vu.add(q);
        else if (v === col) for (const l of this.libertes(q, max + 1)) { if (l !== p) vu.add(l); }
        else if (v === 3 - col && this.atari(this.tete[q])) return max;
        if (vu.size >= max) return max;
      }
      return vu.size;
    }
  }

  /* ---------- motifs 3x3 (hane, coupes, bord) utilisés dans les parties simulées ---------- */
  const MOTIFS = [["XOX", "...", "???"], ["XO.", "...", "?.?"], ["XO?", "X..", "x.?"], [".O.", "X..", "..."],
    ["XO?", "O.o", "?o?"], ["XO?", "O.X", "???"], ["?X?", "O.O", "ooo"], ["OX?", "o.O", "???"],
    ["X.?", "O.?", "###"], ["OX?", "X.O", "###"], ["?X?", "x.O", "###"], ["?XO", "x.x", "###"], ["?OX", "X.O", "###"]];
  let motif = null;
  function prepareMotifs() {
    motif = new Uint8Array(65536);
    const val = { ".": [0], X: [1], O: [2], "#": [3], "?": [0, 1, 2, 3], x: [0, 2, 3], o: [0, 1, 3] };
    const inv = { X: "O", O: "X", x: "o", o: "x" };
    const tourne = m => [0, 1, 2].map(y => [0, 1, 2].map(x => m[2 - x][y]).join(""));
    const pose = (m, i, k) => {
      if (i === 9) { motif[k] = 1; return; }
      if (i === 4) return pose(m, 5, k);
      const pos = i < 4 ? i : i - 1;
      for (const v of val[m[(i / 3) | 0][i % 3]]) pose(m, i + 1, k | (v << (2 * pos)));
    };
    for (let m of MOTIFS) for (let r = 0; r < 4; r++) {
      m = tourne(m);
      for (const f of [m, m.slice().reverse()]) { pose(f, 0, 0); pose(f.map(l => l.replace(/[XOxo]/g, z => inv[z])), 0, 0); }
    }
  }
  function voisins8(b, p) {
    const c = b.c, W = b.W;
    return c[p - W - 1] | c[p - W] << 2 | c[p - W + 1] << 4 | c[p - 1] << 6 | c[p + 1] << 8 | c[p + W - 1] << 10 | c[p + W] << 12 | c[p + W + 1] << 14;
  }

  /* ---------- partie simulée ---------- */
  function coupSimule(b, col) {
    const p = b.dernier;
    if (p) {
      const c = b.c, D = b.D;
      if (Math.random() < .9) {
        // prendre la pierre qui vient d'être jouée, ou sauver sa propre chaîne
        if (c[p] && b.atari(b.tete[p])) { const l = b.lib1(b.tete[p]); if (b.legal(l, col)) return l; }
        for (let k = 0; k < 4; k++) {
          const q = p + D[k];
          if (c[q] === col && b.atari(b.tete[q])) {
            for (const s of b.chaine(q)) for (let j = 0; j < 4; j++) {
              const r = s + D[j];
              if (c[r] === 3 - col && b.atari(b.tete[r])) { const l = b.lib1(b.tete[r]); if (b.legal(l, col)) return l; }
            }
            const l = b.lib1(b.tete[q]); if (b.legal(l, col) && b.libApres(l, col, 2) >= 2) return l;
          }
        }
      }
      if (Math.random() < .9) {
        const W = b.W, o = [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1], d = (Math.random() * 8) | 0;
        for (let k = 0; k < 8; k++) {
          const q = p + o[(k + d) & 7];
          if (c[q] === 0 && motif[voisins8(b, q)] && b.legal(q, col) && !b.oeil(q, col) && b.libApres(q, col, 2) >= 2) return q;
        }
      }
    }
    const n = b.nv; if (!n) return PASSE;
    let i = (Math.random() * n) | 0, secours = 0;
    for (let k = 0; k < n; k++, i = i + 1 === n ? 0 : i + 1) {
      const q = b.vides[i];
      if (b.oeil(q, col) || !b.legal(q, col)) continue;
      if (Math.random() < .9 && b.libApres(q, col, 2) < 2) { secours = q; continue; }
      return q;
    }
    return secours;
  }
  function aire(b, own) {
    let s = 0;
    for (let y = 1; y <= b.n; y++) for (let x = 1; x <= b.n; x++) {
      const p = y * b.W + x; let v = b.c[p];
      if (!v) { for (let k = 0; k < 4 && !v; k++) { const w = b.c[p + b.D[k]]; if (w === 1 || w === 2) v = w; } }
      if (v === 1) { s++; if (own) own[p]++; } else if (v === 2) { s--; if (own) own[p]--; }
    }
    return s;
  }
  function simule(b, col, own, amaf) {
    let passes = 0;
    for (let k = 0, M = b.n * b.n * 3; k < M && passes < 2; k++) {
      const p = coupSimule(b, col); b.joue(p, col);
      if (p) { passes = 0; if (amaf && !amaf[p]) amaf[p] = col; } else passes++;
      col = 3 - col;
    }
    return aire(b, own);
  }

  /* ---------- recherche arborescente (MCTS + RAVE) ---------- */
  const ligne = (b, p) => { const x = p % b.W, y = (p / b.W) | 0; return Math.min(x, y, b.n + 1 - x, b.n + 1 - y); };
  function presPierre(b, p, r) {
    const x = p % b.W, y = (p / b.W) | 0;
    for (let j = Math.max(1, y - r); j <= Math.min(b.n, y + r); j++) for (let i = Math.max(1, x - r); i <= Math.min(b.n, x + r); i++) if (b.c[j * b.W + i]) return true;
    return false;
  }
  function etend(b, col, interdits) {
    const fils = [];
    for (let i = 0; i < b.nv; i++) {
      const p = b.vides[i];
      if (b.oeil(p, col) || !b.legal(p, col) || (interdits && interdits.has(p))) continue;
      let v = 10, w = 5; const D = b.D;
      let prise = 0, sauve = 0;
      for (let k = 0; k < 4; k++) {
        const q = p + D[k], c = b.c[q]; if (c !== 1 && c !== 2) continue;
        const h = b.tete[q]; if (!b.atari(h)) continue;
        if (c === 3 - col) prise += b.nb[h]; else sauve += b.nb[h];
      }
      const la = b.libApres(p, col, 3);
      if (prise) { const z = prise > 1 ? 30 : 12; v += z; w += z; }
      if (sauve && la >= 2) { const z = sauve > 1 ? 25 : 10; v += z; w += z; }
      if (la < 2) v += 12;
      if (motif[voisins8(b, p)]) { v += 10; w += 10; }
      if (b.dernier) {
        const d = Math.abs(p % b.W - b.dernier % b.W) + Math.abs(((p / b.W) | 0) - ((b.dernier / b.W) | 0));
        if (d <= 3) { const z = [0, 14, 12, 7][d]; v += z; w += z; }
      }
      const l = ligne(b, p);
      if (l <= 3 && !presPierre(b, p, 3)) { if (l < 3) v += 12; else { v += 10; w += 10; } }
      else if (l === 1 && !presPierre(b, p, 1)) v += 10;
      fils.push({ m: p, v, w, n: 0, rv: 0, rw: 0, f: null });
    }
    if (!fils.length || b.nv < b.n * b.n * .3) fils.push({ m: PASSE, v: 10, w: b.dernier === 0 ? 5 : 2, n: 0, rv: 0, rw: 0, f: null });
    return fils;
  }
  function choisit(fils) {
    let best = null, bs = -1;
    for (const k of fils) {
      let e = k.w / k.v;
      if (k.rv > 0) { const beta = k.rv / (k.rv + k.v + k.rv * k.v / 3500); e = beta * k.rw / k.rv + (1 - beta) * e; }
      e += Math.random() * 1e-4; if (e > bs) { bs = e; best = k; }
    }
    return best;
  }
  /* q = {n, pierres, ko, dernier, trait, komi, sims, ms, interdits} */
  function cherche(q) {
    if (!motif) prepareMotifs();
    const base = Plateau.depuis(q.n, q.pierres, q.ko, q.dernier), col0 = q.trait, b = new Plateau(q.n);
    const own = new Float64Array(base.S), amaf = new Uint8Array(base.S), fin = Date.now() + (q.ms || 1e9);
    const rac = { v: 0, w: 0, f: etend(base, col0, new Set((q.interdits || []).map(i => base.int(i)))) };
    let s = 0, tot = 0;
    for (; s < q.sims; s++) {
      if ((s & 15) === 0 && Date.now() > fin) break;
      b.copieDe(base); amaf.fill(0);
      let nd = rac, col = col0, passes = 0; const chemin = [rac];
      while (nd.f && passes < 2) {
        nd = choisit(nd.f); chemin.push(nd); b.joue(nd.m, col);
        if (nd.m) { passes = 0; if (!amaf[nd.m]) amaf[nd.m] = col; } else passes++;
        col = 3 - col;
        if (!nd.f && nd.n >= 2 && passes < 2) nd.f = etend(b, col);
      }
      const sc = passes < 2 ? simule(b, col, own, amaf) : aire(b, own);
      tot += sc; const noir = sc - q.komi > 0;
      let c = col0;
      for (let i = 0; i < chemin.length; i++) {
        const k = chemin[i];
        if (i) { k.v++; k.n++; if (noir === (c === 1)) k.w++; c = 3 - c; }
        if (k.f) for (const f of k.f) if (f.m && amaf[f.m] === c) { f.rv++; if (noir === (c === 1)) f.rw++; }
      }
    }
    const coups = rac.f.map(k => ({ p: base.ext(k.m), n: k.n, g: k.w / k.v })).sort((x, y) => y.n - x.n || y.g - x.g);
    const o = []; for (let i = 0; i < q.n * q.n; i++) o.push(own[base.int(i)] / Math.max(1, s));
    return { coups: coups.slice(0, 8), gain: coups[0].g, sims: s, own: o, ecart: tot / Math.max(1, s) - q.komi };
  }
  /* début de partie : occuper un coin libre */
  /* coup de l'IA, avec l'arrêt de partie et les erreurs volontaires des petits niveaux */
  function coinLibre(q) {
    const n = q.n; if (n < 13 || q.pierres.filter(Boolean).length > (n > 13 ? 12 : 8)) return -1;
    const L = [], m = n - 1, k = n > 13 ? 6 : 5;
    for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      let libre = true; for (let y = 0; y < k && libre; y++) for (let x = 0; x < k; x++) if (q.pierres[(fy ? m - y : y) * n + (fx ? m - x : x)]) { libre = false; break; }
      if (libre) { const [a, b] = [[3, 3], [3, 2], [2, 3]][(Math.random() * 3) | 0]; L.push((fy ? m - b : b) * n + (fx ? m - a : a)); }
    }
    if (!L.length) return -1;
    // sauf urgence : une chaîne en atari passe avant
    const b = Plateau.depuis(n, q.pierres, q.ko); for (let i = 0; i < n * n; i++) if (q.pierres[i] && b.atari(b.tete[b.int(i)])) return -1;
    return L[(Math.random() * L.length) | 0];
  }
  function coupIA(q) {
    const coin = coinLibre(q); if (coin >= 0) return { p: coin, coups: [], gain: .5, own: [] };
    const r = cherche(q); let p = r.coups[0].p;
    const pose = q.pierres.filter(Boolean).length, regle = r.sims > 60 && r.own.every(v => Math.abs(v) > .8);
    if (pose > q.n * q.n * .35 && regle) p = -1;
    else if (q.dernierPasse && r.sims > 60) {
      const morts = q.pierres.map((c, i) => c && (c === 1 ? r.own[i] < -.4 : r.own[i] > .4));
      const s = compte(q.n, q.pierres, morts), d = s.noir - s.blanc - q.komi;
      if (r.own.filter(v => Math.abs(v) < .6).length < 4 && (d > 0) === (q.trait === 1)) p = -1;
    }
    if (p >= 0 && q.erreur && Math.random() < q.erreur) {
      const b = Plateau.depuis(q.n, q.pierres, q.ko, q.dernier), L = [];
      for (let i = 0; i < b.nv; i++) {
        const v = b.vides[i];
        if (!b.oeil(v, q.trait) && b.legal(v, q.trait) && ligne(b, v) > 1 && b.libApres(v, q.trait, 2) > 1 && !(q.interdits || []).includes(b.ext(v))) L.push(b.ext(v));
      }
      if (L.length) p = L[(Math.random() * L.length) | 0];
    }
    return Object.assign(r, { p });
  }
  /* score à la chinoise : pierres vivantes + points entourés */
  function compte(n, pierres, morts) {
    const g = pierres.map((c, i) => morts && morts[i] ? 0 : c), qui = g.slice(), vu = new Set();
    const vois = i => { const x = i % n, r = []; if (x) r.push(i - 1); if (x < n - 1) r.push(i + 1); if (i >= n) r.push(i - n); if (i < n * n - n) r.push(i + n); return r; };
    for (let i = 0; i < n * n; i++) if (!g[i] && !vu.has(i)) {
      const zone = [i], bords = new Set(); vu.add(i);
      for (let k = 0; k < zone.length; k++) for (const j of vois(zone[k])) if (g[j]) bords.add(g[j]); else if (!vu.has(j)) { vu.add(j); zone.push(j); }
      if (bords.size === 1) for (const z of zone) qui[z] = [...bords][0];
    }
    return { noir: qui.filter(v => v === 1).length, blanc: qui.filter(v => v === 2).length, qui };
  }

  /* ---------- solveur de capture ----------
     attaque() : l'attaquant peut-il capturer la chaîne en t ? renvoie le coup ou 0.
     defend()  : le défenseur peut-il s'en sortir ? renvoie le coup, -1 = passer, 0 = perdu. */
  class Capture {
    constructor(large) { this.large = large; this.noeuds = 0; this.max = 4e5; this.memo = new Map(); }
    attaque(b, t, prof, plis = 0) {
      const def = b.c[t], att = 3 - def, L = b.libertes(t, 4);
      if (L.length === 1) return b.legal(L[0], att) ? L[0] : 0;
      if (L.length > 3 || prof <= 0 || plis > 60 || this.noeuds > this.max) return 0;
      const cle = b.cle() + b.ko + "," + prof, m = this.memo.get(cle); if (m !== undefined) return m;
      let res = 0;
      for (const p of this.candidats(b, t, L)) if (this.gagneApres(b, t, p, prof, plis)) { res = p; break; }
      this.memo.set(cle, res); return res;
    }
    candidats(b, t, L) {
      const s = new Set(L);
      for (const l of L) for (const d of b.D) if (b.c[l + d] === 0) s.add(l + d);
      for (const q of b.chaine(t)) for (const d of b.D) if (b.c[q + d] === 3 - b.c[t]) for (const l of b.libertes(q + d, 3)) s.add(l);
      return s;
    }
    gagneApres(b, t, p, prof, plis = 0) {
      const att = 3 - b.c[t]; if (!b.legal(p, att)) return false;
      this.noeuds++; const n = b.clone(); n.joue(p, att);
      return n.c[t] === 0 || this.defend(n, t, prof - (n.atari(n.tete[t]) ? 0 : 1), plis + 1) === 0;
    }
    // coups utiles au défenseur ; complet quand la chaîne est en atari
    reponses(b, t) {
      const def = b.c[t], S = new Set(), L = b.libertes(t);
      for (const q of b.chaine(t)) for (const d of b.D) { const r = q + d; if (b.c[r] === 3 - def && b.atari(b.tete[r])) S.add(b.lib1(b.tete[r])); }
      for (const l of L) S.add(l);
      if (L.length > 1) {
        const W = b.W; for (let i = 0; i < b.nv; i++) {
          const p = b.vides[i];
          if (this.large || L.some(l => Math.abs(l % W - p % W) + Math.abs(((l / W) | 0) - ((p / W) | 0)) <= 2)) S.add(p);
        }
        S.add(PASSE);
      }
      return S;
    }
    defend(b, t, prof, plis = 0) {
      const def = b.c[t]; if (prof < 0) return -1;
      if (b.libertes(t, 4).length > 3) return -1;
      for (const p of this.reponses(b, t)) {
        if (!b.legal(p, def, true)) continue;
        const n = b.clone(); n.joue(p, def); this.noeuds++;
        if (!this.attaque(n, t, prof, plis + 1)) return p || -1;
      }
      return 0;
    }
  }

  /* ---------- solveur de vie et mort (zone fermée) ---------- */
  class VieMort {
    constructor(zone) { this.zone = zone; this.memo = new Map(); this.ko = false; this.noeuds = 0; }
    joue(b, p, col, h) {
      if (!b.legal(p, col, true)) return null;
      if (p && p === b.ko) { this.ko = true; return null; }
      const n = b.clone(); n.joue(p, col); this.noeuds++;
      if (p && h.includes(n.cle())) { this.ko = true; return null; }
      return n;
    }
    tue(b, t, h = [b.cle()]) {
      const att = 3 - b.c[t], cle = "T" + b.cle() + b.ko; let r = this.memo.get(cle); if (r !== undefined) return r;
      r = 0; if (h.length < 40 && this.noeuds < 3e5) for (const p of this.zone) {
        const n = this.joue(b, p, att, h); if (!n) continue;
        if (!n.c[t] || !this.vit(n, t, h.concat(n.cle()))) { r = p; break; }
      }
      this.memo.set(cle, r); return r;
    }
    vit(b, t, h = [b.cle()]) {
      const def = b.c[t], cle = "V" + b.cle() + b.ko; let r = this.memo.get(cle); if (r !== undefined) return r;
      r = 0; for (const p of [...this.zone, PASSE]) {
        const n = this.joue(b, p, def, h); if (!n) continue;
        if (!this.tue(n, t, p ? h.concat(n.cle()) : h)) { r = p || -1; break; }
      }
      this.memo.set(cle, r); return r;
    }
  }
  /* zone d'yeux : vides et pierres adverses enfermés par la chaîne en t (sans traverser ses alliées) */
  function zoneDe(b, t) {
    const def = b.c[t], res = new Set(), vu = new Set();
    for (const q of b.chaine(t)) for (const d of b.D) {
      const dep = q + d; if (b.c[dep] !== 0 || vu.has(dep)) continue;
      const z = [dep]; vu.add(dep);
      for (let k = 0; k < z.length; k++) for (const e of b.D) { const r = z[k] + e; if (b.c[r] !== 3 && b.c[r] !== def && !vu.has(r)) { vu.add(r); z.push(r); } }
      if (z.length <= 9) z.forEach(x => res.add(x));
    }
    return [...res];
  }

  /* ---------- explications en français d'un coup ---------- */
  function explique(n, pierres, ko, i, col) {
    if (i < 0) return "passer : il ne reste rien d'utile à jouer.";
    const b = Plateau.depuis(n, pierres, ko), p = b.int(i), moi = new Set(), lui = new Set();
    for (const d of b.D) { const v = b.c[p + d]; if (v === col) moi.add(b.tete[p + d]); else if (v === 3 - col) lui.add(b.tete[p + d]); }
    const prises = [...lui].filter(h => b.atari(h)), sauv = [...moi].filter(h => b.atari(h));
    const pl = k => k > 1 ? k + " pierres" : "une pierre";
    if (prises.length) return "il capture " + pl(prises.reduce((s, h) => s + b.nb[h], 0)) + ".";
    const a = b.clone(); a.joue(p, col);
    if (sauv.length && !a.atari(a.tete[p])) return "il sauve " + pl(sauv.reduce((s, h) => s + b.nb[h], 0)) + " en atari.";
    if (moi.size > 1) return "il relie tes groupes : une chaîne de " + a.nb[a.tete[p]] + " pierres est plus difficile à attaquer.";
    const at = [...lui].filter(h => a.atari(a.tete[h]));
    if (at.length) return "il met " + pl(at.reduce((s, h) => s + b.nb[h], 0)) + " en atari.";
    if (lui.size > 1) return "il sépare deux groupes adverses.";
    const l = ligne(b, p);
    if (!presPierre(b, p, 2)) return l <= 4 && n > 9 ? "il prend une zone encore libre, à bonne hauteur du bord." : "il occupe une grande zone encore libre.";
    if (lui.size && moi.size) return "il renforce ta position au contact et réduit les libertés adverses.";
    if (lui.size) return "il gêne le développement adverse au contact.";
    if (moi.size) return "il prolonge ton groupe et lui donne des libertés.";
    return l <= 2 ? "il protège la frontière de ton territoire." : "il agrandit ta zone d'influence.";
  }
  return { Plateau, cherche, coupIA, compte, Capture, VieMort, zoneDe, explique, PASSE };
}
if (typeof module !== "undefined") module.exports = MoteurGo;
