import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Block, Figure } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { notion, sens } from './audit.ts';

/* ——— Organiser et représenter des données ——— */

const SURVEYS = [
  { who: 'les élèves d’une classe', topic: 'leur sport préféré', values: ['judo', 'foot', 'danse'] },
  { who: 'les membres d’un club', topic: 'leur instrument', values: ['piano', 'flûte', 'violon'] },
  { who: 'des collégiens', topic: 'leur moyen de transport', values: ['bus', 'vélo', 'marche'] },
  { who: 'des lecteurs du CDI', topic: 'leur genre préféré', values: ['BD', 'roman', 'conte'] },
  { who: 'les campeurs', topic: 'leur activité', values: ['voile', 'escalade', 'tir'] },
  { who: 'des élèves', topic: 'leur fruit préféré', values: ['pomme', 'kiwi', 'poire'] },
] as const;

const AIMS = [
  { aim: 'montrer la part de chaque réponse dans le total', good: 'un diagramme circulaire' },
  { aim: 'montrer comment une température évolue au fil des heures', good: 'un graphique cartésien' },
  { aim: 'lire les valeurs exactes recueillies', good: 'un tableau' },
] as const;

const representer = notion(
  'm5-representer-donnees',
  'Organiser et représenter des données',
  'Recueillir et organiser des données. Représenter, sur papier ou à l’aide d’un tableur-grapheur, des données sous la forme d’un tableau, d’un diagramme (diagramme en barres, diagramme circulaire) ou d’un graphique cartésien. Choisir une représentation adaptée à ce qu’il convient de mettre en avant',
  [
    'L’**effectif** d’une réponse est le nombre de fois où elle apparaît.',
    'Dans un **diagramme circulaire**, tout le disque, soit 360°, représente le total.',
  ],
  sens(
    'histoire',
    'Les diagrammes de Florence Nightingale sont encore étudiés aujourd’hui.',
    'Étude des diagrammes de Florence Nightingale',
  ),
  (rng, level) => {
    const s = rng.pick(SURVEYS);
    if (level === 1) {
      const list = rng.shuffle(s.values.flatMap((v) => Array.from({ length: rng.int(2, 5) }, () => v as string)));
      const target = rng.pick(s.values);
      const n = list.filter((v) => v === target).length;
      return {
        prompt: `On interroge ${s.who} sur ${s.topic}. Compte combien de fois « ${target} » apparaît.`,
        figure: { kind: 'document', lines: [list.join(', ')] },
        ...choice(rng, String(n), [
          { label: String(n + 1), why: 'Pointe chaque réponse une seule fois.' },
          { label: String(list.length), why: 'C’est le nombre total de réponses.' },
        ]),
        hint: 'Coche chaque réponse au fur et à mesure.',
        steps: ['Lis la liste de gauche à droite.', `Compte seulement le mot « ${target} ».`, `Choisis **${n}**.`],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const a = rng.pick(AIMS);
      const context = a.good === 'un graphique cartésien' ? 'des relevés de météo' : `une enquête sur ${s.topic}`;
      return {
        prompt: `Après ${context}, on veut ${a.aim}. Choisis la représentation la mieux adaptée.`,
        ...choice(
          rng,
          a.good,
          AIMS.filter((x) => x.good !== a.good).map((x) => ({
            label: x.good,
            why: `On choisit plutôt ${x.good} pour ${x.aim}.`,
          })),
        ),
        hint: 'Demande-toi ce que le lecteur doit voir en premier.',
        steps: [
          'Repère le but : des parts, une évolution ou des valeurs exactes.',
          'Associe ce but à la représentation qui le montre.',
          `Choisis **${a.good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const step = rng.pick([2, 5, 10]);
      const h = rng.int(2, 9);
      const n = step * h;
      return {
        prompt: `Pour un diagramme en barres, 1 cm représente ${step} personnes. Calcule la hauteur (en cm) de la barre pour ${n} personnes.`,
        answer: num(h),
        traps: traps(r(h), [
          [n * step, 'Plus d’une personne par centimètre : il faut diviser.'],
          [n - step, 'Cherche combien de paquets, pas une différence.'],
        ]),
        hint: 'Combien de paquets de personnes tiennent dans cet effectif ?',
        steps: [`Repère l’échelle : 1 cm pour ${step}.`, `Divise : ${n} ÷ ${step}.`, `Écris **${h}**.`],
        targetSeconds: 30,
      };
    }
    const total = rng.pick([12, 18, 20, 24, 30, 36, 40, 45, 60, 72]);
    const part = rng.int(1, total - 1);
    const angle = (part * 360) / total;
    if (!Number.isInteger(angle)) return representer.generate(rng, level);
    const value = rng.pick(s.values);
    if (level === 4) {
      return {
        prompt: `Sur ${total} personnes, ${part} ont répondu « ${value} ». Calcule l’angle de leur secteur dans un diagramme circulaire (en degrés).`,
        answer: num(angle),
        traps: traps(r(angle), [
          [part, 'L’angle se mesure sur 360°, ce n’est pas l’effectif.'],
          [Math.round((part * 100) / total), 'C’est un pourcentage : le disque entier vaut 360°.'],
        ]),
        hint: 'Combien de degrés représentent une seule personne ?',
        steps: [
          `Calcule l’angle d’une personne : 360 ÷ ${total}.`,
          `Multiplie par l’effectif : ${part} × 360 ÷ ${total}.`,
          `Écris **${angle}**.`,
        ],
        targetSeconds: 55,
      };
    }
    return {
      prompt: `Un diagramme circulaire résume ${total} réponses. Le secteur « ${value} » mesure ${angle}°. Calcule son effectif.`,
      answer: num(part),
      traps: traps(r(part), [
        [angle, 'L’angle n’est pas un nombre de personnes.'],
        [total - part, 'C’est le reste des réponses.'],
      ]),
      hint: 'Quelle fraction du disque occupe ce secteur ?',
      steps: [
        `Calcule l’angle d’une réponse : 360 ÷ ${total} = ${360 / total}°.`,
        `Cherche combien de fois il tient dans ${angle}°.`,
        `Écris **${part}**.`,
      ],
      targetSeconds: 65,
    };
  },
);

/* ——— Tableau de valeurs et points ——— */

const LINKS = [
  { x: 'le nombre de tours', y: 'la distance en centaines de mètres' },
  { x: 'le nombre de jours', y: 'la hauteur de la plante en cm' },
  { x: 'le nombre de tickets', y: 'le prix en €' },
  { x: 'la durée en minutes', y: 'le volume d’eau en litres' },
  { x: 'le nombre de boîtes', y: 'le nombre de craies' },
  { x: 'le nombre de pages', y: 'la durée de lecture en minutes' },
] as const;

const table = (xs: readonly number[], ys: readonly (number | string)[]): Figure => ({
  kind: 'table',
  header: true,
  rows: [
    ['x', ...xs.map(String)],
    ['y', ...ys.map(String)],
  ],
});

const tableauPoints = notion(
  'm5-tableau-points',
  'Tableau de valeurs et points',
  'Produire un tableau de valeurs. Lire et interpréter un tableau de valeurs. Placer dans un repère orthogonal donné des points correspondant à un tableau de valeurs',
  [
    'Chaque colonne d’un tableau de valeurs relie un nombre x à un nombre y.',
    'Le point correspondant a pour **abscisse** x et pour ordonnée y : on avance, puis on monte.',
  ],
  sens(
    'usage',
    'En maths, élèves et professeurs doivent utiliser le tableur aussi souvent que possible.',
    'propice à l’utilisation du tableur. Les professeurs et les élèves devront y avoir recours aussi fréquemment que possible',
  ),
  (rng, level) => {
    const link = rng.pick(LINKS);
    const start = rng.int(0, 2);
    const slope = rng.int(1, 2);
    const xs = [1, 2, 3, 4];
    const ys = xs.map((x) => slope * x + start);
    const i = rng.int(0, 3);
    const [x, y] = [xs[i] ?? 1, ys[i] ?? 1];
    const intro = `x est ${link.x}, y est ${link.y}.`;
    if (level === 1) {
      return {
        prompt: `${intro} Lis le tableau et choisis la valeur de y quand x = ${x}.`,
        figure: table(xs, ys),
        ...choice(rng, String(y), [
          { label: String(ys[i < 3 ? i + 1 : i - 1]), why: 'Tu as lu la colonne voisine.' },
          {
            label: String((ys[3] ?? 0) + slope),
            why: 'Ce nombre n’est pas dans le tableau : lis la colonne demandée.',
          },
        ]),
        hint: 'Trouve x sur la première ligne, puis descends.',
        steps: [`Cherche ${x} sur la ligne de x.`, 'Descends dans la même colonne.', `Choisis **${y}**.`],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const a = rng.int(1, 4);
      const b = a + rng.int(1, 4);
      return {
        prompt: `Dans le tableau, la colonne x = ${a} donne y = ${b}. Choisis les coordonnées (x ; y) du point.`,
        ...choice(rng, `(${a} ; ${b})`, [
          { label: `(${b} ; ${a})`, why: 'L’abscisse x s’écrit en premier.' },
          { label: `(${a} ; ${a + b})`, why: 'On n’additionne pas x et y.' },
          { label: `(0 ; ${b})`, why: 'Ce point n’avance pas : x n’est pas nul.' },
        ]),
        hint: 'L’ordre des deux nombres compte.',
        steps: ['Écris d’abord la valeur de x.', 'Écris ensuite la valeur de y.', `Choisis **(${a} ; ${b})**.`],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const k = rng.int(3, 9);
      const add = rng.int(1, 9);
      const last = rng.int(5, 12);
      const v = k * last + add;
      return {
        prompt: `On calcule y en multipliant x par ${k}, puis en ajoutant ${add}. Calcule la valeur manquante.`,
        figure: table([1, 2, last], [k + add, 2 * k + add, '?']),
        answer: num(v),
        traps: traps(r(v), [
          [k * (last + add), 'Multiplie d’abord par x, puis ajoute.'],
          [2 * k + add + k, 'La dernière valeur de x n’est pas la suivante dans l’ordre.'],
        ]),
        hint: 'Applique la règle à la dernière valeur de x.',
        steps: [`Prends x = ${last}.`, `Calcule ${k} × ${last} + ${add}.`, `Écris **${v}**.`],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const px = rng.int(1, 5);
      const k = rng.int(1, 2);
      const add = rng.int(0, 2);
      const py = k * px + add;
      return {
        prompt: `Chaque x donne y = ${k === 1 ? 'x' : `${k} × x`}${add ? ` + ${add}` : ''}. Touche le repère pour placer le point d’abscisse ${px}.`,
        figure: { kind: 'grid', xMin: -1, xMax: 13, yMin: -1, yMax: 13, axes: true, points: [], pick: true },
        answer: { kind: 'point', x: px, y: py },
        traps: [
          { point: { x: py, y: px }, why: 'Les deux coordonnées sont échangées : avance d’abord, monte ensuite.' },
          { point: { x: px, y: px }, why: 'Calcule y avec la règle avant de placer le point.' },
        ].filter((t) => t.point.x !== px || t.point.y !== py),
        hint: `Calcule d’abord y pour x = ${px}.`,
        steps: [
          `Calcule y : ${k} × ${px} + ${add} = ${py}.`,
          `Avance de ${px} sur l’axe horizontal.`,
          `Monte à ${py} : place **(${px} ; ${py})**.`,
        ],
        targetSeconds: 50,
      };
    }
    const bad = rng.int(0, 3);
    const names = ['A', 'B', 'C', 'D'];
    const shift = rng.pick([2, 3]);
    return {
      prompt: 'Un des points ne correspond pas au tableau. Choisis-le.',
      figure: {
        kind: 'document',
        lines: [
          `Tableau : ${xs.map((v, j) => `x = ${v} → y = ${ys[j]}`).join(' ; ')}`,
          `Points : ${xs.map((v, j) => `${names[j]}(${v} ; ${(ys[j] ?? 0) + (j === bad ? shift : 0)})`).join(' ; ')}`,
        ],
      },
      answer: { kind: 'choice', options: names, correct: bad },
      traps: names.flatMap((_, j) =>
        j === bad ? [] : [{ option: j, why: 'Ce point reprend bien une colonne du tableau.' }],
      ),
      hint: 'Compare chaque point à la colonne de même x.',
      steps: [
        'Prends les points un par un.',
        'Compare son ordonnée à la valeur y du tableau.',
        `Garde celui qui diffère : **${names[bad]}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Produire une formule de dépendance ——— */

const RULES = [
  { place: 'Au cinéma', fixed: 'la carte coûte', per: 'chaque séance', n: 'séances', of: 'de séances' },
  { place: 'À la piscine', fixed: 'l’abonnement coûte', per: 'chaque entrée', n: 'entrées', of: 'd’entrées' },
  { place: 'À la patinoire', fixed: 'les patins coûtent', per: 'chaque heure', n: 'heures', of: 'd’heures' },
  { place: 'À la médiathèque', fixed: 'l’inscription coûte', per: 'chaque atelier', n: 'ateliers', of: 'd’ateliers' },
  { place: 'Au karting', fixed: 'le casque coûte', per: 'chaque tour', n: 'tours', of: 'de tours' },
  { place: 'Au bowling', fixed: 'les chaussures coûtent', per: 'chaque partie', n: 'parties', of: 'de parties' },
] as const;

const formuleDependance = notion(
  'm5-formule-dependance',
  'Écrire une formule « en fonction de »',
  'Produire une formule simple représentant la dépendance de deux grandeurs',
  [
    'Une **formule** dit comment calculer une grandeur à partir d’une autre.',
    'Le prix P en fonction du nombre n : 3 € par place donne P = 3 × n.',
  ],
  sens(
    'usage',
    'Une fonction décrit comment une grandeur dépend d’une autre.',
    'pour décrire une dépendance entre deux grandeurs',
  ),
  (rng, level) => {
    const c = rng.pick(RULES);
    const a = rng.int(2, 9);
    const b = rng.int(a + 1, 15);
    const story = `${c.place}, ${c.per} coûte ${a} €`;
    const fixed = `${story} et ${c.fixed} ${b} € en plus, une seule fois.`;
    if (level === 1) {
      return {
        prompt: `${story}. Choisis la formule du prix P pour n ${c.n}.`,
        ...choice(rng, `P = ${a} × n`, [
          { label: `P = ${a} + n`, why: 'Le même prix se répète n fois : on multiplie.' },
          { label: `n = ${a} × P`, why: 'C’est le prix P qui se calcule à partir de n.' },
        ]),
        hint: 'Essaie avec 2, puis 3.',
        steps: [`Calcule pour 2 ${c.n} : 2 × ${a} = ${2 * a} €.`, 'Remplace 2 par n.', `Choisis **P = ${a} × n**.`],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      return {
        prompt: `${fixed} Choisis la formule du prix P pour n ${c.n}.`,
        ...choice(rng, `P = ${a} × n + ${b}`, [
          { label: `P = ${b} × n + ${a}`, why: 'Le prix qui se répète n’est pas celui-là.' },
          { label: `P = (${a} + ${b}) × n`, why: `Les ${b} € ne sont payés qu’une fois.` },
          { label: `P = ${a} × n`, why: 'Le supplément payé une fois est oublié.' },
        ]),
        hint: 'Distingue ce qui se répète de ce qu’on paie une seule fois.',
        steps: [
          `Multiplie ce qui se répète : ${a} × n.`,
          `Ajoute une seule fois ${b}.`,
          `Choisis **P = ${a} × n + ${b}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const ns = [1, 2, 3, 4];
    if (level === 3) {
      const k = rng.int(2, 12);
      return {
        prompt: `Le tableau donne le prix P (en €) selon le nombre n ${c.of}. Complète : P = … × n.`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['n', ...ns.map(String)],
            ['P', ...ns.map((v) => String(v * k))],
          ],
        },
        answer: num(k),
        traps: traps(r(k), [
          [2 * k, 'C’est le prix pour 2 : cherche le prix pour 1.'],
          [k - 1, 'Vérifie la formule sur la première colonne.'],
        ]),
        hint: 'Divise un prix par le nombre correspondant.',
        steps: [`Lis la colonne n = 2 : P = ${2 * k}.`, `Divise : ${2 * k} ÷ 2 = ${k}.`, `Écris **${k}**.`],
        targetSeconds: 35,
      };
    }
    const cloze = {
      kind: 'cloze' as const,
      parts: ['P = ', ' × n + ', ''],
      blanks: [
        { mode: 'text' as const, accepted: [String(a)] },
        { mode: 'text' as const, accepted: [String(b)] },
      ],
    };
    if (level === 4) {
      return {
        prompt: `${fixed} Complète la formule du prix P pour n ${c.n}.`,
        answer: cloze,
        hint: 'Le premier trou multiplie n.',
        steps: [
          `Repère le prix répété : ${a} €.`,
          `Repère le prix payé une fois : ${b} €.`,
          `Écris **P = ${a} × n + ${b}**.`,
        ],
        targetSeconds: 50,
      };
    }
    return {
      prompt: `Le tableau donne le prix P (en €) selon le nombre n ${c.of}. Complète la formule.`,
      figure: {
        kind: 'table',
        header: true,
        rows: [
          ['n', ...ns.map(String)],
          ['P', ...ns.map((v) => String(v * a + b))],
        ],
      },
      answer: cloze,
      hint: 'Regarde l’écart entre deux prix voisins.',
      steps: [
        `Calcule l’écart entre deux colonnes : ${a} €.`,
        `Enlève ${a} du premier prix : ${a + b} − ${a} = ${b}.`,
        `Écris **P = ${a} × n + ${b}**.`,
      ],
      targetSeconds: 75,
    };
  },
);

/* ——— Programmation : paramètres et expressions ——— */

const loop = (start: string, times: number, by: number): Block[] => [
  { op: 'set', variable: 'x', expr: start },
  { op: 'repeat', times, body: [{ op: 'change', variable: 'x', by: String(by) }] },
  { op: 'say', expr: 'x' },
];

const parametres = notion(
  'm5-parametres-programme',
  'Modifier les paramètres d’un programme',
  'Analyser un programme simple donné et modifier ses paramètres',
  [
    'Un **paramètre** est un nombre du programme que l’on peut changer pour obtenir un autre résultat.',
    'Dans une boucle, on peut changer le nombre de tours ou ce qu’on ajoute.',
  ],
  sens(
    'usage',
    'Programmer aide à comprendre la place des algorithmes et des machines aujourd’hui.',
    'comprendre les enjeux contemporains liés à la place des algorithmes, à la programmation et à l’usage de machines',
  ),
  (rng, level) => {
    const start = rng.int(1, 9);
    const times = rng.int(3, 7);
    const by = rng.int(8, 15);
    const figure: Figure = { kind: 'blocks', program: loop(String(start), times, by) };
    const end = start + times * by;
    if (level === 1) {
      const ask = rng.pick([
        { q: 'le nombre de répétitions', v: times, others: [start, by] },
        { q: 'ce qu’on ajoute à chaque tour', v: by, others: [start, times] },
        { q: 'la valeur de départ de x', v: start, others: [times, by] },
      ]);
      if (ask.others.includes(ask.v)) return parametres.generate(rng, level);
      return {
        prompt: `Choisis le nombre qui règle ${ask.q}.`,
        figure,
        ...choice(
          rng,
          String(ask.v),
          ask.others.map((v) => ({ label: String(v), why: 'Ce nombre règle un autre bloc.' })),
        ),
        hint: 'Lis le bloc qui contient chaque nombre.',
        steps: ['Lis les blocs de haut en bas.', `Cherche le bloc qui règle ${ask.q}.`, `Choisis **${ask.v}**.`],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const effect = rng.pick([
        { q: 'faire plus de tours', to: 'de faire plus de tours', good: 'le nombre après « répéter »' },
        { q: 'avancer plus à chaque tour', to: 'd’avancer plus à chaque tour', good: 'le nombre ajouté à x' },
        { q: 'partir d’une autre valeur', to: 'de partir d’une autre valeur', good: 'la première valeur donnée à x' },
      ]);
      const all = [
        'le nombre après « répéter »',
        'le nombre ajouté à x',
        'la première valeur donnée à x',
        'le mot dit à la fin',
      ];
      return {
        prompt: `On veut ${effect.q}. Choisis le paramètre à modifier dans ce programme.`,
        figure,
        ...choice(
          rng,
          effect.good,
          all
            .filter((v) => v !== effect.good)
            .map((label) => ({ label, why: 'Ce changement produit un autre effet.' })),
        ),
        hint: 'Imagine le déroulement du programme avec le changement.',
        steps: [
          'Repère le rôle de chaque bloc.',
          `Cherche celui qui permet ${effect.to}.`,
          `Choisis **${effect.good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const other = times + rng.int(2, 6);
    if (level === 3) {
      const v = start + other * by;
      return {
        prompt: `On remplace « répéter ${times} fois » par « répéter ${other} fois ». Calcule ce que dit le lutin.`,
        figure,
        answer: num(v),
        traps: traps(r(v), [
          [end, 'C’est le résultat avant la modification.'],
          [end + other, 'Chaque tour ajoute plus que 1.'],
        ]),
        hint: 'Garde les autres nombres.',
        steps: [`Pars de ${start}.`, `Ajoute ${other} fois ${by} : ${start} + ${other} × ${by}.`, `Écris **${v}**.`],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const target = start + other * by;
      return {
        prompt: `Le lutin doit dire ${target}. Par quel nombre remplacer le ${times} de « répéter » ?`,
        figure,
        answer: num(other),
        traps: traps(r(other), [
          [Math.round(target / by), `x part de ${start} : enlève d’abord ce départ.`],
          [target - start, 'C’est l’écart à combler : compte combien de tours il faut.'],
        ]),
        hint: 'Quel écart faut-il combler, et combien comble un tour ?',
        steps: [
          `Calcule l’écart : ${target} − ${start} = ${target - start}.`,
          `Divise par ${by}, ajouté à chaque tour.`,
          `Écris **${other}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const input = rng.int(10, 40);
    const step = rng.int(3, 12);
    if (step === by) return parametres.generate(rng, level);
    const target = input + times * step;
    return {
      prompt: `On répond ${input}. Le lutin doit dire ${target}. Quel nombre faut-il ajouter à chaque tour, à la place de ${by} ?`,
      figure: {
        kind: 'blocks',
        program: [{ op: 'ask', text: 'Un nombre ?', answer: input }, ...loop('réponse', times, by)],
      },
      answer: num(step),
      traps: traps(r(step), [
        [target - input, `Cet écart se répartit sur ${times} tours.`],
        [Math.round(target / times), `x part de la réponse ${input} : enlève-la d’abord.`],
      ]),
      hint: 'L’entrée donne la valeur de départ.',
      steps: [
        `Repère le départ : x vaut ${input}.`,
        `Calcule l’écart : ${target} − ${input} = ${target - input}.`,
        `Divise par ${times} tours : **${step}**.`,
      ],
      targetSeconds: 70,
    };
  },
);

const expressions = notion(
  'm5-expression-blocs',
  'Écrire une formule avec des blocs',
  'Représenter des formules sous la forme d’une expression informatique dans un langage de programmation par blocs. Calculer la valeur de formules à l’aide d’une suite d’instruction dans un langage de programmation par blocs',
  [
    'Une expression par blocs écrit une formule que la machine calcule.',
    'Les parenthèses indiquent le calcul à faire en premier : (3 + 2) × 4 = 20.',
  ],
  sens(
    'usage',
    'Programmer permet de manipuler les maths sous un autre point de vue.',
    'manipuler les notions mathématiques sous un autre point de vue',
  ),
  (rng, level) => {
    const name = rng.pick(NAMES);
    const a = rng.int(2, 9);
    const b = ((a - 2 + rng.int(1, 7)) % 8) + 2;
    const context = rng.pick([
      'le score',
      'le prix',
      'le nombre de points',
      'la longueur du trajet',
      'le total de jetons',
    ]);
    if (level === 1) {
      return {
        prompt: `${name} veut calculer ${context} : le triple de x, plus ${b}. Choisis l’expression.`,
        ...choice(rng, `3 × x + ${b}`, [
          { label: `x + 3 + ${b}`, why: 'Le triple se calcule avec une multiplication.' },
          { label: `3 × (x + ${b})`, why: `Ici ${b} serait triplé aussi.` },
        ]),
        hint: 'Le triple d’un nombre est 3 fois ce nombre.',
        steps: ['Écris d’abord le triple de x.', `Ajoute ensuite ${b}.`, `Choisis **3 × x + ${b}**.`],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      return {
        prompt: `Pour calculer ${context}, ${name} ajoute ${a} à x, puis multiplie le tout par ${b}. Choisis l’expression.`,
        ...choice(rng, `(x + ${a}) × ${b}`, [
          { label: `x + ${a} × ${b}`, why: 'Sans parenthèses, la multiplication se fait en premier.' },
          { label: `x × ${b} + ${a}`, why: `L’ajout de ${a} doit se faire avant la multiplication.` },
          { label: `(x × ${a}) + ${b}`, why: 'Les deux opérations sont échangées.' },
        ]),
        hint: 'Quel calcul doit passer en premier ?',
        steps: [`Écris la première action : x + ${a}.`, 'Entoure-la de parenthèses.', `Choisis **(x + ${a}) × ${b}**.`],
        targetSeconds: 30,
      };
    }
    const input = rng.int(3, 12);
    if (level === 3) {
      const v = (input + a) * b;
      return {
        prompt: `On répond ${input}. Calcule ce que dit le lutin.`,
        figure: {
          kind: 'blocks',
          program: [
            { op: 'ask', text: 'Un nombre ?', answer: input },
            { op: 'say', expr: `(réponse + ${a}) × ${b}` },
          ],
        },
        answer: num(v),
        traps: traps(r(v), [
          [input + a * b, 'Calcule d’abord la parenthèse.'],
          [input + a, `Il reste à multiplier par ${b}.`],
        ]),
        hint: 'Remplace « réponse » par le nombre donné.',
        steps: [
          `Remplace réponse par ${input}.`,
          `Calcule la parenthèse : ${input} + ${a} = ${input + a}.`,
          `Multiplie par ${b} : **${v}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const width = rng.int(3, 18);
      return {
        prompt: `${name} programme le périmètre d’un rectangle de longueur x et de largeur ${width}. Complète l’expression.`,
        answer: {
          kind: 'cloze',
          parts: ['', ' × (x + ', ')'],
          blanks: [
            { mode: 'text', accepted: ['2'] },
            { mode: 'text', accepted: [String(width)] },
          ],
        },
        hint: 'Un rectangle a deux longueurs et deux largeurs.',
        steps: [
          `Additionne une longueur et une largeur : x + ${width}.`,
          'Compte combien de fois on trouve cette somme autour du rectangle.',
          `Écris **2 × (x + ${width})**.`,
        ],
        targetSeconds: 60,
      };
    }
    const steps = [
      'demander le nombre de tickets',
      `mettre prix à réponse × ${a}`,
      `mettre total à prix + ${b}`,
      'dire total',
    ];
    const items = rng.shuffle(steps);
    if (items.every((v, i) => v === steps[i])) items.reverse();
    return {
      prompt: `Chaque ticket coûte ${a} €, plus ${b} € de frais une seule fois. Range les blocs pour que le lutin dise le total à ${name}.`,
      answer: { kind: 'order', items, correct: steps.map((v) => items.indexOf(v)) },
      hint: 'Un bloc ne peut utiliser qu’une valeur déjà connue.',
      steps: [
        'Commence par demander la donnée d’entrée.',
        'Calcule le prix des tickets, puis ajoute les frais.',
        'Termine par le bloc qui **dit** le total.',
      ],
      targetSeconds: 70,
    };
  },
);

export const DONNEES_AUDIT = { representer, tableauPoints, formuleDependance, parametres, expressions };
