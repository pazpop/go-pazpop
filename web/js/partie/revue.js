/* La revue d'une partie finie : la courbe des chances de gagner et les coups à revoir. */
import { $, actions, dit, entete } from "../panneau.js";
import { ecran, montrePartie } from "./affichage.js";
import { explique } from "../moteur/explique.js";
import { nomPoint } from "../coordonnees.js";
import { nouvellePartie } from "./tour.js";
import { nouvelleVue } from "../vue.js";
import { sgf } from "./modele.js";

const PERTE_A_REVOIR = 0.08; // chances de gagner perdues
const ROUGE = "#a3221c";
const VERT = "#1d6b45";

// Cadre de la courbe, dans les unités de son viewBox (300 × 120).
const COURBE = { x: 10, y: 10, largeur: 280, hauteur: 100 };

let coupVu = null; // numéro du coup affiché, null pour la position finale

export function revoit() {
  nouvelleVue();
  const { partie } = ecran;
  coupVu = null;
  const juges = Object.keys(partie.ana).map(Number);
  const erreurs = juges
    .filter((k) => partie.ana[k].d > PERTE_A_REVOIR && partie.ana[k].m !== partie.coups[k])
    .sort((a, b) => partie.ana[b].d - partie.ana[a].d)
    .slice(0, 3);
  if (erreurs.length) dit("Revoir ses erreurs, c'est là qu'on progresse le plus. Voici les coups à revoir.");
  else if (juges.length) dit("Belle partie, je n'ai pas vu de grosse erreur. Essaie le niveau suivant !", "content");
  else dit("Partie terminée. Active mes conseils pour avoir une revue la prochaine fois.", "content");

  remplisInfos();
  const { n, niv, coul, hand, coups } = partie;
  const deplace = (pas) => va((coupVu ?? coups.length) + pas);
  actions([
    ["Nouvelle partie", () => nouvellePartie({ n, niv, coul, hand }), { fort: true }],
    ["Coup précédent", () => deplace(-1)],
    ["Coup suivant", () => deplace(1)],
  ]);
  affiche();

  function va(k) {
    coupVu = Math.max(0, Math.min(coups.length, k));
    affiche(commente());
  }

  function affiche(marques) {
    const finale = coupVu === null;
    entete(partie.resultat, finale ? "" : `Coup ${coupVu} sur ${coups.length}`);
    montrePartie(
      { marques: marques ?? {}, morts: finale ? partie.morts : null },
      partie.positions[coupVu ?? coups.length],
    );
    if ($("courbe")) $("courbe").innerHTML = courbe(juges, erreurs);
  }

  function remplisInfos() {
    const boutons = erreurs.map((k) => {
      const perte = Math.round(partie.ana[k].d * 100);
      return `<button class="b" data-coup="${k}">Coup ${k + 1}, ${nomPoint(coups[k], n)} : environ ${perte} % perdus</button>`;
    });
    const graphique = `<div><b>Tes chances de gagner</b><svg id="courbe" class="courbe" viewBox="0 0 300 120"
      preserveAspectRatio="none" role="img" aria-label="Courbe de tes chances de gagner"></svg></div>`;
    $("infos").innerHTML = `${juges.length > 1 ? graphique : ""}<div class="erreurs">${boutons.join("")}</div>
      <details><summary>Exporter la partie (SGF)</summary>
      <textarea id="sgf" rows="4" readonly aria-label="Partie au format SGF"></textarea></details>`;
    $("sgf").value = sgf(partie);
    $("sgf").onfocus = () => $("sgf").select();
    for (const bouton of $("infos").querySelectorAll("[data-coup]")) {
      bouton.onclick = () => {
        va(Number(bouton.dataset.coup));
        $("goban").scrollIntoView({ block: "center" });
      };
    }
    if ($("courbe")) {
      $("courbe").onclick = (e) => {
        const cadre = $("courbe").getBoundingClientRect();
        const x = ((e.clientX - cadre.left) / cadre.width) * 300;
        va(Math.round(((x - COURBE.x) / COURBE.largeur) * coups.length));
      };
    }
  }
}

// Dit ce que vaut le coup affiché, et renvoie les marques à poser sur le plateau.
function commente() {
  const { partie } = ecran;
  const avis = partie.ana[coupVu];
  if (!avis) return {};
  const { n, coups, positions, coul } = partie;
  const joue = coups[coupVu];
  const marques = {};
  if (joue >= 0) marques[joue] = { l: "?", c: ROUGE };
  if (avis.m >= 0) marques[avis.m] = { l: "A", c: VERT };
  if (avis.m === joue) dit(`Tu as joué ${nomPoint(joue, n)}, mon premier choix.`, "content");
  else {
    const { pierres, ko } = positions[coupVu];
    const raison = explique(n, pierres, ko, avis.m, coul);
    dit(`Tu as joué ${nomPoint(joue, n)}. Je proposais A (${nomPoint(avis.m, n)}) : ${raison}`, "pense");
  }
  return marques;
}

function courbe(juges, erreurs) {
  const { ana, coups } = ecran.partie;
  const x = (k) => (COURBE.x + (k / Math.max(1, coups.length)) * COURBE.largeur).toFixed(1);
  const y = (k) => (COURBE.y + (1 - ana[k].g) * COURBE.hauteur).toFixed(1);
  const points = juges.map((k) => `${x(k)},${y(k)}`).join(" ");
  const ronds = erreurs.map((k) => `<circle cx="${x(k)}" cy="${y(k)}" r="5" fill="var(--non)"/>`).join("");
  const repere = coupVu === null ? "" : `<path d="M${x(coupVu)} 6V114" stroke="var(--non)" stroke-width="2"/>`;
  return `<path d="M10 60H290" stroke="var(--doux)" stroke-dasharray="3 4"/>
    <polyline points="${points}" fill="none" stroke="var(--encre)" stroke-width="2.5" stroke-linejoin="round"/>${ronds}${repere}`;
}
