/* Chaque écran affiché reçoit un numéro. Un calcul ou une attente qui se termine après un changement d'écran
   le voit avec `estActuelle`, et s'arrête. */
let numero = 0;

export const nouvelleVue = () => ++numero;
export const vueActuelle = () => numero;
export const estActuelle = (vue) => vue === numero;

export const attends = (ms) => new Promise((fini) => setTimeout(fini, ms));
