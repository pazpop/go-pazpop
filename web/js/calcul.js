/* Les calculs de l'IA, faits dans un Web Worker pour ne pas figer la page. */
import { dit } from "./panneau.js";

const travailleur = new Worker(new URL("./moteur/travailleur.js", import.meta.url), { type: "module" });
const enAttente = new Map();
let dernierId = 0;

travailleur.onmessage = ({ data: { id, reponse } }) => {
  enAttente.get(id)(reponse);
  enAttente.delete(id);
};
travailleur.onerror = () => dit("Mon calcul a échoué. Recharge la page : ta partie est gardée.", "oups");

// fonction : "cherche" ou "coupIA", voir moteur/recherche.js et moteur/ia.js.
export function calcule(fonction, question) {
  return new Promise((repond) => {
    const id = ++dernierId;
    enAttente.set(id, repond);
    travailleur.postMessage({ id, fonction, question });
  });
}
