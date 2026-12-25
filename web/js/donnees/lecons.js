/* Les leçons. Chaque leçon a un nom et des étapes `e` :
   k : info | points (toucher tous les a) | joue (un des a) | solve (vérifié par le solveur) | quiz |
       capture (mini-partie : le premier qui capture gagne)
   d : le plateau. X noir, O blanc, x ou o la chaîne marquée, a la bonne réponse, * un repère, . vide
   t : ce que dit Ishi ; ok : ce qu'il dit après la bonne réponse. Chaque texte est écrit { fr, en }
   points : libertes, s'il s'agit de trouver des libertés
   joue  : libre (tout coup est bon), coin (3e ou 4e ligne près d'un coin)
   solve : mode (prend, sauve, vit, tue), prof (profondeur de lecture, 2 par défaut)
   quiz  : ch (les choix), b (le numéro du bon) */
const V = (n) => Array(n).fill(".".repeat(n));
export const LECONS = [
  {
    nom: { fr: "Le plateau", en: "The board" },
    e: [
      {
        k: "joue",
        libre: 1,
        d: V(9),
        t: {
          fr: "Salut, moi c'est Ishi. Au Go, on pose ses pierres sur les croisements des lignes, pas dans les cases. Pose une pierre noire où tu veux.",
          en: "Hi, I'm Ishi. In Go, stones are placed on the intersections of the lines, not inside the squares. Place a black stone anywhere you like.",
        },
        ok: {
          fr: "Voilà ! Une fois posée, une pierre ne bouge plus. Elle quitte le plateau seulement si elle est capturée.",
          en: "There you go! Once placed, a stone never moves. It only leaves the board if it is captured.",
        },
      },
      {
        k: "info",
        d: [
          "..X.O....",
          "..X.O....",
          "..XXO....",
          "...XO....",
          "...XO....",
          "..XXO....",
          "..X.O....",
          "..XXO....",
          "...XO....",
        ],
        t: {
          fr: "Noir commence, puis on alterne. Le but : entourer plus de terrain que l'autre. Ici, Noir tient la gauche et Blanc tient la droite.",
          en: "Black plays first, then players take turns. The goal: surround more territory than your opponent. Here, Black holds the left side and White holds the right.",
        },
      },
    ],
  },
  {
    nom: { fr: "Les libertés", en: "Liberties" },
    e: [
      {
        k: "points",
        libertes: 1,
        d: [".....", "..a..", ".aXa.", "..a..", "....."],
        t: {
          fr: "Les croisements vides qui touchent une pierre en ligne droite sont ses libertés. Elles sont son oxygène. Touche les 4 libertés de cette pierre.",
          en: "The empty intersections that touch a stone in a straight line are its liberties. They are its oxygen. Tap the 4 liberties of this stone.",
        },
        ok: { fr: "Oui, 4 libertés. Les diagonales ne comptent pas.", en: "Yes, 4 liberties. Diagonals do not count." },
      },
      {
        k: "points",
        libertes: 1,
        d: [".aXa.", "..a..", ".....", ".....", "....."],
        t: {
          fr: "Au bord, on respire moins. Touche toutes les libertés de cette pierre.",
          en: "There is less room to breathe at the edge. Tap all the liberties of this stone.",
        },
        ok: {
          fr: "Seulement 3 au bord. Dans un coin, il n'en reste que 2.",
          en: "Only 3 at the edge. In a corner, there are just 2.",
        },
      },
      {
        k: "points",
        libertes: 1,
        d: [".....", ".aa..", "aXXa.", ".aa..", "....."],
        t: {
          fr: "Deux pierres qui se touchent en ligne droite forment une chaîne et partagent leurs libertés. Trouve-les toutes.",
          en: "Two stones that touch in a straight line form a chain and share their liberties. Find them all.",
        },
        ok: {
          fr: "6 libertés pour la chaîne. Plus une chaîne est longue, mieux elle respire.",
          en: "6 liberties for the chain. The longer a chain is, the better it breathes.",
        },
      },
      {
        k: "points",
        libertes: 1,
        d: [".....", "..Oa.", ".aXXa", "..Oa.", "....."],
        t: {
          fr: "Les pierres adverses bouchent des libertés. Combien en reste-t-il à la chaîne noire ? Touche-les.",
          en: "Enemy stones block liberties. How many does the black chain have left? Tap them.",
        },
        ok: { fr: "Exact, il en reste 4.", en: "Exactly, 4 are left." },
      },
    ],
  },
  {
    nom: { fr: "Capturer", en: "Capturing" },
    e: [
      {
        k: "joue",
        d: [".....", "..X..", ".XOa.", "..X..", "....."],
        t: {
          fr: "Une pierre sans liberté est capturée et retirée du plateau. Cette pierre blanche n'a plus qu'une liberté. Prends-la !",
          en: "A stone with no liberties is captured and removed from the board. This white stone has only one liberty left. Take it!",
        },
        ok: { fr: "Capturée ! Le croisement redevient libre.", en: "Captured! The intersection is free again." },
      },
      {
        k: "joue",
        d: [".....", ".XX..", "XOOa.", ".XX..", "....."],
        t: {
          fr: "Une chaîne se capture d'un bloc. Prends les deux pierres.",
          en: "A chain is captured all at once. Take both stones.",
        },
        ok: {
          fr: "Les deux partent ensemble. Une chaîne vit ou meurt d'un seul bloc.",
          en: "Both leave together. A chain lives or dies as one.",
        },
      },
      {
        k: "joue",
        d: ["OOX..", "Xa...", ".....", ".....", "....."],
        t: {
          fr: "Dans le coin, il faut très peu de pierres pour capturer. À toi.",
          en: "In the corner, it takes very few stones to capture. Your turn.",
        },
        ok: {
          fr: "Parfait. Retiens ça : près du bord, les pierres sont fragiles.",
          en: "Perfect. Remember this: near the edge, stones are fragile.",
        },
      },
    ],
  },
  {
    nom: { fr: "L'atari", en: "Atari" },
    e: [
      {
        k: "joue",
        d: [".....", "..X..", ".XOa.", "..a..", "....."],
        t: {
          fr: "Une chaîne qui n'a plus qu'une liberté est en atari : elle peut être prise au prochain coup. Mets la pierre blanche en atari.",
          en: "A chain with only one liberty left is in atari: it can be taken on the next move. Put the white stone in atari.",
        },
        ok: {
          fr: "Atari ! Blanc doit réagir ou perdre sa pierre.",
          en: "Atari! White must respond or lose the stone.",
        },
      },
      {
        k: "solve",
        mode: "sauve",
        d: [".......", ".......", "..O....", ".Ox....", "..O....", ".......", "......."],
        t: {
          fr: "Maintenant c'est ta pierre marquée qui est en atari. Sauve-la.",
          en: "Now your marked stone is the one in atari. Save it.",
        },
        ok: {
          fr: "En s'étendant, la chaîne passe d'une à trois libertés.",
          en: "By extending, the chain goes from one liberty to three.",
        },
      },
      {
        k: "solve",
        mode: "sauve",
        d: [".......", ".......", ".......", ".......", "...O...", "....O..", ".XOxO.."],
        t: {
          fr: "Cette fois, fuir vers le haut ne marche pas : Blanc te rattrape. Trouve une autre façon de sauver la pierre marquée.",
          en: "This time, running upward does not work: White catches you. Find another way to save the marked stone.",
        },
        ok: {
          fr: "Capturer l'attaquant sauve aussi ta pierre. Avant de fuir, regarde toujours si tu peux prendre.",
          en: "Capturing the attacker also saves your stone. Before you run, always check whether you can capture.",
        },
      },
      {
        k: "capture",
        d: [
          ".........",
          ".........",
          ".........",
          "...XO....",
          "...OX....",
          ".........",
          ".........",
          ".........",
          ".........",
        ],
        t: {
          fr: "À toi de jouer contre moi, pour de vrai ! Une seule règle : le premier qui capture gagne. Tu as les noirs, commence.",
          en: "Now play against me, for real! There is just one rule: the first to capture wins. You are Black, and you go first.",
        },
        ok: {
          fr: "Première capture, tu as gagné ! Compter les libertés, les tiennes et celles de l'autre : tout le Go commence là.",
          en: "First capture, you win! Counting liberties, yours and your opponent's: that is where all of Go begins.",
        },
      },
    ],
  },
  {
    nom: { fr: "Relier et couper", en: "Connecting and cutting" },
    e: [
      {
        k: "joue",
        d: [".......", ".......", "..O....", ".XaX...", "..O....", ".......", "......."],
        t: {
          fr: "Blanc menace de jouer entre tes deux pierres et de les séparer. Relie-les.",
          en: "White threatens to play between your two stones and separate them. Connect them.",
        },
        ok: { fr: "Une seule chaîne solide au lieu de deux faibles.", en: "One solid chain instead of two weak ones." },
      },
      {
        k: "joue",
        d: [".......", "...X...", "..OaO..", "...X...", ".......", ".......", "......."],
        t: {
          fr: "À l'inverse, couper l'adversaire crée deux groupes faibles à défendre. Coupe les blancs.",
          en: "The reverse works too: cutting your opponent creates two weak groups to defend. Cut the white stones.",
        },
        ok: {
          fr: "Coupés ! Blanc doit maintenant s'occuper de deux groupes à la fois.",
          en: "Cut! White now has to take care of two groups at once.",
        },
      },
      {
        k: "joue",
        d: [".......", ".......", "..XO...", "..aX...", ".......", ".......", "......."],
        t: {
          fr: "Deux pierres en diagonale ont deux points de contact. Blanc vient d'en prendre un. Que fais-tu ?",
          en: "Two diagonal stones share two contact points. White has just taken one of them. What do you do?",
        },
        ok: {
          fr: "Une diagonale est presque toujours reliée : si l'adversaire prend un point, tu prends l'autre. Cette idée s'appelle miai.",
          en: "A diagonal is almost always connected: if your opponent takes one point, you take the other. This idea is called miai.",
        },
      },
    ],
  },
  {
    nom: { fr: "Coups interdits et ko", en: "Illegal moves and ko" },
    e: [
      {
        k: "quiz",
        d: [".....", "..O..", ".O*O.", "..O..", "....."],
        t: { fr: "Noir peut-il jouer au point marqué ?", en: "Can Black play on the marked point?" },
        ch: { fr: ["Oui", "Non"], en: ["Yes", "No"] },
        b: 1,
        ok: {
          fr: "Non : la pierre n'aurait aucune liberté et ne capturerait rien. Le suicide est interdit.",
          en: "No: the stone would have no liberties and would capture nothing. Suicide is illegal.",
        },
      },
      {
        k: "joue",
        d: ["aOX..", "OX...", "X....", ".....", "....."],
        t: {
          fr: "Une exception : si ton coup capture, il libère de la place et devient permis. Trouve-le.",
          en: "One exception: if your move captures, it makes room and becomes legal. Find it.",
        },
        ok: {
          fr: "Deux prises d'un coup ! Capturer passe avant tout.",
          en: "Two stones captured at once! Capturing comes first.",
        },
      },
      {
        k: "joue",
        d: [".....", ".XO..", "XOaO.", ".XO..", "....."],
        t: {
          fr: "Voici une forme spéciale, le ko. Capture la pierre blanche.",
          en: "This is a special shape, the ko. Capture the white stone.",
        },
        ok: {
          fr: "Blanc pourrait te reprendre aussitôt, puis toi, puis lui, sans fin.",
          en: "White could take you back at once, then you again, then White, forever.",
        },
      },
      {
        k: "quiz",
        d: [".....", ".XO..", "X*XO.", ".XO..", "....."],
        t: {
          fr: "Blanc a-t-il le droit de reprendre tout de suite au point marqué ?",
          en: "Is White allowed to take back right away on the marked point?",
        },
        ch: {
          fr: ["Oui, tout de suite", "Non, il doit d'abord jouer ailleurs"],
          en: ["Yes, right away", "No, White must play elsewhere first"],
        },
        b: 1,
        ok: {
          fr: "C'est la règle du ko : on ne peut pas recréer la position précédente. Blanc joue ailleurs une grosse menace, tu y réponds, et il peut alors reprendre.",
          en: "That is the ko rule: you cannot recreate the previous position. White plays a big threat elsewhere, you answer it, and then White may take back.",
        },
      },
    ],
  },
  {
    nom: { fr: "Les deux yeux", en: "Two eyes" },
    e: [
      {
        k: "points",
        d: ["aXaXO..", "XXXXO..", "OOOO...", ".......", ".......", ".......", "......."],
        t: {
          fr: "Un œil est un espace vide que tu entoures. Ce groupe est encerclé, mais imprenable. Touche ses deux yeux.",
          en: "An eye is an empty space that you surround. This group is encircled, yet it cannot be captured. Tap its two eyes.",
        },
        ok: {
          fr: "Blanc ne peut pas jouer dans les deux yeux à la fois, et jouer dans un seul est un suicide. Deux yeux : le groupe vit pour toujours.",
          en: "White cannot play in both eyes at once, and playing in only one is suicide. Two eyes: the group lives forever.",
        },
      },
      {
        k: "solve",
        mode: "vit",
        d: ["...xO..", "XXXXO..", "OOOOO..", ".......", ".......", ".......", "......."],
        t: {
          fr: "Ton groupe a trois points en ligne. Un seul coup crée deux yeux séparés. Lequel ?",
          en: "Your group has three points in a row. Only one move creates two separate eyes. Which one?",
        },
        ok: {
          fr: "Le milieu coupe l'espace en deux yeux. Ton groupe vit.",
          en: "The middle splits the space into two eyes. Your group lives.",
        },
      },
      {
        k: "solve",
        mode: "tue",
        d: ["...oX..", "OOOOX..", "XXXXX..", ".......", ".......", ".......", "......."],
        t: {
          fr: "Même forme, mais c'est toi qui attaques. Empêche Blanc de faire deux yeux.",
          en: "Same shape, but now you are the attacker. Stop White from making two eyes.",
        },
        ok: {
          fr: "Le point vital de l'un est le point vital de l'autre. Quand tu hésites, joue là où ton adversaire voudrait jouer.",
          en: "Your opponent's vital point is also your vital point. When in doubt, play where your opponent would like to play.",
        },
      },
      {
        k: "quiz",
        d: ["..XO...", "..XO...", "XXXO...", "OOOO...", ".......", ".......", "......."],
        t: {
          fr: "Un carré de quatre points. À Noir de jouer : peut-il vivre ?",
          en: "A square of four points. Black to play: can the group live?",
        },
        ch: { fr: ["Oui", "Non, il est déjà mort"], en: ["Yes", "No, it is already dead"] },
        b: 1,
        ok: {
          fr: "Le carré est une mauvaise forme : quoi que fasse Noir, Blanc l'empêche de faire deux yeux. Quatre points en ligne, eux, vivent toujours.",
          en: "The square is a bad shape: whatever Black does, White prevents two eyes. Four points in a row, however, always live.",
        },
      },
    ],
  },
  {
    nom: { fr: "Les faux yeux", en: "False eyes" },
    e: [
      {
        k: "points",
        d: [".XaXO..", "XXXOO..", "OOOO...", ".......", ".......", ".......", "......."],
        t: {
          fr: "L'un de ces deux yeux est faux. Touche celui que Blanc peut détruire.",
          en: "One of these two eyes is false. Tap the one White can destroy.",
        },
        ok: {
          fr: "La pierre noire de droite ne tient au groupe que par cet œil. Blanc y joue, la capture, et il ne reste qu'un œil : le groupe meurt.",
          en: "The black stone on the right is connected to the group only through this eye. White plays there and captures it, leaving a single eye: the group dies.",
        },
      },
      {
        k: "info",
        d: [".......", ".......", "..OX...", "..X*X..", "..OX...", ".......", "......."],
        t: {
          fr: "Pour vérifier un œil, regarde ses quatre diagonales. Au centre, si l'adversaire en tient deux, l'œil est faux. Au bord ou dans le coin, une seule suffit.",
          en: "To check an eye, look at its four diagonals. In the center, if your opponent holds two of them, the eye is false. On the edge or in the corner, one is enough.",
        },
      },
    ],
  },
  {
    nom: { fr: "L'échelle", en: "The ladder" },
    e: [
      {
        k: "solve",
        mode: "prend",
        d: [
          ".........",
          ".........",
          "...X.....",
          "..Xo.....",
          "..X......",
          ".........",
          ".........",
          ".........",
          ".........",
        ],
        t: {
          fr: "L'échelle : tu donnes atari sans arrêt, et Blanc fuit en zigzag jusqu'au bord. Capture la pierre marquée, coup après coup.",
          en: "The ladder: you keep giving atari, and White zigzags all the way to the edge. Capture the marked stone, move after move.",
        },
        ok: {
          fr: "Une échelle réussie ! Blanc a perdu toutes ses pierres en fuyant.",
          en: "A successful ladder! White lost every stone by running.",
        },
      },
      {
        k: "info",
        d: [
          ".........",
          ".........",
          "...X.....",
          "..XO*....",
          "..X***...",
          "....***..",
          ".....***.",
          "......O**",
          ".........",
        ],
        t: {
          fr: "Attention : une pierre blanche sur le chemin casse l'échelle. Avant de la lancer, suis toujours la diagonale des yeux jusqu'au bord.",
          en: "Careful: a white stone in the way breaks the ladder. Before you start one, always follow the diagonal with your eyes to the edge.",
        },
      },
    ],
  },
  {
    nom: { fr: "Le filet", en: "The net" },
    e: [
      {
        k: "solve",
        mode: "prend",
        prof: 3,
        d: [
          ".........",
          "....X....",
          "...X.....",
          "..Xo.....",
          "..X......",
          ".........",
          "......OO.",
          "......O..",
          ".........",
        ],
        t: {
          fr: "Ici, des pierres blanches en bas à droite cassent l'échelle. Capture la pierre marquée sans lui donner atari tout de suite.",
          en: "Here, white stones at the bottom right break the ladder. Capture the marked stone without giving atari right away.",
        },
        ok: {
          fr: "Le filet laisse des libertés à la pierre, mais aucune sortie. Souvent, encercler vaut mieux que poursuivre.",
          en: "The net leaves the stone some liberties, but no way out. Surrounding is often better than chasing.",
        },
      },
    ],
  },
  {
    nom: { fr: "Le retour", en: "The snapback" },
    e: [
      {
        k: "solve",
        mode: "prend",
        d: [".......", ".......", ".......", "OO.OO..", "OXX....", "..OXO..", "OOoX..."],
        t: {
          fr: "Parfois, il faut donner une pierre pour en prendre plusieurs. Capture la chaîne marquée.",
          en: "Sometimes you must give up one stone to take several. Capture the marked chain.",
        },
        ok: {
          fr: "Blanc prend une pierre et se retrouve en atari : tu reprends tout. Cette technique s'appelle uttegaeshi, le retour.",
          en: "White takes one stone and ends up in atari: you take everything back. This technique is called the snapback.",
        },
      },
    ],
  },
  {
    nom: { fr: "Compter les points", en: "Counting the score" },
    e: [
      {
        k: "quiz",
        d: ["..XO.", "..XO.", ".XXO.", "..XO.", "..XO."],
        t: {
          fr: "La partie finit quand les deux joueurs passent. On compte ses pierres sur le plateau plus les points vides qu'on entoure. Combien pour Noir ?",
          en: "The game ends when both players pass. You count your stones on the board plus the empty points you surround. How many for Black?",
        },
        ch: { fr: ["9 points", "15 points", "10 points"], en: ["9 points", "15 points", "10 points"] },
        b: 1,
        ok: {
          fr: "15 pour Noir, 10 pour Blanc. Blanc reçoit aussi un bonus, le komi (6,5 points dans ce jeu), parce que Noir commence.",
          en: "15 for Black, 10 for White. White also gets a bonus, the komi (6.5 points in this game), because Black plays first.",
        },
      },
      {
        k: "info",
        d: ["...XO..", ".o.XO..", "...XO..", "...XO..", "..XXO..", "..XO...", "..XO..."],
        t: {
          fr: "La pierre blanche marquée ne peut plus faire deux yeux : elle est morte. À la fin, on la retire sans avoir à la capturer. En jouer davantage chez toi ne te rapporterait rien.",
          en: "The marked white stone can no longer make two eyes: it is dead. At the end, it is removed without having to be captured. Playing more moves inside your own area would gain you nothing.",
        },
      },
    ],
  },
  {
    nom: { fr: "Bien commencer", en: "A good start" },
    e: [
      {
        k: "joue",
        coin: 1,
        d: V(19),
        t: {
          fr: "Sur un grand plateau, on commence par les coins : deux bords t'aident déjà à entourer. Joue ton premier coup dans un coin, sur la 3e ou la 4e ligne.",
          en: "On a large board, start with the corners: two edges already help you surround. Play your first move in a corner, on the 3rd or 4th line.",
        },
        ok: {
          fr: "Excellent départ. L'ordre habituel : les coins, puis les côtés, puis le centre.",
          en: "Excellent start. The usual order: corners, then sides, then the center.",
        },
      },
      {
        k: "quiz",
        d: [
          ".........",
          ".........",
          "..X...O..",
          ".........",
          ".........",
          ".........",
          "..O...X..",
          ".........",
          ".........",
        ],
        t: {
          fr: "Sur quelle ligne gagne-t-on surtout du territoire sûr ?",
          en: "Which line is best for securing territory?",
        },
        ch: {
          fr: ["La 1re ligne", "La 3e ligne", "La 5e ligne"],
          en: ["The 1st line", "The 3rd line", "The 5th line"],
        },
        b: 1,
        ok: {
          fr: "La 3e ligne donne du territoire, la 4e donne de l'influence vers le centre. La 1re est trop basse au début.",
          en: "The 3rd line gives territory, the 4th gives influence toward the center. The 1st is too low at the start.",
        },
      },
    ],
  },
  {
    nom: { fr: "Choisir le bon coup", en: "Choosing the right move" },
    e: [
      {
        k: "solve",
        mode: "sauve",
        d: [
          ".........",
          ".........",
          "..X...X..",
          ".........",
          ".........",
          "...OOO...",
          "...Oxx...",
          "....OO...",
          ".........",
        ],
        t: {
          fr: "Il y a de grands espaces libres, mais ta chaîne marquée est faible. L'urgent passe avant le grand : occupe-toi d'elle.",
          en: "There are big open areas, but your marked chain is weak. Urgent comes before big: take care of it.",
        },
        ok: {
          fr: "Bien. Avant chaque coup, demande-toi : un de mes groupes est-il en danger ? Un des siens l'est-il ?",
          en: "Good. Before each move, ask yourself: is one of my groups in danger? Is one of theirs?",
        },
      },
      {
        k: "info",
        d: [
          ".........",
          "..O......",
          ".....X...",
          "..X......",
          ".........",
          "....O....",
          "......X..",
          "..O......",
          ".........",
        ],
        t: {
          fr: "Tu as tout pour jouer. Tes premières parties seront confuses, c'est normal : perds-en vite beaucoup, un vieux conseil de joueur. Va dans « Partie », niveau 1, avec mes conseils activés.",
          en: "You have everything you need to play. Your first games will be confusing, and that is normal: lose many of them quickly, as an old Go saying goes. Go to “Play”, level 1, with my advice turned on.",
        },
      },
    ],
  },
];

/* Le lexique, dans l'ordre alphabétique de chaque langue. */
export const LEXIQUE = {
  fr: [
    ["Atari", "Une chaîne qui n'a plus qu'une liberté."],
    ["Dame", "Un point neutre, entre les deux camps."],
    ["Filet (geta)", "Encercler une pierre au lieu de la poursuivre."],
    ["Gote", "Un coup après lequel l'adversaire a l'initiative."],
    ["Hane", "Contourner une pierre adverse en diagonale."],
    ["Joseki", "Une suite de coups équilibrée, connue, dans un coin."],
    ["Ko", "Une prise qui pourrait se répéter sans fin, d'où la règle."],
    ["Komi", "Les points donnés à Blanc, qui joue en second."],
    ["Miai", "Deux points équivalents : si l'un est pris, tu prends l'autre."],
    ["Sente", "Un coup auquel l'adversaire doit répondre. Tu gardes l'initiative."],
    ["Seki", "Deux groupes sans deux yeux, qu'aucun camp ne peut attaquer."],
    ["Tesuji", "Un coup tactique habile."],
  ],
  en: [
    ["Atari", "A chain with only one liberty left."],
    ["Dame", "A neutral point between the two sides."],
    ["Gote", "A move after which your opponent has the initiative."],
    ["Hane", "Going around an enemy stone diagonally."],
    ["Joseki", "A well-known, balanced sequence of moves in a corner."],
    ["Ko", "A capture that could repeat forever, hence the rule."],
    ["Komi", "The points given to White, who plays second."],
    ["Miai", "Two equivalent points: if one is taken, you take the other."],
    ["Net (geta)", "Surrounding a stone instead of chasing it."],
    ["Seki", "Two groups without two eyes that neither side can attack."],
    ["Sente", "A move your opponent must answer. You keep the initiative."],
    ["Tesuji", "A clever tactical move."],
  ],
};
