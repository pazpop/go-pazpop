/* Les leçons. Chaque leçon a un nom et des étapes `e` :
   k : info | points (toucher tous les a) | joue (un des a) | solve (vérifié par le solveur) | quiz
   d : le plateau. X noir, O blanc, x ou o la chaîne marquée, a la bonne réponse, * un repère, . vide
   t : ce que dit Ishi ; ok : ce qu'il dit après la bonne réponse
   joue  : libre (tout coup est bon), coin (3e ou 4e ligne près d'un coin)
   solve : mode (prend, sauve, vit, tue), prof (profondeur de lecture, 2 par défaut)
   quiz  : ch (les choix), b (le numéro du bon) */
const V = (n) => Array(n).fill(".".repeat(n));
export const LECONS = [
  {
    nom: "Le plateau",
    e: [
      {
        k: "joue",
        libre: 1,
        d: V(9),
        t: "Salut, moi c'est Ishi. Au Go, on pose ses pierres sur les croisements des lignes, pas dans les cases. Pose une pierre noire où tu veux.",
        ok: "Voilà ! Une fois posée, une pierre ne bouge plus. Elle quitte le plateau seulement si elle est capturée.",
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
        t: "Noir commence, puis on alterne. Le but : entourer plus de terrain que l'autre. Ici, Noir tient la gauche et Blanc tient la droite.",
      },
    ],
  },
  {
    nom: "Les libertés",
    e: [
      {
        k: "points",
        d: [".....", "..a..", ".aXa.", "..a..", "....."],
        t: "Les croisements vides qui touchent une pierre en ligne droite sont ses libertés. Elles sont son oxygène. Touche les 4 libertés de cette pierre.",
        ok: "Oui, 4 libertés. Les diagonales ne comptent pas.",
      },
      {
        k: "points",
        d: [".aXa.", "..a..", ".....", ".....", "....."],
        t: "Au bord, on respire moins. Touche toutes les libertés de cette pierre.",
        ok: "Seulement 3 au bord. Dans un coin, il n'en reste que 2.",
      },
      {
        k: "points",
        d: [".....", ".aa..", "aXXa.", ".aa..", "....."],
        t: "Deux pierres qui se touchent en ligne droite forment une chaîne et partagent leurs libertés. Trouve-les toutes.",
        ok: "6 libertés pour la chaîne. Plus une chaîne est longue, mieux elle respire.",
      },
      {
        k: "points",
        d: [".....", "..Oa.", ".aXXa", "..Oa.", "....."],
        t: "Les pierres adverses bouchent des libertés. Combien en reste-t-il à la chaîne noire ? Touche-les.",
        ok: "Exact, il en reste 4.",
      },
    ],
  },
  {
    nom: "Capturer",
    e: [
      {
        k: "joue",
        d: [".....", "..X..", ".XOa.", "..X..", "....."],
        t: "Une pierre sans liberté est capturée et retirée du plateau. Cette pierre blanche n'a plus qu'une liberté. Prends-la !",
        ok: "Capturée ! Le croisement redevient libre.",
      },
      {
        k: "joue",
        d: [".....", ".XX..", "XOOa.", ".XX..", "....."],
        t: "Une chaîne se capture d'un bloc. Prends les deux pierres.",
        ok: "Les deux partent ensemble. Une chaîne vit ou meurt d'un seul bloc.",
      },
      {
        k: "joue",
        d: ["OOX..", "Xa...", ".....", ".....", "....."],
        t: "Dans le coin, il faut très peu de pierres pour capturer. À toi.",
        ok: "Parfait. Retiens ça : près du bord, les pierres sont fragiles.",
      },
    ],
  },
  {
    nom: "L'atari",
    e: [
      {
        k: "joue",
        d: [".....", "..X..", ".XOa.", "..a..", "....."],
        t: "Une chaîne qui n'a plus qu'une liberté est en atari : elle peut être prise au prochain coup. Mets la pierre blanche en atari.",
        ok: "Atari ! Blanc doit réagir ou perdre sa pierre.",
      },
      {
        k: "solve",
        mode: "sauve",
        d: [".......", ".......", "..O....", ".Ox....", "..O....", ".......", "......."],
        t: "Maintenant c'est ta pierre marquée qui est en atari. Sauve-la.",
        ok: "En s'étendant, la chaîne passe d'une à trois libertés.",
      },
      {
        k: "solve",
        mode: "sauve",
        d: [".......", ".......", ".......", ".......", "...O...", "....O..", ".XOxO.."],
        t: "Cette fois, fuir vers le haut ne marche pas : Blanc te rattrape. Trouve une autre façon de sauver la pierre marquée.",
        ok: "Capturer l'attaquant sauve aussi ta pierre. Avant de fuir, regarde toujours si tu peux prendre.",
      },
    ],
  },
  {
    nom: "Relier et couper",
    e: [
      {
        k: "joue",
        d: [".......", ".......", "..O....", ".XaX...", "..O....", ".......", "......."],
        t: "Blanc menace de jouer entre tes deux pierres et de les séparer. Relie-les.",
        ok: "Une seule chaîne solide au lieu de deux faibles.",
      },
      {
        k: "joue",
        d: [".......", "...X...", "..OaO..", "...X...", ".......", ".......", "......."],
        t: "À l'inverse, couper l'adversaire crée deux groupes faibles à défendre. Coupe les blancs.",
        ok: "Coupés ! Blanc doit maintenant s'occuper de deux groupes à la fois.",
      },
      {
        k: "joue",
        d: [".......", ".......", "..XO...", "..aX...", ".......", ".......", "......."],
        t: "Deux pierres en diagonale ont deux points de contact. Blanc vient d'en prendre un. Que fais-tu ?",
        ok: "Une diagonale est presque toujours reliée : si l'adversaire prend un point, tu prends l'autre. Cette idée s'appelle miai.",
      },
    ],
  },
  {
    nom: "Coups interdits et ko",
    e: [
      {
        k: "quiz",
        d: [".....", "..O..", ".O*O.", "..O..", "....."],
        t: "Noir peut-il jouer au point marqué ?",
        ch: ["Oui", "Non"],
        b: 1,
        ok: "Non : la pierre n'aurait aucune liberté et ne capturerait rien. Le suicide est interdit.",
      },
      {
        k: "joue",
        d: ["aOX..", "OX...", "X....", ".....", "....."],
        t: "Une exception : si ton coup capture, il libère de la place et devient permis. Trouve-le.",
        ok: "Deux prises d'un coup ! Capturer passe avant tout.",
      },
      {
        k: "joue",
        d: [".....", ".XO..", "XOaO.", ".XO..", "....."],
        t: "Voici une forme spéciale, le ko. Capture la pierre blanche.",
        ok: "Blanc pourrait te reprendre aussitôt, puis toi, puis lui, sans fin.",
      },
      {
        k: "quiz",
        d: [".....", ".XO..", "X*XO.", ".XO..", "....."],
        t: "Blanc a-t-il le droit de reprendre tout de suite au point marqué ?",
        ch: ["Oui, tout de suite", "Non, il doit d'abord jouer ailleurs"],
        b: 1,
        ok: "C'est la règle du ko : on ne peut pas recréer la position précédente. Blanc joue ailleurs une grosse menace, tu y réponds, et il peut alors reprendre.",
      },
    ],
  },
  {
    nom: "Les deux yeux",
    e: [
      {
        k: "points",
        d: ["aXaXO..", "XXXXO..", "OOOO...", ".......", ".......", ".......", "......."],
        t: "Un œil est un espace vide que tu entoures. Ce groupe est encerclé, mais imprenable. Touche ses deux yeux.",
        ok: "Blanc ne peut pas jouer dans les deux yeux à la fois, et jouer dans un seul est un suicide. Deux yeux : le groupe vit pour toujours.",
      },
      {
        k: "solve",
        mode: "vit",
        d: ["...xO..", "XXXXO..", "OOOOO..", ".......", ".......", ".......", "......."],
        t: "Ton groupe a trois points en ligne. Un seul coup crée deux yeux séparés. Lequel ?",
        ok: "Le milieu coupe l'espace en deux yeux. Ton groupe vit.",
      },
      {
        k: "solve",
        mode: "tue",
        d: ["...oX..", "OOOOX..", "XXXXX..", ".......", ".......", ".......", "......."],
        t: "Même forme, mais c'est toi qui attaques. Empêche Blanc de faire deux yeux.",
        ok: "Le point vital de l'un est le point vital de l'autre. Quand tu hésites, joue là où ton adversaire voudrait jouer.",
      },
      {
        k: "quiz",
        d: ["..XO...", "..XO...", "XXXO...", "OOOO...", ".......", ".......", "......."],
        t: "Un carré de quatre points. À Noir de jouer : peut-il vivre ?",
        ch: ["Oui", "Non, il est déjà mort"],
        b: 1,
        ok: "Le carré est une mauvaise forme : quoi que fasse Noir, Blanc l'empêche de faire deux yeux. Quatre points en ligne, eux, vivent toujours.",
      },
    ],
  },
  {
    nom: "Les faux yeux",
    e: [
      {
        k: "points",
        d: [".XaXO..", "XXXOO..", "OOOO...", ".......", ".......", ".......", "......."],
        t: "L'un de ces deux yeux est faux. Touche celui que Blanc peut détruire.",
        ok: "La pierre noire de droite ne tient au groupe que par cet œil. Blanc y joue, la capture, et il ne reste qu'un œil : le groupe meurt.",
      },
      {
        k: "info",
        d: [".......", ".......", "..OX...", "..X*X..", "..OX...", ".......", "......."],
        t: "Pour vérifier un œil, regarde ses quatre diagonales. Au centre, si l'adversaire en tient deux, l'œil est faux. Au bord ou dans le coin, une seule suffit.",
      },
    ],
  },
  {
    nom: "L'échelle",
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
        t: "L'échelle : tu donnes atari sans arrêt, et Blanc fuit en zigzag jusqu'au bord. Capture la pierre marquée, coup après coup.",
        ok: "Une échelle réussie ! Blanc a perdu toutes ses pierres en fuyant.",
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
        t: "Attention : une pierre blanche sur le chemin casse l'échelle. Avant de la lancer, suis toujours la diagonale des yeux jusqu'au bord.",
      },
    ],
  },
  {
    nom: "Le filet",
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
        t: "Ici, des pierres blanches en bas à droite cassent l'échelle. Capture la pierre marquée sans lui donner atari tout de suite.",
        ok: "Le filet laisse des libertés à la pierre, mais aucune sortie. Souvent, encercler vaut mieux que poursuivre.",
      },
    ],
  },
  {
    nom: "Le retour",
    e: [
      {
        k: "solve",
        mode: "prend",
        d: [".......", ".......", ".......", "OO.OO..", "OXX....", "..OXO..", "OOoX..."],
        t: "Parfois, il faut donner une pierre pour en prendre plusieurs. Capture la chaîne marquée.",
        ok: "Blanc prend une pierre et se retrouve en atari : tu reprends tout. Cette technique s'appelle uttegaeshi, le retour.",
      },
    ],
  },
  {
    nom: "Compter les points",
    e: [
      {
        k: "quiz",
        d: ["..XO.", "..XO.", ".XXO.", "..XO.", "..XO."],
        t: "La partie finit quand les deux joueurs passent. On compte ses pierres sur le plateau plus les points vides qu'on entoure. Combien pour Noir ?",
        ch: ["9 points", "15 points", "10 points"],
        b: 1,
        ok: "15 pour Noir, 10 pour Blanc. Blanc reçoit aussi un bonus, le komi (6,5 points dans ce jeu), parce que Noir commence.",
      },
      {
        k: "info",
        d: ["...XO..", ".o.XO..", "...XO..", "...XO..", "..XXO..", "..XO...", "..XO..."],
        t: "La pierre blanche marquée ne peut plus faire deux yeux : elle est morte. À la fin, on la retire sans avoir à la capturer. En jouer davantage chez toi ne te rapporterait rien.",
      },
    ],
  },
  {
    nom: "Bien commencer",
    e: [
      {
        k: "joue",
        coin: 1,
        d: V(19),
        t: "Sur un grand plateau, on commence par les coins : deux bords t'aident déjà à entourer. Joue ton premier coup dans un coin, sur la 3e ou la 4e ligne.",
        ok: "Excellent départ. L'ordre habituel : les coins, puis les côtés, puis le centre.",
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
        t: "Sur quelle ligne gagne-t-on surtout du territoire sûr ?",
        ch: ["La 1re ligne", "La 3e ligne", "La 7e ligne"],
        b: 1,
        ok: "La 3e ligne donne du territoire, la 4e donne de l'influence vers le centre. La 1re est trop basse au début.",
      },
    ],
  },
  {
    nom: "Choisir le bon coup",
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
        t: "Il y a de grands espaces libres, mais ta chaîne marquée est faible. L'urgent passe avant le grand : occupe-toi d'elle.",
        ok: "Bien. Avant chaque coup, demande-toi : un de mes groupes est-il en danger ? Un des siens l'est-il ?",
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
        t: "Tu as tout pour jouer. Tes premières parties seront confuses, c'est normal : perds-en vite beaucoup, un vieux conseil de joueur. Va dans « Partie », niveau 1, avec mes conseils activés.",
      },
    ],
  },
];

export const LEXIQUE = [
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
];
