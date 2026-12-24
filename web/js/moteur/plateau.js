/* Le plateau et ses règles : poser, capturer, ko, suicide interdit.

   Deux façons de désigner un point :
   - l'indice, de 0 à n*n-1, ligne par ligne : celui des données et de l'interface (-1 = passer) ;
   - le point interne `p`, dans une grille entourée d'une bordure, qui évite de tester les bords (0 = passer).

   Une chaîne est désignée par sa pierre de tête : `tete[p]`. */
export const VIDE = 0;
export const NOIR = 1;
export const BLANC = 2;
export const BORD = 3;
export const PASSE = 0;

export const adverse = (couleur) => 3 - couleur;

export class Plateau {
  constructor(n) {
    this.n = n;
    this.largeur = n + 2;
    const total = this.largeur * this.largeur;
    this.directions = [-this.largeur, -1, 1, this.largeur];
    this.cases = new Uint8Array(total).fill(BORD);
    this.tete = new Int16Array(total);
    this.suivante = new Int16Array(total); // liste circulaire des pierres d'une chaîne
    this.nbPierres = new Int16Array(total);
    // Libertés d'une chaîne, comptées avec leurs répétitions : nombre, somme, somme des carrés.
    // Cela suffit à reconnaître l'atari sans parcourir la chaîne (voir `enAtari`).
    this.nbLib = new Float64Array(total);
    this.sommeLib = new Float64Array(total);
    this.carresLib = new Float64Array(total);
    // Les points vides : les `nbVides` premiers de `vides`, et la place de chacun dans ce tableau.
    this.vides = new Int16Array(total);
    this.placeVide = new Int16Array(total);
    this.nbVides = 0;
    this.ko = 0;
    this.dernier = 0;
    this.prises = [0, 0, 0]; // pierres capturées par chaque couleur
    for (let i = 0; i < n * n; i++) this.#ajouteVide(this.point(i));
  }

  static depuis(n, pierres, ko = -1, dernier = -1) {
    const b = new Plateau(n);
    for (let i = 0; i < n * n; i++) if (pierres[i]) b.joue(b.point(i), pierres[i]);
    b.ko = b.point(ko);
    b.dernier = b.point(dernier);
    b.prises = [0, 0, 0];
    return b;
  }

  point(indice) {
    if (indice < 0) return PASSE;
    return (((indice / this.n) | 0) + 1) * this.largeur + (indice % this.n) + 1;
  }

  indice(p) {
    if (p === PASSE) return -1;
    return (((p / this.largeur) | 0) - 1) * this.n + (p % this.largeur) - 1;
  }

  copieDe(b) {
    this.cases.set(b.cases);
    this.tete.set(b.tete);
    this.suivante.set(b.suivante);
    this.nbPierres.set(b.nbPierres);
    this.nbLib.set(b.nbLib);
    this.sommeLib.set(b.sommeLib);
    this.carresLib.set(b.carresLib);
    this.vides.set(b.vides);
    this.placeVide.set(b.placeVide);
    this.nbVides = b.nbVides;
    this.ko = b.ko;
    this.dernier = b.dernier;
    this.prises = b.prises.slice();
    return this;
  }

  clone() {
    return new Plateau(this.n).copieDe(this);
  }

  pierres() {
    return Array.from({ length: this.n * this.n }, (_, i) => this.cases[this.point(i)]);
  }

  pointsVides() {
    return Array.from(this.vides.slice(0, this.nbVides));
  }

  // Texte unique pour une position, pour s'en souvenir dans une Map.
  cle() {
    return String.fromCharCode.apply(null, this.cases);
  }

  /* ---------- chaînes ---------- */

  // Toutes les libertés comptées sont le même point si nombre × carrés = somme².
  enAtari(p) {
    const t = this.tete[p];
    return this.nbLib[t] * this.carresLib[t] === this.sommeLib[t] * this.sommeLib[t];
  }

  // La seule liberté d'une chaîne en atari.
  derniereLiberte(p) {
    const t = this.tete[p];
    return this.sommeLib[t] / this.nbLib[t];
  }

  taille(p) {
    return this.nbPierres[this.tete[p]];
  }

  chaine(p) {
    const pierres = [];
    const debut = this.tete[p];
    let q = debut;
    do {
      pierres.push(q);
      q = this.suivante[q];
    } while (q !== debut);
    return pierres;
  }

  // Les libertés distinctes, en s'arrêtant dès qu'il y en a `max`.
  libertes(p, max = Infinity) {
    const vues = new Set();
    const debut = this.tete[p];
    let q = debut;
    do {
      for (const d of this.directions) {
        if (this.cases[q + d] === VIDE) {
          vues.add(q + d);
          if (vues.size >= max) return [...vues];
        }
      }
      q = this.suivante[q];
    } while (q !== debut);
    return [...vues];
  }

  // Libertés de la chaîne formée si `couleur` joue en p, plafonnées à `max`.
  // Approché : une prise compte tout de suite pour `max`.
  libertesApres(p, couleur, max) {
    const vues = new Set();
    for (const d of this.directions) {
      const q = p + d;
      const v = this.cases[q];
      if (v === VIDE) vues.add(q);
      else if (v === couleur) {
        for (const l of this.libertes(q, max + 1)) if (l !== p) vues.add(l);
      } else if (v === adverse(couleur) && this.enAtari(q)) return max;
      if (vues.size >= max) return max;
    }
    return vues.size;
  }

  // p est-il un vrai œil de `couleur` ? Au bord, une seule diagonale adverse le rend faux ; ailleurs, deux.
  oeil(p, couleur) {
    const l = this.largeur;
    for (const d of this.directions) {
      const v = this.cases[p + d];
      if (v !== couleur && v !== BORD) return false;
    }
    let adversaires = 0;
    let auBord = 0;
    for (const d of [-l - 1, -l + 1, l - 1, l + 1]) {
      const v = this.cases[p + d];
      if (v === BORD) auBord = 1;
      else if (v === adverse(couleur)) adversaires++;
    }
    return adversaires + auBord < 2;
  }

  /* ---------- géographie ---------- */

  // 1 pour la première ligne (le bord), 2 pour la deuxième…
  ligne(p) {
    const x = p % this.largeur;
    const y = (p / this.largeur) | 0;
    return Math.min(x, y, this.n + 1 - x, this.n + 1 - y);
  }

  // Y a-t-il une pierre à `rayon` lignes ou moins ?
  presPierre(p, rayon) {
    const x = p % this.largeur;
    const y = (p / this.largeur) | 0;
    for (let j = Math.max(1, y - rayon); j <= Math.min(this.n, y + rayon); j++) {
      for (let i = Math.max(1, x - rayon); i <= Math.min(this.n, x + rayon); i++) {
        if (this.cases[j * this.largeur + i]) return true;
      }
    }
    return false;
  }

  distance(p, q) {
    const l = this.largeur;
    return Math.abs((p % l) - (q % l)) + Math.abs(((p / l) | 0) - ((q / l) | 0));
  }

  /* ---------- jouer ---------- */

  legal(p, couleur, sansKo = false) {
    if (p === PASSE) return true;
    if (this.cases[p] !== VIDE || (p === this.ko && !sansKo)) return false;
    for (let k = 0; k < 4; k++) {
      const q = p + this.directions[k];
      const v = this.cases[q];
      if (v === VIDE) return true;
      if (v === BORD) continue;
      // Une alliée qui respire encore ailleurs, ou une adversaire que ce coup capture.
      if ((v === couleur) !== this.enAtari(q)) return true;
    }
    return false;
  }

  // Pose une pierre (le coup doit être légal) et renvoie le nombre de pierres capturées.
  joue(p, couleur) {
    this.ko = 0;
    this.dernier = p;
    if (p === PASSE) return 0;
    this.#retireVide(p);
    this.cases[p] = couleur;
    this.#nouvelleChaine(p);

    let capturees = 0;
    let derniereCapture = 0;
    for (let k = 0; k < 4; k++) {
      const q = p + this.directions[k];
      const v = this.cases[q];
      if (v === couleur) this.#relie(p, q);
      else if (v === adverse(couleur) && this.nbLib[this.tete[q]] === 0) {
        derniereCapture = q;
        capturees += this.#capture(q);
      }
    }
    this.prises[couleur] += capturees;
    const t = this.tete[p];
    if (capturees === 1 && this.nbPierres[t] === 1 && this.nbLib[t] === 1) this.ko = derniereCapture;
    return capturees;
  }

  #ajouteVide(p) {
    this.cases[p] = VIDE;
    this.placeVide[p] = this.nbVides;
    this.vides[this.nbVides++] = p;
  }

  #retireVide(p) {
    const remplacant = this.vides[--this.nbVides];
    const place = this.placeVide[p];
    this.vides[place] = remplacant;
    this.placeVide[remplacant] = place;
  }

  // p devient une chaîne d'une pierre, et n'est plus une liberté de ses voisines.
  #nouvelleChaine(p) {
    let nombre = 0;
    let somme = 0;
    let carres = 0;
    for (let k = 0; k < 4; k++) {
      const q = p + this.directions[k];
      const v = this.cases[q];
      if (v === VIDE) {
        nombre++;
        somme += q;
        carres += q * q;
      } else if (v !== BORD) {
        const t = this.tete[q];
        this.nbLib[t]--;
        this.sommeLib[t] -= p;
        this.carresLib[t] -= p * p;
      }
    }
    this.tete[p] = p;
    this.suivante[p] = p;
    this.nbPierres[p] = 1;
    this.nbLib[p] = nombre;
    this.sommeLib[p] = somme;
    this.carresLib[p] = carres;
  }

  // Réunit les chaînes de p et de q : la plus petite rejoint la plus grande.
  #relie(p, q) {
    let grande = this.tete[p];
    let petite = this.tete[q];
    if (grande === petite) return;
    if (this.nbPierres[grande] < this.nbPierres[petite]) [grande, petite] = [petite, grande];
    let r = petite;
    do {
      this.tete[r] = grande;
      r = this.suivante[r];
    } while (r !== petite);
    const suite = this.suivante[grande];
    this.suivante[grande] = this.suivante[petite];
    this.suivante[petite] = suite;
    this.nbPierres[grande] += this.nbPierres[petite];
    this.nbLib[grande] += this.nbLib[petite];
    this.sommeLib[grande] += this.sommeLib[petite];
    this.carresLib[grande] += this.carresLib[petite];
  }

  #capture(p) {
    const pierres = this.chaine(p);
    for (const q of pierres) this.#ajouteVide(q);
    for (const q of pierres) {
      for (let k = 0; k < 4; k++) {
        const r = q + this.directions[k];
        const v = this.cases[r];
        if (v !== NOIR && v !== BLANC) continue;
        const t = this.tete[r];
        this.nbLib[t]++;
        this.sommeLib[t] += q;
        this.carresLib[t] += q * q;
      }
    }
    return pierres.length;
  }
}
