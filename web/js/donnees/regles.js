/* La page des règles, écrite pour un enfant de 5 ans. Chaque fiche a un nom, un texte et un schéma :
   d : le plateau de départ (X noir, O blanc, . vide)
   coups : la suite animée, « X32 » pour Noir en colonne 3, rang 2, comptés depuis 0 en haut à gauche
   À la fin de la suite, au choix :
   libertes : un point dont on montre les libertés ; interdits : des coups refusés par la règle ; zones : les jardins
   Le schéma est joué par le moteur (schema.js) : tests/regles.test.js vérifie ce que le texte affirme. */
const V = (n) => Array(n).fill(".".repeat(n));

export const REGLES = [
  {
    nom: { fr: "Chacun son tour", en: "Take turns" },
    texte: {
      fr: "On joue à deux : l'un a les pierres noires, l'autre les blanches. Chacun son tour, on pose une pierre là où deux lignes se croisent. Noir commence. Une pierre posée ne bouge plus.",
      en: "Two people play: one has the black stones, the other the white ones. You take turns placing a stone where two lines cross. Black goes first. Once placed, a stone never moves.",
    },
    d: V(7),
    coups: "X42 O24 X44 O22 X33",
  },
  {
    nom: { fr: "Le plus grand jardin gagne", en: "The biggest garden wins" },
    texte: {
      fr: "Tes pierres sont une barrière. Derrière la barrière, c'est ton jardin. Ici, Noir a son jardin à gauche et Blanc à droite. À la fin, celui qui a le plus de place a gagné.",
      en: "Your stones are a fence. Behind the fence is your garden. Here, Black's garden is on the left and White's is on the right. At the end, whoever has the most room wins.",
    },
    d: ["...XO..", "...XO..", "..XXO..", "..XO...", "..XO...", "..XXO..", "...XO.."],
    zones: true,
  },
  {
    nom: { fr: "Les pierres respirent", en: "Stones breathe" },
    texte: {
      fr: "Une pierre respire par les points vides juste à côté d'elle : en haut, en bas, à gauche, à droite. Ici, elle a 4 petits trous pour respirer, en vert. On les appelle des libertés. En diagonale, ça ne compte pas.",
      en: "A stone breathes through the empty points right next to it: up, down, left and right. Here it has 4 little holes to breathe through, in green. They are called liberties. Diagonals do not count.",
    },
    d: [".....", ".....", "..X..", ".....", "....."],
    libertes: "22",
  },
  {
    nom: { fr: "Se donner la main", en: "Holding hands" },
    texte: {
      fr: "Deux pierres de la même couleur, côte à côte, se donnent la main. Elles deviennent une équipe et respirent ensemble. Avec 3 pierres en ligne, l'équipe a 8 trous pour respirer.",
      en: "Two stones of the same color, side by side, hold hands. They become a team and breathe together. With 3 stones in a row, the team has 8 holes to breathe through.",
    },
    d: [".....", ".....", ".XX..", ".....", "....."],
    coups: "X32",
    libertes: "22",
  },
  {
    nom: { fr: "Attraper", en: "Catching" },
    texte: {
      fr: "La pierre blanche n'a plus qu'un trou pour respirer. Noir le bouche : hop, elle est attrapée, et on l'enlève du plateau ! On peut attraper toute une équipe d'un coup.",
      en: "The white stone has only one hole left to breathe through. Black fills it: gotcha, the stone is caught and leaves the board! You can catch a whole team at once.",
    },
    d: [".....", "..X..", ".XO..", "..X..", "....."],
    coups: "X32",
  },
  {
    nom: { fr: "Pas là où on ne respire pas", en: "Not where you cannot breathe" },
    texte: {
      fr: "Noir n'a pas le droit de jouer sur la croix rouge : sa pierre n'aurait aucun trou pour respirer. Une exception : si ton coup attrape des pierres, il fait de la place, et il est permis.",
      en: "Black is not allowed to play on the red cross: the stone would have no hole to breathe through. One exception: if your move catches stones, it makes room, so it is allowed.",
    },
    d: [".....", "..O..", ".O.O.", "..O..", "....."],
    interdits: "X22",
  },
  {
    nom: { fr: "Pas deux fois la même image", en: "Never the same picture twice" },
    texte: {
      fr: "Noir attrape une pierre. Blanc voudrait la reprendre tout de suite, sur la croix rouge. Interdit : on recommencerait pour toujours ! Il doit d'abord jouer ailleurs. Ça s'appelle le ko.",
      en: "Black catches a stone. White would like to take back right away, on the red cross. Not allowed: it would go on forever! White must play somewhere else first. This is called ko.",
    },
    d: [".....", ".XO..", "XO.O.", ".XO..", "....."],
    coups: "X22",
    interdits: "O12",
  },
  {
    nom: { fr: "Deux yeux, et on est sauvé", en: "Two eyes, and you are safe" },
    texte: {
      fr: "L'équipe noire garde deux trous séparés à l'intérieur. On les appelle des yeux. Blanc ne peut jouer ni dans l'un ni dans l'autre : personne ne pourra jamais attraper cette équipe !",
      en: "The black team keeps two separate holes inside. They are called eyes. White cannot play in either of them: nobody can ever catch this team!",
    },
    d: [".X.XO", "XXXXO", "OOOOO", ".....", "....."],
    interdits: "O00 O20",
  },
  {
    nom: { fr: "La fin et les points", en: "The end and the score" },
    texte: {
      fr: "Quand tu n'as plus rien à gagner, tu dis «\u00a0je passe\u00a0». Si les deux passent, c'est fini. Compte 1 point par pierre et 1 point par trou dans ton jardin. Ici : 15 pour Noir, 10 pour Blanc. Blanc reçoit aussi 6 points et demi, parce que Noir a commencé.",
      en: "When you have nothing left to gain, you say “pass”. If both players pass, it is over. Count 1 point for each stone and 1 point for each hole in your garden. Here: 15 for Black, 10 for White. White also gets 6 and a half points, because Black went first.",
    },
    d: ["..XO.", "..XO.", ".XXO.", "..XO.", "..XO."],
    zones: true,
  },
];

export const STRATEGIES = [
  {
    nom: { fr: "D'abord les coins", en: "Corners first" },
    texte: {
      fr: "Les bords du plateau te servent de barrière gratuite. Pour le même petit jardin de 4 trous, il faut 4 pierres dans un coin, 6 au bord et 8 au milieu. Commence donc par les coins, puis les bords, puis le milieu.",
      en: "The edges of the board are a free fence. For the same little garden of 4 holes, you need 4 stones in a corner, 6 on the side and 8 in the middle. So start with the corners, then the sides, then the middle.",
    },
    d: [
      "..X.X..X.",
      "..X.X..X.",
      "XX...XX..",
      ".........",
      "....XX...",
      "...X..X..",
      "...X..X..",
      "....XX...",
      "........O",
    ],
    zones: true,
  },
  {
    nom: { fr: "Qui est en danger ?", en: "Who is in danger?" },
    texte: {
      fr: "Avant chaque coup, compte les trous pour respirer. Une équipe n'en a plus qu'un ? C'est un atari. Si c'est la tienne, sauve-la. Si c'est l'autre, attrape-la. Ici, la pierre noire s'allonge et passe de 1 à 3 trous.",
      en: "Before each move, count the holes to breathe through. Does a team have only one left? That is atari. If it is yours, save it. If it is your opponent's, catch it. Here, the black stone stretches out and goes from 1 hole to 3.",
    },
    d: [".......", ".......", "..O....", ".OX....", "..O....", ".......", "......."],
    coups: "X33",
    libertes: "23",
  },
  {
    nom: { fr: "Reste avec tes amis", en: "Stay with your friends" },
    texte: {
      fr: "Une grande équipe respire mieux que des pierres toutes seules. Noir joue au milieu et ses pierres se donnent la main. Si Blanc avait joué là, il les aurait séparées. À toi de séparer les siennes !",
      en: "A big team breathes better than lonely stones. Black plays in the middle and the stones hold hands. If White had played there, they would have been split up. Try to split up your opponent's stones!",
    },
    d: [".......", ".......", "..O....", ".X.X...", "..O....", ".......", "......."],
    coups: "X23",
    libertes: "23",
  },
  {
    nom: { fr: "Fais-toi deux yeux", en: "Make two eyes" },
    texte: {
      fr: "Ton équipe est enfermée, avec 3 trous en ligne ? Joue celui du milieu : ça fait deux yeux, et Blanc ne peut plus entrer. Si Blanc y joue avant toi, ton équipe est perdue.",
      en: "Is your team surrounded, with 3 holes in a row? Play the middle one: that makes two eyes, and White can no longer get in. If White plays there first, your team is lost.",
    },
    d: ["...XO", "XXXXO", "OOOOO", ".....", "....."],
    coups: "X10",
    interdits: "O00 O20",
  },
  {
    nom: { fr: "L'échelle", en: "The ladder" },
    texte: {
      fr: "Noir bouche un trou, Blanc s'échappe, Noir bouche encore… Blanc descend en zigzag, comme sur un escalier, et se fait attraper au bord. Attention : si une pierre blanche attend sur le chemin, l'échelle ne marche plus.",
      en: "Black fills a hole, White escapes, Black fills another one… White zigzags down, like on a staircase, and gets caught at the edge. Careful: if a white stone is waiting along the way, the ladder does not work.",
    },
    d: [
      ".........",
      ".........",
      "...X.....",
      "..XO.....",
      "..X......",
      ".........",
      ".........",
      ".........",
      ".........",
    ],
    coups: "X43 O34 X35 O44 X54 O45 X46 O55 X65 O56 X57 O66 X76 O67 X77 O68 X58 O78 X88",
  },
  {
    nom: { fr: "Le filet", en: "The net" },
    texte: {
      fr: "Au lieu de courir après la pierre blanche, Noir se place un peu plus loin, comme un filet de pêche. Blanc essaie de sortir d'un côté, puis de l'autre : trop tard, tout est fermé.",
      en: "Instead of running after the white stone, Black plays a little further away, like a fishing net. White tries to get out on one side, then on the other: too late, everything is closed.",
    },
    d: [
      ".........",
      "....X....",
      "...X.....",
      "..XO.....",
      "..X......",
      ".........",
      "......OO.",
      "......O..",
      ".........",
    ],
    coups: "X44 O43 X53 O42 X52 O34 X35",
  },
  {
    nom: { fr: "Donner un peu pour prendre beaucoup", en: "Give a little to take a lot" },
    texte: {
      fr: "Noir donne une pierre exprès. Blanc l'attrape, mais il n'a plus qu'un trou pour respirer. Noir rejoue au même endroit et attrape 5 pierres d'un coup ! Ça s'appelle le retour.",
      en: "Black gives away one stone on purpose. White catches it, but then has only one hole left to breathe through. Black plays in the same place again and catches 5 stones at once! This is called the snapback.",
    },
    d: [".......", ".......", ".......", "OO.OO..", "OXX....", "..OXO..", "OOOX..."],
    coups: "X05 O15 X05",
  },
  {
    nom: { fr: "Lâche une pierre perdue", en: "Let go of a lost stone" },
    texte: {
      fr: "La pierre noire au bord est déjà perdue. Noir s'entête et la fait courir : à la fin, il perd 4 pierres au lieu d'une seule. Mieux vaut la laisser et jouer un grand coup ailleurs.",
      en: "The black stone on the edge is already lost. Black insists and makes it run: in the end, 4 stones are lost instead of just one. It is better to let it go and play a big move somewhere else.",
    },
    d: [".......", ".......", "O......", "XO.....", ".......", ".......", "......."],
    coups: "X04 O14 X05 O15 X06 O16",
  },
  {
    nom: { fr: "Avance en sautant", en: "Move by jumping" },
    texte: {
      fr: "Pour sortir vite vers le milieu, saute par-dessus un point au lieu de coller tes pierres. Tu vas deux fois plus loin, et l'autre a du mal à te couper en deux.",
      en: "To get out toward the middle quickly, jump over one point instead of sticking your stones together. You go twice as far, and it is hard for your opponent to cut you in two.",
    },
    d: [".......", ".......", ".......", ".......", ".......", ".O.X...", "......."],
    coups: "X33 O13 X31",
  },
];
