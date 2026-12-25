/* La révision espacée : quand reproposer un problème.
   Une note : { b: réussites d'affilée (0 à 5), j: jour où le problème est à revoir }. */
const DELAIS = [0, 1, 3, 7, 16, 35]; // jours avant de revoir, selon b
export const NOTE_ACQUISE = DELAIS.length - 1;

// Le jour en cours, à l'heure du joueur, en nombre de jours depuis 1970.
export function aujourdhui(date = new Date()) {
  return Math.floor((date - date.getTimezoneOffset() * 60_000) / 86_400_000);
}

export function nouvelleNote(ancienne, reussi, jour) {
  if (!reussi) return { b: 0, j: jour };
  // Refaire un problème avant sa date ne prouve pas qu'on l'a retenu : le délai ne bouge pas.
  if (ancienne && ancienne.j > jour) return ancienne;
  const b = Math.min(NOTE_ACQUISE, (ancienne?.b ?? 0) + 1);
  return { b, j: jour + DELAIS[b] };
}
