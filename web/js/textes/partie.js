/* Textes de la partie contre l'IA : réglages, conseils, comptage, revue. */
const pierres = (n) => (n > 1 ? `${n} pierres` : "une pierre");
const stones = (n) => (n > 1 ? `${n} stones` : "one stone");

export const PARTIE = {
  /* ---------- réglages ---------- */
  nouvellePartie: { fr: "Nouvelle partie", en: "New game" },
  taille: { fr: "Plateau", en: "Board" },
  taille_9: { fr: "9 × 9, rapide", en: "9 × 9, quick" },
  taille_13: { fr: "13 × 13", en: "13 × 13" },
  taille_19: { fr: "19 × 19, officiel", en: "19 × 19, full size" },
  niveau: { fr: "Niveau de l'IA", en: "AI level" },
  niveau_0: { fr: "1. Tout débutant", en: "1. Complete beginner" },
  niveau_1: { fr: "2. Débutant", en: "2. Beginner" },
  niveau_2: { fr: "3. Initié", en: "3. Novice" },
  niveau_3: { fr: "4. Régulier", en: "4. Regular" },
  niveau_4: { fr: "5. Solide", en: "5. Solid" },
  niveau_5: { fr: "6. Costaud", en: "6. Tough" },
  tuJoues: { fr: "Tu joues", en: "You play" },
  noir: { fr: "Noir", en: "Black" },
  blanc: { fr: "Blanc", en: "White" },
  avance: { fr: "Pierres d'avance pour toi", en: "Your handicap stones" },
  aucune: { fr: "Aucune", en: "None" },
  mesConseils: { fr: "Mes conseils (9 × 9 et 13 × 13)", en: "My advice (9 × 9 and 13 × 13)" },
  conseilsOui: { fr: "Oui, corrige mes coups", en: "Yes, correct my moves" },
  conseilsNon: { fr: "Non", en: "No" },
  commencer: { fr: "Commencer", en: "Start" },
  progresser: { fr: "Pour vraiment progresser", en: "How to really improve" },
  // {ogs} est remplacé par le lien.
  progresserTexte: {
    fr: `Reste sur 9 × 9 jusqu'à battre régulièrement le niveau 3, passe à 13 × 13, puis à 19 × 19. Monte d'un niveau dès
      que tu gagnes trois parties de suite. Sur 19 × 19, cette IA reste faible en stratégie : affronte aussi des humains,
      par exemple sur {ogs}, gratuit.`,
    en: `Stay on 9 × 9 until you regularly beat level 3, then move to 13 × 13, and later to 19 × 19. Go up a level as soon
      as you win three games in a row. On 19 × 19 this AI is weak at strategy: play humans too, for example on {ogs},
      which is free.`,
  },

  /* ---------- pendant la partie ---------- */
  partieContreIA: { fr: "Partie contre l'IA", en: "Game against the AI" },
  reglagesPartie: {
    fr: ({ n, niveau, komi }) => `${n} × ${n}, niveau ${niveau}, komi ${komi}`,
    en: ({ n, niveau, komi }) => `${n} × ${n}, level ${niveau}, komi ${komi}`,
  },
  conseil: { fr: "Conseil", en: "Advice" },
  annuler: { fr: "Annuler", en: "Undo" },
  boutonPasser: { fr: "Passer", en: "Pass" },
  quiDomine: { fr: "Qui domine ?", en: "Who controls what?" },
  abandonner: { fr: "Abandonner", en: "Resign" },
  camp: {
    fr: ({ couleur, joueur }) => `${couleur} (${joueur ? "Toi" : "IA"})`,
    en: ({ couleur, joueur }) => `${couleur} (${joueur ? "You" : "AI"})`,
  },
  prises: { fr: "prises", en: "captured" },
  points: { fr: "points", en: "points" },
  pointsKomi: { fr: "points, komi compris", en: "points, komi included" },
  iaReflechit: { fr: "L'IA réfléchit…", en: "The AI is thinking…" },
  onReprend: { fr: "On reprend la partie. À toi de jouer.", en: "Back to the game. Your move." },
  premierConseil: {
    fr: "À toi ! Commence près d'un coin. Si tu bloques, demande-moi un conseil.",
    en: "Your move! Start near a corner. If you get stuck, ask me for advice.",
  },
  tonAtari: { fr: "Attention, cette chaîne est en atari.", en: "Careful, this chain is in atari." },
  jeRegarde: { fr: "Je regarde ton coup…", en: "Let me look at your move…" },
  superko: {
    fr: "Ce coup recréerait une position déjà vue. Joue d'abord ailleurs.",
    en: "This move would repeat an earlier position. Play somewhere else first.",
  },
  coupCouteux: {
    fr: ({ perte, coup, raison }) =>
      `Ce coup te coûte environ ${perte} de chances de gagner. J'aimais mieux ${coup} : ${raison} Tu peux annuler et l'essayer.`,
    en: ({ perte, coup, raison }) =>
      `This move lowers your winning chances by about ${perte}. I preferred ${coup}: ${raison} You can undo and try it.`,
  },
  iaPasse: {
    fr: "L'IA passe : elle pense que tout est réglé. Si tu es d'accord, passe aussi et on compte.",
    en: "The AI passes: it thinks everything is settled. If you agree, pass too and we will count.",
  },
  toutEstRegle: {
    fr: (iaPasse) =>
      iaPasse
        ? "L'IA passe, et je suis d'accord : à mon avis, chaque point a déjà son maître. Passe aussi, et on compte."
        : "À mon avis, la partie est finie : chaque point a déjà son maître, jouer encore ne rapporte plus rien. Tu peux passer. «\u00a0Qui domine\u00a0?\u00a0» montre le partage.",
    en: (iaPasse) =>
      iaPasse
        ? "The AI passes, and I agree: I think every point already has an owner. Pass too, and we will count."
        : "I think the game is over: every point already has an owner, and playing on gains nothing. You can pass. “Who controls what?” shows who owns what.",
  },
  encoreDispute: {
    fr: "L'IA passe, mais tout n'est pas joué : les endroits marqués peuvent encore changer de camp. Regarde-les avant de passer.",
    en: "The AI passes, but it is not over: the marked spots can still change sides. Look at them before you pass.",
  },
  passeTropTot: {
    fr: "L'IA passe, mais je trouve cela trop tôt : beaucoup de points ne sont encore à personne. Continue !",
    en: "The AI passes, but I think it is too early: many points still belong to no one. Keep playing!",
  },
  atari: {
    fr: (n) => `Atari ! ${n > 1 ? `${n} de tes pierres n'ont` : "Une de tes pierres n'a"} plus qu'une liberté.`,
    en: (n) => `Atari! ${n > 1 ? `${n} of your stones have` : "One of your stones has"} only one liberty left.`,
  },
  iaJoue: { fr: (coup) => `Coup de l'IA : ${coup}.`, en: (coup) => `AI move: ${coup}.` },
  bonCoup: { fr: "Bon coup. À toi.", en: "Good move. Your turn." },
  aToi: { fr: "À toi de jouer.", en: "Your move." },
  jeLis: { fr: "Laisse-moi lire un peu…", en: "Let me read ahead…" },
  jePasserais: {
    fr: "Je passerais : il ne reste rien d'utile à jouer.",
    en: "I would pass: there is nothing useful left to play.",
  },
  jeJouerais: {
    fr: ({ coup, raison, plusieurs, chances }) =>
      `Je jouerais A (${coup}) : ${raison}${plusieurs ? " Les autres lettres sont aussi de bons choix." : ""}
Tes chances de gagner : environ ${chances}.`,
    en: ({ coup, raison, plusieurs, chances }) =>
      `I would play A (${coup}): ${raison}${plusieurs ? " The other letters are good choices too." : ""}
Your winning chances: about ${chances}.`,
  },
  zones: {
    fr: "Les petits carrés montrent qui contrôlera probablement chaque point.",
    en: "The small squares show who will probably control each point.",
  },
  zonesVides: {
    fr: "Presque rien n'est encore décidé : le plateau est trop ouvert. Regarde à nouveau dans quelques coups.",
    en: "Almost nothing is decided yet: the board is still too open. Look again in a few moves.",
  },
  coupRepris: { fr: "Coup repris. Essaie autre chose.", en: "Move undone. Try something else." },
  vraimentAbandonner: {
    fr: "Tu veux vraiment abandonner cette partie ?",
    en: "Do you really want to resign this game?",
  },
  ouiAbandonner: { fr: "Oui, abandonner", en: "Yes, resign" },
  continuerPartie: { fr: "Continuer à jouer", en: "Keep playing" },

  /* ---------- pourquoi ce coup (après « Je jouerais A : ») ---------- */
  raisonPasser: { fr: "il ne reste rien d'utile à jouer.", en: "there is nothing useful left to play." },
  raisonCapture: { fr: (n) => `il capture ${pierres(n)}.`, en: (n) => `it captures ${stones(n)}.` },
  raisonSauve: { fr: (n) => `il sauve ${pierres(n)} en atari.`, en: (n) => `it saves ${stones(n)} in atari.` },
  raisonRelie: {
    fr: (n) => `il relie tes groupes : une chaîne de ${n} pierres est plus difficile à attaquer.`,
    en: (n) => `it connects your groups: a chain of ${n} stones is harder to attack.`,
  },
  raisonAtari: { fr: (n) => `il met ${pierres(n)} en atari.`, en: (n) => `it puts ${stones(n)} in atari.` },
  raisonSepare: { fr: "il sépare deux groupes adverses.", en: "it separates two of your opponent's groups." },
  raisonZoneLibreBord: {
    fr: "il prend une zone encore libre, à bonne hauteur du bord.",
    en: "it takes an open area, at a good height from the edge.",
  },
  raisonZoneLibre: { fr: "il occupe une grande zone encore libre.", en: "it takes a large open area." },
  raisonContact: {
    fr: "il renforce ta position au contact et réduit les libertés adverses.",
    en: "it strengthens your position in close combat and reduces your opponent's liberties.",
  },
  raisonGene: {
    fr: "il gêne le développement adverse au contact.",
    en: "it gets in the way of your opponent's development.",
  },
  raisonProlonge: {
    fr: "il prolonge ton groupe et lui donne des libertés.",
    en: "it extends your group and gives it liberties.",
  },
  raisonFrontiere: {
    fr: "il protège la frontière de ton territoire.",
    en: "it protects the border of your territory.",
  },
  raisonInfluence: { fr: "il agrandit ta zone d'influence.", en: "it expands your area of influence." },

  /* ---------- comptage ---------- */
  onCompte: { fr: "On compte…", en: "Counting…" },
  finDePartie: { fr: "Fin de partie", en: "End of the game" },
  marqueMorts: {
    fr: "J'ai pâli les pierres que je crois mortes. Touche une chaîne pour me corriger, puis valide.",
    en: "I faded the stones I believe are dead. Tap a chain to correct me, then confirm.",
  },
  aucunMort: {
    fr: "Je ne vois aucune pierre morte. Si tu en vois une, touche-la, puis valide.",
    en: "I see no dead stones. If you see one, tap it, then confirm.",
  },
  pourquoiMortes: { fr: "Pourquoi sont-elles mortes ?", en: "Why are they dead?" },
  groupeMort: {
    fr: ({ numero, total, lui, ou, raison }) => `Groupe ${numero} sur ${total}, ${lui} en ${ou}. ${raison}`,
    en: ({ numero, total, lui, ou, raison }) => `Group ${numero} of ${total}, ${lui} at ${ou}. ${raison}`,
  },
  mortAtari: {
    fr: "Il ne reste qu'une liberté, et aucun coup ne peut le sauver. On le retire sans avoir à le capturer.",
    en: "Only one liberty is left, and no move can save it. It is removed without having to be captured.",
  },
  mortPrise: {
    fr: ({ lui, autre }) =>
      `Même si ${lui} jouait en premier, ${autre} pourrait le capturer. On le retire donc tout de suite.`,
    en: ({ lui, autre }) => `Even if ${lui} played first, ${autre} could capture it. So it is removed right away.`,
  },
  mortYeux: {
    fr: ({ lui }) =>
      `Même en jouant en premier, ${lui} n'a pas la place de faire deux yeux ici. Sans deux yeux, le groupe finit capturé.`,
    en: ({ lui }) =>
      `Even playing first, ${lui} has no room to make two eyes here. Without two eyes, the group ends up captured.`,
  },
  mortEstimee: {
    fr: ({ lui }) =>
      `Là, je l'estime sans pouvoir le prouver. Un doute ? Reprends la partie, et vois si ${lui} peut faire deux yeux ou s'échapper.`,
    en: ({ lui }) =>
      `Here I am estimating, I cannot prove it. Not sure? Resume the game, and see if ${lui} can make two eyes or escape.`,
  },
  validerScore: { fr: "Valider le score", en: "Confirm the score" },
  reprendrePartie: { fr: "Reprendre la partie", en: "Resume the game" },
  abandon: { fr: "Tu as abandonné", en: "You resigned" },
  resultat: {
    fr: ({ gagne, points, pluriel }) => `${gagne ? "Tu gagnes" : "L'IA gagne"} de ${points} point${pluriel ? "s" : ""}`,
    en: ({ gagne, points }) => `${gagne ? "You win" : "The AI wins"} by ${points} points`,
  },

  /* ---------- revue ---------- */
  revueErreurs: {
    fr: "Revoir ses erreurs, c'est là qu'on progresse le plus. Voici les coups à revoir.",
    en: "Reviewing your mistakes is how you improve the most. Here are the moves to look at again.",
  },
  revueSansErreur: {
    fr: (monte) => `Je n'ai pas vu de grosse erreur.${monte ? " Belle partie ! Essaie le niveau suivant." : ""}`,
    en: (monte) => `I saw no big mistake.${monte ? " Nice game! Try the next level." : ""}`,
  },
  revueSansAvis: {
    fr: "Partie terminée. Pour avoir une revue, active mes conseils et joue en 9 × 9 ou en 13 × 13.",
    en: "Game over. To get a review, turn on my advice and play on 9 × 9 or 13 × 13.",
  },
  coupPrecedent: { fr: "Coup précédent", en: "Previous move" },
  coupSuivant: { fr: "Coup suivant", en: "Next move" },
  coupSur: {
    fr: ({ coup, total }) => `Coup ${coup} sur ${total}`,
    en: ({ coup, total }) => `Move ${coup} of ${total}`,
  },
  coupPerdu: {
    fr: ({ numero, coup, perte }) => `Coup ${numero}, ${coup} : environ ${perte} perdus`,
    en: ({ numero, coup, perte }) => `Move ${numero}, ${coup}: about ${perte} lost`,
  },
  chances: { fr: "Tes chances de gagner", en: "Your winning chances" },
  courbe: { fr: "Courbe de tes chances de gagner", en: "Chart of your winning chances" },
  exporter: { fr: "Exporter la partie (SGF)", en: "Export the game (SGF)" },
  exporterAide: { fr: "Partie au format SGF", en: "Game in SGF format" },
  sgfJoueur: { fr: "Moi", en: "Me" },
  sgfIA: { fr: "IA", en: "AI" },
  coupDe: {
    fr: ({ joueur, coup }) => `${joueur ? "Ton coup" : "Coup de l'IA"} : ${coup}.`,
    en: ({ joueur, coup }) => `${joueur ? "Your move" : "The AI's move"}: ${coup}.`,
  },
  premierChoix: {
    fr: (coup) => `Tu as joué ${coup}, mon premier choix.`,
    en: (coup) => `You played ${coup}, my first choice.`,
  },
  jeProposais: {
    fr: ({ joue, coup, raison }) => `Tu as joué ${joue}. Je proposais A (${coup}) : ${raison}`,
    en: ({ joue, coup, raison }) => `You played ${joue}. I suggested A (${coup}): ${raison}`,
  },

  /* ---------- rejouer ses erreurs ---------- */
  rejouerErreurs: { fr: "Rejouer mes erreurs", en: "Replay my mistakes" },
  mesErreurs: { fr: (n) => `Mes erreurs de partie (${n})`, en: (n) => `Mistakes from my games (${n})` },
  retourRevue: { fr: "Retour à la revue", en: "Back to the review" },
  retourProblemes: { fr: "Retour aux problèmes", en: "Back to the problems" },
  erreurSuivante: { fr: "Erreur suivante", en: "Next mistake" },
  erreurSur: {
    fr: ({ numero, total }) => `Erreur ${numero} sur ${total}`,
    en: ({ numero, total }) => `Mistake ${numero} of ${total}`,
  },
  trouveMieux: {
    fr: ({ joue, couleur }) => `Tu es ${couleur}. Tu avais joué ${joue}. Trouve un meilleur coup.`,
    en: ({ joue, couleur }) => `You are ${couleur}. You played ${joue}. Find a better move.`,
  },
  memeCoup: {
    fr: "C'est le coup que tu avais joué. Cherche ailleurs.",
    en: "That is the move you played. Look somewhere else.",
  },
  memeChoix: {
    fr: (raison) => `Bien vu, c'est aussi mon choix : ${raison}`,
    en: (raison) => `Well spotted, that is my choice too: ${raison}`,
  },
  marcheAussi: {
    fr: ({ joue, coup, raison }) => `Bien joué, ${joue} marche aussi. Je pensais à A (${coup}) : ${raison}`,
    en: ({ joue, coup, raison }) => `Well played, ${joue} works too. I had A in mind (${coup}): ${raison}`,
  },
  perdEncore: {
    fr: ({ perte, punition }) =>
      `Pas encore : ce coup te laisse environ ${perte} de chances de gagner en moins que le mien.${punition ? ` L'IA répondrait en ${punition}.` : ""}`,
    en: ({ perte, punition }) =>
      `Not yet: this move leaves you with winning chances about ${perte} lower than mine.${punition ? ` The AI would answer at ${punition}.` : ""}`,
  },
  voirReponse: { fr: "Voir la réponse", en: "Show the answer" },
  voiciReponse: {
    fr: ({ coup, raison }) => `Je proposais A (${coup}) : ${raison} Je te reposerai cette position pour vérifier.`,
    en: ({ coup, raison }) => `I suggested A (${coup}): ${raison} I will show you this position again later, to check.`,
  },
};
