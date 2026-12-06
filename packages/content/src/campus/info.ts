import type { CampusVisual } from '@epicademie/shared';
import type { Rng } from '../rng.ts';
import { choose, draw, gen, journal, must, nth, num, order, sort, table, yesNo } from './cards.ts';
import type { Campaign, CardDef, Term } from './model.ts';

/**
 * Quartier Informatique (cyan) : robots livreurs, arrosage automatique, navette. Notions : mathématiques cycle 4
 * « Algorithmique et programmation » (séquences, boucles, tests, variables, événements) et technologie cycle 4
 * (capteurs, actionneurs, systèmes automatisés). Sources à vérifier.
 */

const T = {
  sequence: { word: 'séquence', definition: 'des instructions exécutées l’une après l’autre, dans l’ordre.' },
  boucle: {
    word: 'boucle',
    definition: 'un bloc « répéter n fois » qui évite d’écrire n fois les mêmes instructions.',
  },
  bug: { word: 'bug', definition: 'une erreur dans un programme.' },
  capteur: { word: 'capteur', definition: 'il mesure quelque chose (humidité, lumière, obstacle).' },
  traitement: { word: 'traitement', definition: 'la partie qui décide à partir de la mesure (le programme).' },
  actionneur: { word: 'actionneur', definition: 'il agit : pompe, moteur, lampe…' },
  condition: { word: 'condition', definition: 'un test « si … alors … » qui décide de l’action.' },
  evenement: { word: 'événement', definition: 'quelque chose qui arrive et qui déclenche le programme.' },
  seuil: { word: 'seuil', definition: 'la valeur limite à partir de laquelle le programme agit.' },
} as const satisfies Record<string, Term>;

// ——— Robots : simulation d'une grille ————————————————————————————————————

export type Block = { readonly k: 'av'; readonly n: number } | { readonly k: 'd' } | { readonly k: 'g' };
interface Pos {
  readonly x: number;
  readonly y: number;
}
const DIRS: readonly Pos[] = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
];

export const blockLabel = (b: Block): string =>
  b.k === 'av' ? `Avancer de ${b.n} case${b.n > 1 ? 's' : ''}` : b.k === 'd' ? 'Tourner à droite' : 'Tourner à gauche';

/** Position d'arrivée du robot (il regarde vers la droite au départ) ; peut sortir de la grille. */
export function runRobot(start: Pos, blocks: readonly Block[]): Pos {
  let { x, y } = start;
  let dir = 0;
  for (const b of blocks) {
    if (b.k === 'av') {
      x += (DIRS[dir]?.x ?? 0) * b.n;
      y += (DIRS[dir]?.y ?? 0) * b.n;
    } else dir = (dir + (b.k === 'd' ? 1 : 3)) % 4;
  }
  return { x, y };
}
const inside = (p: Pos, size: number) => p.x >= 0 && p.y >= 0 && p.x < size && p.y < size;
const where = (p: Pos, size: number) =>
  inside(p, size) ? `colonne ${p.x + 1}, ligne ${p.y + 1}` : 'hors de la grille';
const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y;
/** Ce qui arrive au robot à cette position (texte de conséquence). */
const fate = (p: Pos, size: number) =>
  inside(p, size) ? `il s’arrête en ${where(p, size)}` : 'il tombe dans la mare, hors de la grille';

const grid = (size: number, start: Pos, goal: Pos, hazards: readonly Pos[] = []): CampusVisual => ({
  kind: 'grille',
  caption: `Grille ${size} × ${size} : le robot (départ) doit rejoindre la case d’arrivée`,
  size,
  start,
  goal,
  hazards: hazards.filter((h) => inside(h, size)),
});

function robots1(rng: Rng): Campaign {
  const size = 4;
  const turn: Block = rng.next() < 0.5 ? { k: 'd' } : { k: 'g' };
  const { a, b } = draw(
    () => ({ a: rng.int(1, 3), b: rng.int(1, 3) }),
    (p) => p.a !== p.b,
  );
  const start: Pos = { x: 0, y: turn.k === 'd' ? 0 : size - 1 };
  const prog: Block[] = [{ k: 'av', n: a }, turn, { k: 'av', n: b }];
  const goal = runRobot(start, prog);
  const v = grid(size, start, goal);
  const labels = prog.map(blockLabel);
  const swapped = runRobot(start, [turn, { k: 'av', n: a }, { k: 'av', n: b }]);
  const mirror: Block = turn.k === 'd' ? { k: 'g' } : { k: 'd' };
  const missing = [{ k: 'av', n: a } as Block, { k: 'av', n: b } as Block];
  const cards: CardDef[] = [
    order(
      rng,
      {
        id: 'ordre',
        visual: v,
        intro:
          'Le robot livreur doit rejoindre la case d’arrivée. Un programme est une séquence : les blocs s’exécutent dans l’ordre.',
        prompt: 'Remets les blocs dans l’ordre pour que le robot arrive à destination.',
        terms: [T.sequence],
      },
      labels,
      `Dans un autre ordre, le robot n’arrive pas au bon endroit : en lisant le dernier bloc en premier, ${fate(runRobot(start, [nth(prog, 2), nth(prog, 0), nth(prog, 1)]), size)}.`,
    ),
    choose(
      rng,
      {
        id: 'arrivee',
        visual: v,
        prompt: `Programme : ${labels.join(', puis ')}. Où arrive le robot ?`,
        kind: 'calcul',
      },
      { label: where(goal, size) },
      [
        {
          label: where(runRobot(start, [nth(prog, 0), mirror, nth(prog, 2)]), size),
          why: `Avec « ${blockLabel(mirror)} », ${fate(runRobot(start, [nth(prog, 0), mirror, nth(prog, 2)]), size)}.`,
        },
        {
          label: where(runRobot(start, [nth(prog, 0), nth(prog, 2)]), size),
          why: `Sans tourner, ${fate(runRobot(start, [nth(prog, 0), nth(prog, 2)]), size)} : le robot a continué tout droit.`,
        },
      ],
      'calcul',
    ),
    choose(
      rng,
      {
        id: 'manque',
        visual: v,
        prompt: `Le programme contient « ${blockLabel(nth(missing, 0))} » puis « ${blockLabel(nth(missing, 1))} ». Quel bloc faut-il glisser entre les deux ?`,
      },
      { label: blockLabel(turn) },
      [
        {
          label: blockLabel(mirror),
          why: `Avec « ${blockLabel(mirror)} », ${fate(runRobot(start, [nth(prog, 0), mirror, nth(prog, 2)]), size)}.`,
        },
        {
          label: 'Avancer de 1 case',
          why: `Avec une case de plus tout droit, ${fate(runRobot(start, [nth(prog, 0), { k: 'av', n: 1 }, nth(prog, 2)]), size)}.`,
        },
      ],
    ),
    yesNo(
      {
        id: 'vf',
        visual: v,
        prompt: 'Les blocs peuvent être mis dans n’importe quel ordre : le robot arrivera au même endroit.',
      },
      'faux',
      `On lit « ${blockLabel(turn)} » en premier : ${fate(swapped, size)}. L’ordre des blocs change le résultat.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé de l’ordre des blocs : ${labels.join(', ')}.`,
      'Je me suis appuyé sur la séquence : le robot lit les blocs dans l’ordre.',
    ),
  };
}

function robots2(rng: Rng): Campaign {
  const size = 8;
  const n = rng.int(2, 3);
  const loopBody: Block[] = [{ k: 'av', n: 1 }, { k: 'd' }];
  const start: Pos = { x: 1, y: 1 };
  const repeat = (times: number, body: readonly Block[]) => Array.from({ length: times }, () => body).flat();
  const arrival = runRobot(start, repeat(n, loopBody));
  const k = rng.int(4, 6);
  const straight = (times: number, len: number) => runRobot({ x: 0, y: 2 }, repeat(times, [{ k: 'av', n: len }]));
  const r = rng.int(2, 3);
  const m = rng.int(2, 3);
  const v1 = grid(size, start, arrival);
  const cards: CardDef[] = [
    choose(
      rng,
      {
        id: 'predire',
        visual: v1,
        intro: 'Une boucle répète des blocs. Le robot part de la case marquée en regardant vers la droite.',
        prompt: `Programme : répéter ${n} fois [ Avancer de 1 case ; Tourner à droite ]. Où arrive le robot ?`,
        terms: [T.boucle],
      },
      { label: where(arrival, size) },
      [
        {
          label: where(runRobot(start, repeat(n + 1, loopBody)), size),
          why: `Tu as compté un tour de trop (${n + 1} fois) : ${fate(runRobot(start, repeat(n + 1, loopBody)), size)}.`,
        },
        {
          label: where(runRobot(start, repeat(n - 1, loopBody)), size),
          why: `Tu as compté un tour de moins (${n - 1} fois) : ${fate(runRobot(start, repeat(n - 1, loopBody)), size)}.`,
        },
      ],
      'calcul',
    ),
    choose(
      rng,
      {
        id: 'raccourcir',
        prompt: `Un programme contient ${k} fois « Avancer de 1 case » à la suite. Lequel fait exactement la même chose, en plus court ?`,
      },
      { label: `Répéter ${k} fois [ Avancer de 1 case ]` },
      [
        {
          label: `Répéter ${k - 1} fois [ Avancer de 1 case ]`,
          why: `Le robot s’arrête une case trop tôt (${where(straight(k - 1, 1), 8)} au lieu de ${where(straight(k, 1), 8)}).`,
        },
        {
          label: `Répéter ${k} fois [ Avancer de 2 cases ]`,
          why: `Le robot avance deux fois trop loin : ${fate(straight(k, 2), 8)}.`,
        },
      ],
    ),
    num(
      rng,
      {
        id: 'economie',
        prompt: `Le programme déroulé a ${k} blocs. Avec « Répéter ${k} fois [ Avancer de 1 case ] », il n’en a plus que 2 (le bloc répéter et le bloc avancer). Combien de blocs économises-tu ?`,
      },
      k - 2,
      [
        [
          k,
          `Tu as repris le nombre de blocs du programme déroulé : il en reste 2 à écrire, tu en économises ${k - 2}.`,
        ],
        [k - 1, `Il reste 2 blocs (répéter + avancer), pas 1 : l’économie est de ${k} − 2.`],
      ],
      ' blocs',
    ),
    yesNo(
      { id: 'vf', prompt: `« Répéter ${r} fois [ Avancer de ${m} cases ] » fait avancer le robot de ${r} cases.` },
      'faux',
      `Le robot avance ${r} fois de ${m} cases : ${r} × ${m} = ${r * m} cases, pas ${r}. Il dépasse la case d’arrivée.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé d’utiliser une boucle : répéter ${k} fois au lieu d’écrire ${k} blocs.`,
      'Je me suis appuyé sur le nombre de répétitions de la boucle.',
    ),
  };
}

const ALPHABET: readonly Block[] = [{ k: 'av', n: 1 }, { k: 'av', n: 2 }, { k: 'av', n: 3 }, { k: 'd' }, { k: 'g' }];
const sameBlock = (a: Block, b: Block) => blockLabel(a) === blockLabel(b);

function robots3(rng: Rng): Campaign {
  const size = 5;
  const start: Pos = { x: 0, y: 2 };
  const t = () => rng.pick(ALPHABET);
  const prog = draw(
    () => ({
      good: [
        { k: 'av', n: rng.int(1, 2) },
        t(),
        { k: 'av', n: rng.int(1, 2) },
        t(),
        { k: 'av', n: rng.int(1, 2) },
      ] as Block[],
      bug: rng.int(0, 4),
      swap: t(),
    }),
    (p: { good: Block[]; bug: number; swap: Block }) => {
      const original = nth(p.good, p.bug);
      if (sameBlock(original, p.swap)) return false;
      const goal = runRobot(start, p.good);
      const buggyProg = p.good.map((b, i) => (i === p.bug ? p.swap : b));
      const hazard = runRobot(start, buggyProg);
      if (!inside(goal, size) || !inside(hazard, size) || same(goal, hazard)) return false;
      // Le chemin du programme juste reste dans la grille ; une seule ligne fausse (aucun autre remplacement ne le corrige).
      let at = start;
      let dir = 0;
      for (const b of p.good) {
        if (b.k === 'av') at = { x: at.x + (DIRS[dir]?.x ?? 0) * b.n, y: at.y + (DIRS[dir]?.y ?? 0) * b.n };
        else dir = (dir + (b.k === 'd' ? 1 : 3)) % 4;
        if (!inside(at, size)) return false;
      }
      return buggyProg.every((_, j) =>
        j === p.bug
          ? true
          : ALPHABET.every(
              (alt) =>
                !same(
                  runRobot(
                    start,
                    buggyProg.map((b, i) => (i === j ? alt : b)),
                  ),
                  goal,
                ),
            ),
      );
    },
  );
  const original = nth(prog.good, prog.bug);
  const buggyProg = prog.good.map((b, i) => (i === prog.bug ? prog.swap : b));
  const goal = runRobot(start, prog.good);
  const hazard = runRobot(start, buggyProg);
  const line = (i: number, list: readonly Block[]) => `Ligne ${i + 1} : ${blockLabel(nth(list, i))}`;
  const listing = buggyProg.map((_, i) => line(i, buggyProg)).join(' ; ');
  const v = grid(size, start, goal, [hazard]);
  const alt = (j: number) => must(ALPHABET.find((a) => !sameBlock(a, nth(buggyProg, j))));
  const others = rng.shuffle([0, 1, 2, 3, 4].filter((j) => j !== prog.bug)).slice(0, 2);
  const replacements = rng
    .shuffle(
      ALPHABET.filter(
        (a) =>
          !sameBlock(a, original) &&
          !same(
            runRobot(
              start,
              buggyProg.map((b, i) => (i === prog.bug ? a : b)),
            ),
            goal,
          ),
      ),
    )
    .slice(0, 2);
  const cards = [
    choose(
      rng,
      {
        id: 'ligne',
        visual: v,
        intro: 'Le robot a fini dans la mare ! Il y a un bug dans le programme : une seule ligne est fausse.',
        prompt: `${listing}. Quelle ligne est fausse ?`,
        terms: [T.bug],
      },
      { label: `Ligne ${prog.bug + 1}` },
      others.map((j) => ({
        label: `Ligne ${j + 1}`,
        why: `Tu modifies la ligne ${j + 1} (« ${blockLabel(alt(j))} ») : ${fate(
          runRobot(
            start,
            buggyProg.map((b, i) => (i === j ? alt(j) : b)),
          ),
          size,
        )}. Le bug est ailleurs.`,
      })),
    ),
    choose(
      rng,
      {
        id: 'corriger',
        visual: v,
        prompt: `Par quel bloc remplaces-tu la ligne ${prog.bug + 1} (« ${blockLabel(prog.swap)} ») ?`,
      },
      { label: blockLabel(original) },
      replacements.map((a) => ({
        label: blockLabel(a),
        why: `Avec « ${blockLabel(a)} », ${fate(
          runRobot(
            start,
            buggyProg.map((b, i) => (i === prog.bug ? a : b)),
          ),
          size,
        )} : ce n’est pas la case d’arrivée.`,
      })),
    ),
    choose(
      rng,
      { id: 'predire', visual: v, prompt: `Avec le programme fautif (${listing}), où finit le robot ?` },
      { label: where(hazard, size) },
      [
        {
          label: where(goal, size),
          why: 'C’est là que le robot DEVRAIT arriver avec le bon programme, pas là où le bug l’envoie.',
        },
        { label: where(start, size), why: 'Le robot bouge bien : il exécute chaque ligne, même la ligne fausse.' },
      ],
      'calcul',
    ),
    yesNo(
      { id: 'vf', prompt: 'Une seule ligne fausse peut suffire à envoyer le robot dans la mare.' },
      'vrai',
      `Tu penses qu’il faut tout réécrire. Pourtant, en corrigeant seulement la ligne ${prog.bug + 1}, le robot rejoint la case d’arrivée.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai trouvé le bug : la ligne ${prog.bug + 1}, remplacée par « ${blockLabel(original)} ».`,
      'Je me suis appuyé sur le suivi du robot ligne par ligne.',
    ),
  };
}

// ——— Arrosage automatique ————————————————————————————————————————————————

function arrosage1(rng: Rng): Campaign {
  const bank = {
    capteur: ['Le capteur d’humidité du sol', 'Le thermomètre de la serre', 'Le capteur de lumière'],
    traitement: ['La carte qui compare l’humidité à 30 %', 'Le programme « si humidité < 30 % alors arroser »'],
    actionneur: ['La pompe à eau', 'L’électrovanne du robinet', 'Le goutteur motorisé'],
  };
  const cats = [
    { id: 'capteur', label: 'Capteur' },
    { id: 'traitement', label: 'Traitement' },
    { id: 'actionneur', label: 'Actionneur' },
  ];
  const why: Record<string, Record<string, string>> = {
    capteur: {
      traitement: 'Tu le branches comme un cerveau : il mesure, mais personne ne décide à partir de sa mesure.',
      actionneur: 'Tu le branches à la place de la pompe : il mesure, mais rien n’arrose. Le sol sèche.',
    },
    traitement: {
      capteur: 'Tu le prends pour un capteur : la carte ne mesure rien, le sol reste un mystère.',
      actionneur: 'Tu le branches comme une pompe : la carte ne verse pas une goutte d’eau.',
    },
    actionneur: {
      capteur: 'Tu le prends pour un capteur : la pompe ne mesure rien, elle attend un ordre qui ne vient pas.',
      traitement: 'Tu lui demandes de décider : la pompe sait seulement agir quand on le lui dit.',
    },
  };
  const picks = rng.shuffle([
    { cat: 'capteur', t: rng.pick(bank.capteur) },
    { cat: 'traitement', t: rng.pick(bank.traitement) },
    { cat: 'actionneur', t: rng.pick(bank.actionneur) },
    { cat: 'actionneur', t: 'Le robinet commandé par la carte' },
  ]);
  const unique = picks.filter((p, i) => picks.findIndex((q) => q.t === p.t) === i);
  const cards: CardDef[] = unique.map((p, i) =>
    sort(
      {
        id: `t${i + 1}`,
        intro:
          i === 0
            ? 'L’arrosage automatique relie le jardin à la serre. Chaque élément a un rôle : mesurer, décider ou agir.'
            : null,
        prompt: `Capteur, traitement ou actionneur ? « ${p.t} »`,
        terms: i === 0 ? [T.capteur, T.traitement, T.actionneur] : [],
      },
      cats,
      p.cat,
      why[p.cat] ?? {},
    ),
  );
  cards.push(
    order(
      rng,
      { id: 'chaine', prompt: 'Remets la chaîne de l’arrosage dans l’ordre.' },
      ['Le capteur mesure l’humidité', 'La carte compare à 30 %', 'La pompe arrose'],
      'La pompe arrose sans avoir rien mesuré : le jardin est inondé… ou reste à sec.',
    ),
  );
  return {
    cards: cards.slice(0, 5),
    journal: journal(
      'J’ai rangé les éléments de l’arrosage : capteur, traitement, actionneur.',
      'Je me suis appuyé sur le rôle de chaque élément du système.',
    ),
  };
}

function arrosage2(rng: Rng): Campaign {
  const hours = ['6 h', '9 h', '12 h', '15 h', '18 h', '21 h'];
  const exact = rng.int(0, 5);
  const values = draw(
    () => hours.map((_, i) => (i === exact ? 30 : rng.int(15, 60))),
    (v) => v.filter((x) => x === 30).length === 1 && v.some((x) => x < 30) && v.some((x) => x > 30),
  );
  const rel = table(
    'Humidité du sol dans la journée',
    ['Heure', 'Humidité (%)'],
    hours.map((h, i) => [h, values[i] ?? 0]),
  );
  const below = values.filter((x) => x < 30).length;
  const notExact = rng.pick(hours.map((_, i) => i).filter((i) => i !== exact));
  const nv = values[notExact] ?? 0;
  const cards = [
    yesNo(
      {
        id: 'un',
        table: rel,
        intro:
          'Règle de l’arrosage : si l’humidité est inférieure à 30 %, alors la pompe arrose. Sinon, elle reste arrêtée.',
        prompt: `À ${hours[notExact]}, l’humidité est de ${nv} %. La pompe démarre.`,
        terms: [T.condition],
      },
      nv < 30 ? 'vrai' : 'faux',
      nv < 30
        ? `Tu laisses la pompe éteinte : à ${nv} %, le sol est sec et les plantes manquent d’eau.`
        : `La pompe démarre à ${hours[notExact]} alors que le sol est assez humide (${nv} %) : l’eau coule pour rien.`,
    ),
    num(
      rng,
      {
        id: 'compte',
        table: rel,
        prompt: 'Combien de fois dans la journée la condition « humidité < 30 % » est-elle vraie ?',
      },
      below,
      [
        [
          below + 1,
          `Tu as compté la ligne à 30 % exactement : mais 30 n’est pas inférieur à 30, la condition est fausse.`,
        ],
        [Math.max(below + 2, 6 - below), `Recompte uniquement les lignes strictement inférieures à 30 %.`],
      ],
      ' fois',
    ),
    yesNo(
      { id: 'exact', table: rel, prompt: `À ${hours[exact]}, l’humidité est de 30 %. La pompe démarre.` },
      'faux',
      `La pompe démarre à ${hours[exact]} : mais 30 n’est pas inférieur à 30. Elle arrose alors que la règle ne le demande pas.`,
    ),
    choose(
      rng,
      { id: 'regle', prompt: 'Quelle condition arrose quand le sol est sec ?' },
      { label: 'Si humidité < 30 % alors arroser' },
      [
        {
          label: 'Si humidité > 30 % alors arroser',
          why: 'La pompe arrose un sol déjà humide et laisse sécher le sol sec : c’est l’inverse.',
        },
        {
          label: 'Toujours arroser, sans condition',
          why: 'La pompe tourne en continu : le jardin est inondé et l’eau est gaspillée.',
        },
      ],
    ),
  ];
  return {
    cards,
    journal: journal(
      'J’ai décidé que la pompe démarre si l’humidité est strictement inférieure à 30 %.',
      'Je me suis appuyé sur la condition « si … alors … » et sur le relevé d’humidité.',
    ),
  };
}

function arrosage3(rng: Rng): Campaign {
  const litres = rng.pick([10, 15, 20]);
  const n20 = rng.int(2, 4);
  const n30 = n20 + rng.int(1, 3);
  const n40 = n30 + rng.int(1, 3);
  const rel = table(
    'Arrosages sur une semaine selon le seuil',
    ['Seuil', 'Arrosages', 'Eau par arrosage'],
    [
      ['20 %', n20, `${litres} L`],
      ['30 %', n30, `${litres} L`],
      ['40 %', n40, `${litres} L`],
    ],
  );
  const pick = rng.pick([
    { s: 30, n: n30 },
    { s: 40, n: n40 },
  ]);
  const cards = [
    num(
      rng,
      {
        id: 'conso',
        table: rel,
        intro:
          'Le seuil est une variable du programme : arroser « si humidité < seuil ». On compare la consommation d’eau sur une semaine.',
        prompt: `Quelle quantité d’eau est utilisée en une semaine avec le seuil de ${pick.s} % ?`,
        terms: [T.seuil],
      },
      pick.n * litres,
      [
        [pick.n, `${pick.n} est le nombre d’arrosages : il faut multiplier par ${litres} L chacun.`],
        [pick.n + litres, `Tu as additionné ${pick.n} et ${litres} au lieu de multiplier.`],
      ],
      ' L',
    ),
    choose(
      rng,
      { id: 'moins', table: rel, prompt: 'Quel seuil consomme le moins d’eau sur la semaine ?', kind: 'comparaison' },
      { label: 'Le seuil de 20 %' },
      [
        {
          label: 'Le seuil de 30 %',
          why: `Avec 30 %, la pompe arrose ${n30} fois, contre ${n20} fois à 20 % : elle consomme plus.`,
        },
        {
          label: 'Le seuil de 40 %',
          why: `Avec 40 %, la pompe arrose ${n40} fois : c’est le seuil qui consomme le plus.`,
        },
      ],
      'comparaison',
    ),
    choose(
      rng,
      { id: 'effet', table: rel, prompt: 'Si tu passes le seuil de 30 % à 40 %, la pompe démarre…' },
      { label: 'plus souvent' },
      [
        {
          label: 'moins souvent',
          why: `Avec un seuil plus haut, plus de valeurs sont « inférieures au seuil » : ${n40} arrosages au lieu de ${n30}.`,
        },
        { label: 'aussi souvent', why: `Le tableau montre ${n30} arrosages à 30 % et ${n40} à 40 % : ça change.` },
      ],
    ),
    num(
      rng,
      {
        id: 'economie',
        table: rel,
        prompt: 'Combien de litres économises-tu par semaine en passant du seuil de 40 % à 30 % ?',
      },
      (n40 - n30) * litres,
      [
        [n40 * litres, `${n40 * litres} L est la consommation à 40 %, pas l’économie.`],
        [n40 - n30, `${n40 - n30} est le nombre d’arrosages en moins : multiplie par ${litres} L chacun.`],
      ],
      ' L',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai réglé le seuil : à 20 %, ${n20 * litres} L par semaine contre ${n40 * litres} L à 40 %.`,
      'Je me suis appuyé sur l’eau consommée sur une semaine pour chaque seuil.',
    ),
  };
}

// ——— Navette autonome ————————————————————————————————————————————————————

function navette1(rng: Rng): Campaign {
  const events = [
    'Un obstacle est détecté',
    'Un passager appuie sur le bouton « arrêt »',
    'La batterie passe sous 20 %',
    'Le feu devient rouge',
  ];
  const actions = ['S’arrêter', 'Ouvrir les portes', 'Klaxonner', 'Allumer les phares'];
  const picks = rng.shuffle([
    ...rng
      .shuffle(events)
      .slice(0, 2)
      .map((t) => ({ ev: true, t })),
    ...rng
      .shuffle(actions)
      .slice(0, 2)
      .map((t) => ({ ev: false, t })),
  ]);
  const cards: CardDef[] = picks.map((p, i) =>
    sort(
      {
        id: `t${i + 1}`,
        intro:
          i === 0
            ? 'Un programme à événements réagit à ce qui arrive : « quand … alors … ». Trie les blocs de la navette.'
            : null,
        prompt: `Événement ou action ? « ${p.t} »`,
        terms: i === 0 ? [T.evenement] : [],
      },
      [
        { id: 'evenement', label: 'Événement' },
        { id: 'action', label: 'Action' },
      ],
      p.ev ? 'evenement' : 'action',
      p.ev
        ? `Tu l’as rangé en action : le programme essaie de « faire » « ${p.t} » comme une commande, et la navette ne réagit à rien.`
        : `Tu l’as rangé en événement : le programme attend que « ${p.t} » arrive tout seul, et la navette ne fait jamais l’action.`,
    ),
  );
  cards.push(
    choose(
      rng,
      {
        id: 'debut',
        prompt: 'Le programme doit arrêter la navette quand un obstacle est détecté. Quel bloc le commence ?',
      },
      { label: 'Quand un obstacle est détecté' },
      [
        { label: 'S’arrêter', why: 'La navette s’arrête dès le départ, sans raison : elle ne roule jamais.' },
        { label: 'Avancer de 2 cases', why: 'La navette avance sans regarder : elle fonce dans l’obstacle.' },
      ],
    ),
  );
  return {
    cards,
    journal: journal(
      'J’ai décidé : quand un obstacle est détecté, la navette s’arrête.',
      'Je me suis appuyé sur la différence entre événement et action.',
    ),
  };
}

type Light = 'rouge' | 'vert';
function navette2(rng: Rng): Campaign {
  const cases: { light: Light; walker: boolean; right: string; wrong: Record<string, string> }[] = [
    {
      light: 'rouge',
      walker: true,
      right: 'S’arrêter',
      wrong: {
        Avancer: 'La navette fonce au rouge sur le passage piéton : un étudiant saute en arrière !',
        Ralentir: 'Elle ralentit mais passe quand même au rouge : le feu est grillé.',
      },
    },
    {
      light: 'rouge',
      walker: false,
      right: 'S’arrêter',
      wrong: {
        Avancer: 'Elle passe au rouge : un vélo manque la percuter.',
        Ralentir: 'Elle roule doucement au rouge : la règle dit de s’arrêter.',
      },
    },
    {
      light: 'vert',
      walker: true,
      right: 'Ralentir',
      wrong: {
        Avancer: 'Elle ne voit pas le piéton : il doit sauter sur le côté.',
        'S’arrêter': 'Elle s’arrête net : la règle demande seulement de ralentir, la file derrière klaxonne.',
      },
    },
    {
      light: 'vert',
      walker: false,
      right: 'Avancer',
      wrong: {
        Ralentir: 'Elle ralentit pour rien : elle arrive en retard à la gare.',
        'S’arrêter': 'Elle s’arrête au vert : les voitures derrière klaxonnent.',
      },
    },
  ];
  const rules = table(
    'Règle de la navette',
    ['Condition', 'Action'],
    [
      ['Si le feu est rouge', 'S’arrêter'],
      ['Sinon, si un piéton traverse', 'Ralentir'],
      ['Sinon', 'Avancer'],
    ],
  );
  const cards = rng.shuffle(cases).map((c, i) => {
    const wrongs = Object.entries(c.wrong).map(([label, why]) => ({ label, why }));
    return choose(
      rng,
      {
        id: `c${i + 1}`,
        table: rules,
        intro: i === 0 ? 'La navette suit une règle « si… sinon ». Applique-la à chaque situation.' : null,
        prompt: `Le feu est ${c.light} et ${c.walker ? 'un piéton traverse' : 'personne ne traverse'}. Que fait la navette ?`,
        terms: i === 0 ? [T.condition] : [],
      },
      { label: c.right },
      wrongs,
    );
  });
  return {
    cards,
    journal: journal(
      'J’ai appliqué la règle si… sinon : feu rouge, s’arrêter ; piéton, ralentir ; sinon avancer.',
      'Je me suis appuyé sur l’ordre des tests : le feu d’abord, le piéton ensuite.',
    ),
  };
}

const PLACES = [
  { id: 'G', label: 'Gare', x: 8, y: 50 },
  { id: 'B', label: 'Bibliothèque', x: 45, y: 12 },
  { id: 'C', label: 'Cantine', x: 45, y: 88 },
  { id: 'X', label: 'Château', x: 92, y: 50 },
] as const;

function navette3(rng: Rng): Campaign {
  const d = draw(
    () => ({
      gb: rng.int(2, 8) * 50,
      bx: rng.int(2, 8) * 50,
      gc: rng.int(2, 8) * 50,
      cx: rng.int(2, 8) * 50,
      bc: rng.int(1, 4) * 50,
    }),
    (x) => {
      const sums = [x.gb + x.bx, x.gc + x.cx, x.gb + x.bc + x.cx];
      return new Set(sums).size === 3 && new Set([x.gb, x.bx, x.gc, x.cx, x.bc]).size === 5;
    },
  );
  const routes = [
    { name: 'Gare → Bibliothèque → Château', sum: d.gb + d.bx, uses: 'GB + BX' },
    { name: 'Gare → Cantine → Château', sum: d.gc + d.cx, uses: 'GC + CX' },
    { name: 'Gare → Bibliothèque → Cantine → Château', sum: d.gb + d.bc + d.cx, uses: 'GB + BC + CX' },
  ];
  const visual: CampusVisual = {
    kind: 'plan',
    caption: 'Plan du campus (distances en mètres)',
    places: [...PLACES],
    links: [
      { from: 'G', to: 'B', label: `${d.gb} m` },
      { from: 'B', to: 'X', label: `${d.bx} m` },
      { from: 'G', to: 'C', label: `${d.gc} m` },
      { from: 'C', to: 'X', label: `${d.cx} m` },
      { from: 'B', to: 'C', label: `${d.bc} m` },
    ],
  };
  const min = routes.reduce((a, b) => (b.sum < a.sum ? b : a));
  const max = routes.reduce((a, b) => (b.sum > a.sum ? b : a));
  const openRoutes = routes.slice(1).sort((a, b) => a.sum - b.sum);
  const minOpen = nth(openRoutes, 0);
  const maxOpen = nth(openRoutes, 1);
  const first = nth(routes, 0);
  const cards = [
    num(
      rng,
      {
        id: 'somme',
        visual,
        intro:
          'La navette doit rejoindre le château depuis la gare. La longueur d’un trajet est la somme des distances de ses tronçons.',
        prompt: `Quelle est la longueur du trajet « ${first.name} » ?`,
      },
      first.sum,
      [
        [d.gb, `${d.gb} m est seulement le premier tronçon : ajoute le suivant (${d.bx} m).`],
        [first.sum + d.bc, `Tu as ajouté le tronçon Bibliothèque–Cantine (${d.bc} m) qui n’est pas sur ce trajet.`],
      ],
      ' m',
    ),
    choose(
      rng,
      { id: 'court', visual, prompt: 'Quel est le plus court trajet de la gare au château ?', kind: 'comparaison' },
      { label: min.name },
      routes
        .filter((r) => r !== min)
        .map((r) => ({
          label: r.name,
          why: `Ce trajet fait ${r.sum} m (${r.uses}) : plus que les ${min.sum} m de « ${min.name} ».`,
        })),
      'comparaison',
    ),
    choose(
      rng,
      {
        id: 'ferme',
        visual,
        prompt: 'Le tronçon Bibliothèque–Château est fermé pour travaux. Quel est le plus court trajet qui reste ?',
        kind: 'comparaison',
      },
      { label: minOpen.name },
      [
        {
          label: maxOpen.name,
          why: `Ce trajet fait ${maxOpen.sum} m, contre ${minOpen.sum} m pour « ${minOpen.name} ».`,
        },
      ],
      'comparaison',
    ),
    num(
      rng,
      {
        id: 'ecart',
        visual,
        prompt: 'Combien de mètres le plus court trajet fait-il gagner par rapport au plus long ?',
      },
      max.sum - min.sum,
      [
        [max.sum, `${max.sum} m est la longueur du plus long trajet, pas l’écart.`],
        [min.sum, `${min.sum} m est la longueur du plus court trajet, pas l’écart.`],
      ],
      ' m',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai choisi le trajet « ${min.name} » : ${min.sum} m.`,
      'Je me suis appuyé sur la somme des distances de chaque trajet.',
    ),
  };
}

export const INFO_GENERATORS = {
  'info-robots': [gen(robots1), gen(robots2), gen(robots3)],
  'info-arrosage': [gen(arrosage1), gen(arrosage2), gen(arrosage3)],
  'info-navette': [gen(navette1), gen(navette2), gen(navette3)],
} as const;
