/* Textes de la page d'accueil. */
export const ACCUEIL = {
  accueilTitre: { fr: "Apprends le Go en jouant", en: "Learn Go by playing" },
  accueilSous: {
    fr: "L'un des plus vieux jeux du monde. Quelques règles toutes simples, et pas deux parties pareilles.",
    en: "One of the oldest games in the world. A handful of simple rules, and no two games alike.",
  },
  accueilGratuit: { fr: "Gratuit, sans compte, sans publicité.", en: "Free, no account, no ads." },
  essaiUne: {
    fr: "Bonjour, moi c'est Ishi ! La pierre blanche n'a plus qu'un trou pour respirer. Touche le point vert et attrape-la !",
    en: "Hi, I'm Ishi! The white stone has only one hole left to breathe through. Tap the green spot and catch it!",
  },
  essaiGroupe: {
    fr: "Attrapée, déjà ! Et maintenant, toute une équipe. Où est son dernier trou ?",
    en: "Caught, already! Now for a whole team. Where is its last hole?",
  },
  essaiRate: {
    fr: "Pas ici. Bouche son dernier trou : le point vert.",
    en: "Not there. Fill its last hole: the green spot.",
  },
  essaiFini: {
    fr: "Huit pierres d'un coup ! Un trou entouré, c'est un œil, et cette équipe n'en avait qu'un. Avec deux yeux, personne ne peut l'attraper. Voilà le secret du jeu !",
    en: "Eight stones at once! A hole with stones all around is an eye, and this team had only one. With two eyes, nobody can catch it. That is the secret of the game!",
  },
  commencerLecons: { fr: "Commencer à apprendre", en: "Start learning" },
  reprendreLecon: { fr: (nom) => `Continuer : ${nom}`, en: (nom) => `Continue: ${nom}` },
  reglesConnues: { fr: "Je connais déjà les règles", en: "I already know the rules" },
  reprendrePartieEnCours: { fr: "Reprendre ma partie", en: "Resume my game" },
  jouerContreIA: { fr: "Jouer contre l'IA", en: "Play against the AI" },

  goEnImages: { fr: "Le Go en trois images", en: "Go in three pictures" },
  pourquoiLeGo: { fr: "Pourquoi on y revient depuis si longtemps", en: "Why people keep coming back" },
  // [le grand nombre, ce qu'il raconte]
  faits: {
    fr: [
      ["2 500 ans", "Né en Chine il y a au moins 2 500 ans, le Go se joue encore partout dans le monde."],
      [
        "10<sup>170</sup>",
        "Il y a plus de plateaux possibles que d'atomes dans l'univers observable. À toi d'explorer.",
      ],
      ["2016", "Une IA bat enfin un très grand champion, Lee Sedol. Aux échecs, c'était fait depuis 19 ans."],
    ],
    en: [
      ["2,500 years", "Born in China at least 2,500 years ago, Go is still played all over the world."],
      ["10<sup>170</sup>", "There are more possible boards than atoms in the observable universe. Go explore."],
      ["2016", "An AI finally beats a great champion, Lee Sedol. In chess, that had happened 19 years before."],
    ],
  },
  tonChemin: { fr: "Ton chemin, à ton rythme", en: "Your path, at your own pace" },
  cheminRegles: {
    fr: "Toutes simples, avec de petits plateaux qui s'animent.",
    en: "Nice and simple, with little boards that move.",
  },
  cheminLecons: {
    fr: (n) => `${n} leçons courtes. Tu poses des pierres dès la première.`,
    en: (n) => `${n} short lessons. You place stones from the very first one.`,
  },
  cheminProblemes: {
    fr: (n) => `${n} petits défis. Tu te trompes ? Ishi te montre pourquoi.`,
    en: (n) => `${n} little challenges. Got it wrong? Ishi shows you why.`,
  },
  cheminPartie: {
    fr: (n) => `De vraies parties contre l'IA, avec ${n} niveaux. Le premier est fait pour débuter.`,
    en: (n) => `Real games against the AI, with ${n} levels. The first one is made for beginners.`,
  },
};
