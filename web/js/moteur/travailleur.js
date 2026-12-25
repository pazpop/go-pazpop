/* Web Worker : les longs calculs, hors du fil de l'interface. Appelé par ../calcul.js. */
import { cherche } from "./recherche.js";
import { coupIA } from "./ia.js";
import { groupesMorts } from "./morts.js";

const FONCTIONS = { cherche, coupIA, groupesMorts };

onmessage = ({ data: { id, fonction, question } }) => {
  postMessage({ id, reponse: FONCTIONS[fonction](question) });
};
