/* Textes de l'en-tête et du plateau. */
export const COMMUN = {
  titrePage: { fr: "Deux yeux, apprendre le Go", en: "Two Eyes, Learn the Game of Go" },
  nomDuJeu: { fr: "Deux yeux", en: "Two Eyes" },
  accueil: { fr: "Deux yeux, accueil", en: "Two Eyes, home" },
  sections: { fr: "Sections", en: "Sections" },
  menuLecons: { fr: "Leçons", en: "Lessons" },
  menuProblemes: { fr: "Problèmes", en: "Problems" },
  menuPartie: { fr: "Partie", en: "Play" },
  menuRegles: { fr: "Règles", en: "Rules" },
  son: { fr: "Son", en: "Sound" },
  // Le bouton propose l'autre langue, écrite dans cette langue.
  autreLangue: { fr: "English", en: "Français" },

  reglesTitre: { fr: "Les règles du Go, toutes simples", en: "The rules of Go, made simple" },
  reglesIntro: {
    fr: "Deux joueurs, des pierres, et chacun veut le plus grand jardin. Voici tout ce qu'il faut savoir.",
    en: "Two players, some stones, and everyone wants the biggest garden. Here is all you need to know.",
  },
  strategies: { fr: "Les astuces à retenir", en: "Tricks to remember" },
  strategiesIntro: {
    fr: "Les règles disent ce qu'on a le droit de faire. Ces astuces aident à gagner. Les numéros montrent l'ordre des coups.",
    en: "The rules tell you what you are allowed to do. These tricks help you win. The numbers show the order of the moves.",
  },
  rejouerSchema: { fr: "Revoir", en: "Replay" },
  schemaDe: { fr: (nom) => `Schéma : ${nom}`, en: (nom) => `Diagram: ${nom}` },
  versLecons: { fr: "À toi d'essayer : ouvre les leçons.", en: "Your turn to try: open the lessons." },

  plateau: { fr: "Plateau", en: "Board" },
  plateauAide: {
    fr: "Plateau de Go. Flèches pour se déplacer, Entrée pour jouer.",
    en: "Go board. Arrow keys to move, Enter to play.",
  },
  passer: { fr: "passer", en: "pass" },
  pointVide: { fr: "vide", en: "empty" },
  pointNoir: { fr: "noir", en: "black" },
  pointBlanc: { fr: "blanc", en: "white" },
  dejaUnePierre: { fr: "Il y a déjà une pierre ici.", en: "There is already a stone here." },
  refusKo: {
    fr: "C'est un ko : joue ailleurs avant de reprendre.",
    en: "This is a ko: play somewhere else before taking back.",
  },
  refusSuicide: {
    fr: "Coup interdit : ta pierre n'aurait aucune liberté.",
    en: "Illegal move: your stone would have no liberties.",
  },
  calculEchoue: {
    fr: "Mon calcul a échoué. Recharge la page : ta partie est gardée.",
    en: "My calculation failed. Reload the page: your game is saved.",
  },
};
