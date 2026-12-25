/* Textes des leçons (hors contenu, voir donnees/lecons.js) et des problèmes. */
export const EXERCICES = {
  /* ---------- exercice vérifié par le solveur ---------- */
  indice: { fr: "Un indice", en: "Hint" },
  reessayer: { fr: "Réessayer", en: "Try again" },
  regardeIndice: {
    fr: "Regarde le point rouge. Avant de jouer, essaie d'imaginer la réponse blanche.",
    en: "Look at the red dot. Before you play, try to picture White's reply.",
  },
  blancCapture: {
    fr: "Blanc capture quand même. Regarde sa réponse.",
    en: "White captures anyway. Look at the reply.",
  },
  plusDeuxYeux: {
    fr: "Blanc joue ici et ton groupe n'a plus deux yeux.",
    en: "White plays here and your group no longer has two eyes.",
  },
  blancSechappe: {
    fr: "Pas encore : Blanc s'échappe comme ceci.",
    en: "Not yet: White escapes like this.",
  },
  tropLent: {
    fr: "Trop lent : la chaîne garde trop de libertés.",
    en: "Too slow: the chain keeps too many liberties.",
  },
  blancFaitDeuxYeux: { fr: "Blanc joue ici et fait deux yeux.", en: "White plays here and makes two eyes." },
  blancADeuxYeux: { fr: "Blanc a déjà deux yeux assurés.", en: "White is already sure of two eyes." },
  blancResiste: { fr: "Oui, continue. Blanc résiste.", en: "Yes, keep going. White is fighting back." },

  montrePourquoi: { fr: "Montre-moi pourquoi", en: "Show me why" },
  jeDeroule: { fr: "Regarde la suite, coup par coup.", en: "Watch what happens next, move by move." },
  suiteCapture: {
    fr: "Voilà : même si Noir résiste, Blanc capture les pierres marquées.",
    en: "There it is: even if Black fights back, White captures the marked stones.",
  },
  suiteYeux: {
    fr: "Blanc a ses deux yeux. Noir n'a pas le droit de jouer dedans : le groupe ne peut plus être pris.",
    en: "White has two eyes. Black is not allowed to play inside them: the group can no longer be captured.",
  },
  suiteEchappe: {
    fr: (n) => `La chaîne blanche respire encore : ${n} libertés, en vert. Ton coup ne suffit pas à la prendre.`,
    en: (n) => `The white chain can still breathe: ${n} liberties, in green. Your move is not enough to capture it.`,
  },

  /* ---------- première capture, à la fin de la leçon sur l'atari ---------- */
  blancReflechit: { fr: "À Blanc de jouer…", en: "White to play…" },
  blancEnAtari: {
    fr: "Cherche bien : une chaîne blanche n'a plus qu'une liberté !",
    en: "Look closely: a white chain has only one liberty left!",
  },
  tuEsEnAtari: {
    fr: "Attention, atari ! Ta chaîne marquée n'a plus qu'une liberté.",
    en: "Careful, atari! Your marked chain has only one liberty left.",
  },
  aToiDeCapturer: {
    fr: "À toi. Quelle chaîne blanche a le moins de libertés ?",
    en: "Your turn. Which white chain has the fewest liberties?",
  },
  blancAPris: {
    fr: (n) =>
      `Blanc a joué sur ta dernière liberté et pris ${n > 1 ? `${n} pierres, aux points rouges` : "une pierre, au point rouge"}. Avant chaque coup, cherche les chaînes en atari : les tiennes et les siennes.`,
    en: (n) =>
      `White played on your last liberty and took ${n > 1 ? `${n} stones, at the red dots` : "one stone, at the red dot"}. Before each move, look for chains in atari: yours and your opponent's.`,
  },

  /* ---------- leçons ---------- */
  positionLecon: {
    fr: ({ lecon, lecons, etape, etapes }) => `Leçon ${lecon} sur ${lecons}, étape ${etape} sur ${etapes}`,
    en: ({ lecon, lecons, etape, etapes }) => `Lesson ${lecon} of ${lecons}, step ${etape} of ${etapes}`,
  },
  continuer: { fr: "Continuer", en: "Continue" },
  leconSuivante: { fr: "Leçon suivante", en: "Next lesson" },
  jouerPartie: { fr: "Jouer une partie", en: "Play a game" },
  precedent: { fr: "Précédent", en: "Back" },
  malRepondu: {
    fr: "Pas tout à fait. Regarde encore le plateau et essaie une autre réponse.",
    en: "Not quite. Look at the board again and try another answer.",
  },
  cestUnePierre: {
    fr: "C'est une pierre. Cherche des croisements vides.",
    en: "That is a stone. Look for empty intersections.",
  },
  pasUneLiberte: {
    fr: "Pas celui-là. Une liberté touche la chaîne en ligne droite.",
    en: "Not that one. A liberty touches the chain in a straight line.",
  },
  pasCePoint: {
    fr: "Pas celui-là. Regarde bien ce qui l'entoure.",
    en: "Not that one. Look closely at what surrounds it.",
  },
  encore: { fr: (reste) => `Oui ! Encore ${reste}.`, en: (reste) => `Yes! ${reste} more to find.` },
  plutotUnCoin: {
    fr: "Plutôt près d'un coin : compte 3 ou 4 lignes depuis chacun des deux bords.",
    en: "Closer to a corner: count 3 or 4 lines from each of the two edges.",
  },
  mauvaisCoup: {
    fr: "Pas cette fois. Compte les libertés et réessaie.",
    en: "Not this time. Count the liberties and try again.",
  },
  parcours: { fr: "Ton parcours", en: "Your path" },
  leconsFinies: {
    fr: ({ finies, lecons }) => `${finies} leçon${finies > 1 ? "s terminées" : " terminée"} sur ${lecons}.`,
    en: ({ finies, lecons }) => `${finies} of ${lecons} lessons completed.`,
  },
  aucuneLecon: {
    fr: "Tu peux t'arrêter quand tu veux, ta progression est gardée.",
    en: "Stop whenever you like: your progress is saved.",
  },
  lexique: { fr: "Les mots du Go", en: "Go vocabulary" },

  /* ---------- problèmes ---------- */
  nomSerie_prend1: { fr: "Capturer : une chaîne en atari", en: "Capture: a chain in atari" },
  nomSerie_prend2: { fr: "Capturer : la poursuite", en: "Capture: the chase" },
  nomSerie_prend3: { fr: "Capturer : filets et sacrifices", en: "Capture: nets and sacrifices" },
  nomSerie_sauve: { fr: "Sauver ses pierres", en: "Save your stones" },
  nomSerie_vit: { fr: "Vivre : faire deux yeux", en: "Live: make two eyes" },
  nomSerie_tue: { fr: "Tuer : empêcher deux yeux", en: "Kill: prevent two eyes" },
  but_prend1: { fr: "Capture la chaîne marquée.", en: "Capture the marked chain." },
  but_prend2: {
    fr: "Capture la chaîne marquée, même si elle fuit.",
    en: "Capture the marked chain, even if it runs.",
  },
  but_prend3: {
    fr: "Capture la chaîne marquée. L'atari direct ne suffit pas toujours.",
    en: "Capture the marked chain. A direct atari is not always enough.",
  },
  but_sauve: { fr: "Sauve ta chaîne marquée.", en: "Save your marked chain." },
  but_vit: { fr: "Fais vivre ton groupe marqué.", en: "Make your marked group live." },
  but_tue: { fr: "Tue le groupe blanc marqué.", en: "Kill the marked white group." },

  bravo_capture: {
    fr: "Une chaîne en atari se prend tout de suite.",
    en: "A chain in atari can be taken right away.",
  },
  bravo_poursuite: {
    fr: "Tu as su de quel côté pousser l'adversaire : c'est toute la différence.",
    en: "You knew which way to push your opponent: that makes all the difference.",
  },
  bravo_filet: { fr: "Un filet : encercler sans donner atari.", en: "A net: surround without giving atari." },
  bravo_sacrifice: {
    fr: "Un sacrifice : donner une pierre pour en prendre plus.",
    en: "A sacrifice: give up a stone to take more.",
  },
  "bravo_contre-prise": {
    fr: "Tu t'es sauvé en capturant l'attaquant.",
    en: "You saved yourself by capturing the attacker.",
  },
  bravo_fuite: {
    fr: "Tu as gagné assez de libertés pour respirer.",
    en: "You gained enough liberties to breathe.",
  },
  bravo_vit: {
    fr: "C'était le point vital : ton groupe a ses deux yeux.",
    en: "That was the vital point: your group has its two eyes.",
  },
  bravo_tue: {
    fr: "C'était le point vital : Blanc ne peut plus faire deux yeux.",
    en: "That was the vital point: White can no longer make two eyes.",
  },
  premierCoup: { fr: "Bravo, du premier coup !", en: "Well done, first try!" },
  pasPremierCoup: {
    fr: "C'est bon ! Je te le reposerai pour vérifier.",
    en: "Got it! I will ask you again later, to check.",
  },
  problemeSuivant: { fr: "Problème suivant", en: "Next problem" },
  positionProbleme: {
    fr: ({ numero, total }) => `Problème ${numero} sur ${total}. Tu as les noirs.`,
    en: ({ numero, total }) => `Problem ${numero} of ${total}. You play Black.`,
  },
  enRevision: { fr: (reste) => `Révision, encore ${reste}.`, en: (reste) => `Review, ${reste} left.` },
  plateauTourne: { fr: "Déjà vu : j'ai tourné le plateau.", en: "Seen before: I turned the board." },
  nombreProblemes: { fr: (total) => `${total} problèmes`, en: (total) => `${total} problems` },
  bilanProblemes: {
    fr: (reussis) =>
      `${reussis} réussi${reussis > 1 ? "s" : ""} du premier coup. Ceux que tu rates reviennent le jour même, les autres
      après 1, 3, 7, 16 puis 35 jours. Dix minutes par jour valent mieux qu'une longue séance.`,
    en: (reussis) =>
      `${reussis} solved on the first try. The ones you miss come back the same day, the others after 1, 3, 7, 16, then
      35 days. Ten minutes a day beats one long session.`,
  },
  reviser: { fr: (reste) => `Réviser (${reste})`, en: (reste) => `Review (${reste})` },
  rienAReviser: { fr: "Rien à réviser", en: "Nothing to review" },
  numeroProbleme: {
    fr: ({ serie, numero }) => `${serie}, problème ${numero}`,
    en: ({ serie, numero }) => `${serie}, problem ${numero}`,
  },
};
