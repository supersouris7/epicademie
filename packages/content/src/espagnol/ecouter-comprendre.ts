import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { capital, dotted, matching, options } from './present-reguliers.ts';
import { numberWord } from './se-presenter-faits.ts';
import { COUNTRIES, ORDERS, type Country, type Order } from './ecouter-comprendre-faits.ts';

/**
 * Espagnol 5e — « Écouter et comprendre » (lot es-5e-06, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025
 * (compter de zéro à cent, noter un numéro dicté, suivre des consignes de classe, axes culturels). Formes et faits :
 * Real Academia Española (voir ecouter-comprendre-faits.ts : chaque fait y porte sa source et sa citation).
 * Aucune question n'est lue à voix haute (ADR 0061) : ce qui est « entendu » est donné par sa transcription.
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 5e';
const cap = (s: string) => (/^\p{L}/u.test(s) ? capital(s) : s);
const answerStep = (value: string) => `Retiens la réponse : **${value}**`;
const at = <T>(list: readonly T[], i: number): T => {
  const x = list[i];
  if (x === undefined) throw new Error(`indice ${i} hors liste`);
  return x;
};
const unique = <T>(list: readonly T[]): T[] => [...new Set(list)];

/** Élément d'un document à compléter : `before` et `after` entourent le trou. */
interface DocItem {
  readonly before: string;
  readonly after: string;
  /** Réponses acceptées ; la première est la référence. */
  readonly accepted: readonly string[];
  /** Explication de la ligne (commence par un verbe à l'impératif). */
  readonly step: string;
}

/** Texte à trous sur un document : trois trous, un segment de texte de plus que de trous. */
function documentQuestion(
  title: string,
  lines: readonly string[],
  items: readonly DocItem[],
  instruction: string,
  hint: string,
): QuestionDraft {
  const parts = [
    ...items.map((i, k) => (k === 0 ? i.before : `${at(items, k - 1).after}${i.before}`)),
    at(items, items.length - 1).after,
  ];
  return {
    prompt: instruction,
    figure: { kind: 'document', title, lines: [...lines], credit: 'Texte écrit pour l’exercice.' },
    answer: {
      kind: 'cloze',
      parts,
      blanks: items.map((i) => ({ mode: 'text' as const, accepted: [...i.accepted] })),
    },
    hint,
    steps: [...items.map((i) => i.step), answerStep(items.map((i) => at(i.accepted, 0)).join(' ; '))],
  };
}

// ——— 1. Nombres entendus ———

/** Nombre devant un nom masculin : « uno » devient « un » (« veintiún »). */
const beforeNoun = (n: number) =>
  numberWord(n)
    .replace(/veintiuno$/, 'veintiún')
    .replace(/uno$/, 'un');

interface Frame {
  readonly lo: number;
  readonly hi: number;
  /** Phrase entendue ; `card` = nombre seul, `noun` = nombre devant un nom masculin. */
  readonly say: (card: string, noun: string) => string;
  readonly noun: boolean;
}

const FRAMES: readonly Frame[] = [
  { lo: 9, hi: 15, say: (_c, a) => `Tengo ${a} años.`, noun: true },
  { lo: 60, hi: 99, say: (_c, a) => `Mi abuelo tiene ${a} años.`, noun: true },
  { lo: 2, hi: 30, say: (_c, a) => `Este libro cuesta ${a} euros.`, noun: true },
  { lo: 40, hi: 100, say: (_c, a) => `Esta bicicleta cuesta ${a} euros.`, noun: true },
  { lo: 18, hi: 35, say: (_c, a) => `En mi clase somos ${a} alumnos.`, noun: true },
  { lo: 2, hi: 99, say: (c) => `Vivo en el número ${c}.`, noun: false },
  { lo: 2, hi: 99, say: (c) => `Coge el autobús número ${c}.`, noun: false },
  { lo: 2, hi: 60, say: (_c, a) => `Mi equipo tiene ${a} puntos.`, noun: true },
];

const frameFor = (rng: Rng, n: number): Frame => rng.pick(FRAMES.filter((f) => f.lo <= n && n <= f.hi));
const heardSentence = (f: Frame, n: number) => f.say(numberWord(n), beforeNoun(n));
/** Mot du nombre tel qu'il est entendu dans la phrase. */
const heardWord = (f: Frame, n: number) => (f.noun ? beforeNoun(n) : numberWord(n));

/** Début du mot : « dieci » (16 à 19), « veinti » (21 à 29). */
const headOf = (n: number) => (n < 20 ? 'dieci' : 'veinti');

/** Explications de la lecture d'un nombre, du plus simple au plus composé. */
function readingSteps(f: Frame, n: number): string[] {
  const w = heardWord(f, n);
  const find = `Repère le nombre dans la phrase : « ${w} ».`;
  const tens = Math.floor(n / 10) * 10;
  const unit = n % 10;
  const short =
    unit === 1 && f.noun && n > 20
      ? ` Devant un nom masculin, « uno » devient « un » : « ${w} » garde la valeur de ${n}.`
      : '';
  if (n <= 15 || unit === 0)
    return [find, `Retrouve-le dans ta liste : « ${numberWord(n)} » vaut ${n}.`, answerStep(String(n))];
  if (n < 30)
    return [
      find,
      `Coupe le mot en deux : « ${headOf(n)}- » vaut ${tens === 10 ? 10 : 20} et « ${numberWord(unit)} » vaut ${unit}.${short}`,
      `Additionne : ${tens === 10 ? 10 : 20} + ${unit} = ${n}.`,
      answerStep(String(n)),
    ];
  return [
    find,
    `Lis les deux mots : « ${numberWord(tens)} » vaut ${tens} et « ${numberWord(unit)} » vaut ${unit}.${short}`,
    `Additionne : ${tens} + ${unit} = ${n}.`,
    answerStep(String(n)),
  ];
}

const why = (m: number) => `${m} se dit « ${numberWord(m)} » : ce n’est pas le mot entendu.`;

/** Niveau 2 : le nombre qui ressemble (13 ↔ 30), le voisin, les chiffres échangés. */
function confusable(rng: Rng): number {
  return rng.pick([13, 14, 15, 16, 17, 18, 19, 30, 40, 50, 60, 70, 80, 90]);
}
const partnerOf = (n: number) => (n < 20 ? (n - 10) * 10 : n / 10 + 10);

function nombresQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const n = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20]);
    const f = frameFor(rng, n);
    const far = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 30, 40, 50].filter((m) => Math.abs(m - n) > 2));
    const { answer, traps } = options(
      rng,
      String(n),
      far.slice(0, 2).map((m) => [String(m), why(m)] as const),
    );
    return {
      prompt: `Voici ce qu’on entend : « ${heardSentence(f, n)} » Choisis le nombre entendu.`,
      answer,
      traps,
      hint: 'Cherche le mot-nombre dans la phrase, puis compte en espagnol depuis « cero ».',
      steps: readingSteps(f, n),
    };
  }
  if (level === 2) {
    const n = confusable(rng);
    const f = frameFor(rng, n);
    const partner = partnerOf(n);
    const pool =
      n < 20
        ? [n + (n === 19 ? -1 : 1), (n % 10) * 10 + Math.floor(n / 10)]
        : [n - 10, n + 10, n - 20, n + 20].filter((m) => m >= 20 && m <= 90);
    const wrong = unique([partner, ...rng.shuffle(pool)])
      .filter((m) => m !== n && m !== 0)
      .slice(0, 3);
    const { answer, traps } = options(
      rng,
      String(n),
      wrong.map(
        (m) =>
          [
            String(m),
            m === partner ? `« ${numberWord(m)} » ressemble à « ${numberWord(n)} », mais vaut ${m}.` : why(m),
          ] as const,
      ),
    );
    const clue =
      n >= 30
        ? `La fin « -nta » annonce une dizaine : 30, 40, 50…`
        : n < 16
          ? `La fin « -ce » annonce un nombre de 13 à 15.`
          : `Le début « dieci- » annonce un nombre de 16 à 19.`;
    return {
      prompt: `Voici ce qu’on entend : « ${heardSentence(f, n)} » Choisis le nombre entendu.`,
      answer,
      traps,
      hint: 'Écoute bien la fin du mot : « -ce » ou « -nta » ne veulent pas dire la même chose.',
      steps: [
        `Repère le nombre dans la phrase : « ${heardWord(f, n)} ».`,
        `Regarde sa fin ou son début. ${clue}`,
        `Compare avec le mot proche : « ${numberWord(partner)} » vaut ${partner}.`,
        answerStep(String(n)),
      ],
    };
  }
  if (level === 3) {
    if (rng.int(0, 2) === 0) {
      // Premier chiffre non nul : le pavé numérique n'écrit pas de zéro en tête.
      const digits = Array.from({ length: 5 }, (_, i) => rng.int(i === 0 ? 1 : 0, 9));
      const swapped = [...digits];
      [swapped[0], swapped[1]] = [at(digits, 1), at(digits, 0)];
      const last = [...digits.slice(0, 4), (at(digits, 4) + 1) % 10];
      const right = digits.join('');
      const trapList = [
        {
          text: swapped.join(''),
          why: 'Tu as inversé les deux premiers chiffres : écris-les dans l’ordre où on les dit.',
        },
        { text: last.join(''), why: `Le dernier chiffre dit est « ${numberWord(at(digits, 4))} » : ${at(digits, 4)}.` },
      ].filter((t) => t.text !== right);
      return {
        prompt: `Une amie te dicte un numéro : « Apunta : ${digits.map(numberWord).join(', ')}. » Écris les chiffres, dans l’ordre.`,
        answer: { kind: 'text', accepted: [right, `${right}.`, digits.join(' '), digits.join('-')] },
        traps: trapList,
        hint: 'Écris chaque chiffre au moment où tu le lis, sans en sauter.',
        steps: [
          'Repère les mots séparés par des virgules : chacun est un chiffre.',
          `Note chaque mot : ${digits.map((d) => `« ${numberWord(d)} » = ${d}`).join(', ')}.`,
          'Garde le même ordre que dans la phrase.',
          answerStep(right),
        ],
      };
    }
    const n = rng.pick(
      [...Array.from({ length: 14 }, (_, i) => i + 16), ...Array.from({ length: 70 }, (_, i) => i + 30)].filter(
        (m) => m % 10 !== 0,
      ),
    );
    const f = frameFor(rng, n);
    const tens = Math.floor(n / 10) * 10;
    const unit = n % 10;
    const reversed = unit * 10 + Math.floor(n / 10);
    const candidates = [
      reversed !== n &&
        unit !== 0 && {
          text: String(reversed),
          why: `Tu as inversé les chiffres : « ${numberWord(n)} » vaut ${n}, pas ${reversed}.`,
        },
      { text: String(tens), why: `Il manque l’unité : « ${numberWord(tens)} » vaut ${tens}, puis on ajoute ${unit}.` },
      { text: String(unit), why: `Tu n’as noté que l’unité : il faut aussi la dizaine, ${tens}.` },
    ].filter((t): t is { text: string; why: string } => t !== false);
    return {
      prompt: `Voici ce qu’on entend : « ${heardSentence(f, n)} » Écris en chiffres le nombre entendu.`,
      answer: { kind: 'text', accepted: dotted(String(n)) },
      traps: candidates.slice(0, 3),
      hint: 'Sépare les mots du nombre, traduis-les un par un, puis additionne.',
      steps: readingSteps(f, n),
    };
  }
  if (level === 4) {
    const confusing = [13, 14, 15, 16, 17, 18, 19, 30, 40, 50, 60, 70, 80, 90];
    const pairs = rng.shuffle(Array.from({ length: 90 }, (_, i) => i + 10)).slice(0, 3);
    if (!pairs.some((m) => confusing.includes(m))) pairs[rng.int(0, 2)] = rng.pick(confusing);
    const right = pairs.join('');
    const swap = (i: number, v: number) => pairs.map((m, j) => (j === i ? v : m)).join('');
    const trapList: { text: string; why: string }[] = [];
    const flip = pairs.findIndex((m) => m % 11 !== 0 && m % 10 !== 0);
    if (flip >= 0) {
      const m = at(pairs, flip);
      trapList.push({
        text: swap(flip, (m % 10) * 10 + Math.floor(m / 10)),
        why: `« ${numberWord(m)} » s’écrit ${m} : les deux chiffres restent dans l’ordre où on les dit.`,
      });
    }
    const near = pairs.findIndex((m) => confusing.includes(m));
    const nm = at(pairs, near);
    trapList.push({
      text: swap(near, partnerOf(nm)),
      why: `« ${numberWord(nm)} » vaut ${nm} : ne le confonds pas avec « ${numberWord(partnerOf(nm))} ».`,
    });
    return {
      prompt: `Un ami te dicte son numéro : « Apunta : ${pairs.map((m) => numberWord(m)).join(', ')}. » Écris le numéro en chiffres, sans espace.`,
      answer: {
        kind: 'text',
        accepted: unique([right, `${right}.`, pairs.join(' '), pairs.join('-'), pairs.join('.')]),
      },
      traps: trapList.filter((t) => t.text !== right),
      hint: 'Chaque mot-nombre donne deux chiffres : traduis-les un groupe après l’autre.',
      steps: [
        'Repère les trois groupes, séparés par des virgules.',
        `Note chaque groupe : ${pairs.map((m) => `« ${numberWord(m)} » = ${m}`).join(', ')}.`,
        'Place les groupes dans l’ordre, sans espace.',
        answerStep(right),
      ],
    };
  }
  return nombresDocument(rng);
}

interface NumberItem {
  readonly line: number;
  readonly n: number;
  readonly before: string;
  readonly after: string;
  readonly cardinal?: boolean;
}

/** Trois documents (annonce, message, match) : quatre nombres écrits en lettres, trois à relever. */
function nombresDocument(rng: Rng): QuestionDraft {
  const draw = (lo: number, hi: number, taken: readonly number[]) => {
    let n = rng.int(lo, hi);
    while (taken.includes(n)) n = rng.int(lo, hi);
    return n;
  };
  const pickScene = rng.int(0, 2);
  const all: number[] = [];
  const next = (lo: number, hi: number) => {
    const n = draw(lo, hi, all);
    all.push(n);
    return n;
  };
  let title: string;
  let lines: string[];
  let items: NumberItem[];
  if (pickScene === 0) {
    const h = next(2, 12);
    const adult = next(10, 40);
    const kid = next(3, 9);
    const seats = next(40, 99);
    title = 'Concierto de primavera';
    lines = [
      `El concierto empieza a las ${numberWord(h)}.`,
      `Los adultos pagan ${beforeNoun(adult)} euros.`,
      `Los niños pagan ${beforeNoun(kid)} euros.`,
      `Hay ${beforeNoun(seats)} asientos en la sala.`,
    ];
    items = [
      { line: 1, n: h, before: 'Heure du début : ', after: ' h. ' },
      { line: 2, n: adult, before: 'Prix pour un adulte : ', after: ' euros. ' },
      { line: 3, n: kid, before: 'Prix pour un enfant : ', after: ' euros. ' },
      { line: 4, n: seats, before: 'Nombre de places : ', after: ' places.' },
    ];
  } else if (pickScene === 1) {
    const age = next(11, 14);
    const house = next(15, 99);
    const pupils = next(18, 32);
    const gran = next(60, 95);
    title = 'Un mensaje de Lucía';
    lines = [
      `Hola, soy Lucía y tengo ${numberWord(age)} años.`,
      `Vivo en la calle Mayor, número ${numberWord(house)}.`,
      `En mi clase somos ${beforeNoun(pupils)} alumnos.`,
      `Mi abuela tiene ${beforeNoun(gran)} años.`,
    ];
    items = [
      { line: 1, n: age, before: 'Âge de Lucía : ', after: ' ans. ' },
      { line: 2, n: house, before: 'Numéro de sa maison : ', after: '. ', cardinal: true },
      { line: 3, n: pupils, before: 'Élèves dans sa classe : ', after: ' élèves. ' },
      { line: 4, n: gran, before: 'Âge de sa grand-mère : ', after: ' ans.' },
    ];
  } else {
    const blue = next(10, 60);
    const red = next(10, 60);
    const crowd = next(40, 99);
    const minutes = next(20, 90);
    title = 'Un partido de baloncesto';
    lines = [
      `El equipo azul tiene ${beforeNoun(blue)} puntos.`,
      `El equipo rojo tiene ${beforeNoun(red)} puntos.`,
      `Hay ${beforeNoun(crowd)} espectadores.`,
      `El partido dura ${beforeNoun(minutes)} minutos.`,
    ];
    items = [
      { line: 1, n: blue, before: 'Points de l’équipe bleue : ', after: ' points. ' },
      { line: 2, n: red, before: 'Points de l’équipe rouge : ', after: ' points. ' },
      { line: 3, n: crowd, before: 'Nombre de spectateurs : ', after: ' spectateurs. ' },
      { line: 4, n: minutes, before: 'Durée du match : ', after: ' minutes.' },
    ];
  }
  const picked = new Set(rng.shuffle(items).slice(0, 3));
  const asked = items.filter((i) => picked.has(i));
  const last = asked.length - 1;
  const doc = asked.map((i, k): DocItem => ({
    before: i.before,
    after: k === last ? i.after.trimEnd() : i.after,
    accepted: [String(i.n)],
    step: `Ligne ${i.line} : cherche le mot-nombre « ${i.cardinal ? numberWord(i.n) : lineWord(lines, i)} », il vaut ${i.n}.`,
  }));
  return documentQuestion(
    title,
    lines,
    doc,
    'Lis le document, puis écris en chiffres chaque nombre demandé.',
    'Retrouve la ligne indiquée par chaque question, puis traduis son nombre en chiffres.',
  );
}

/** Mot-nombre lu à la ligne : celui qui est dans le document (avec sa forme courte éventuelle). */
function lineWord(lines: readonly string[], item: NumberItem): string {
  const line = at(lines, item.line - 1);
  const candidates = [beforeNoun(item.n), numberWord(item.n)];
  return candidates.find((c) => line.includes(c)) ?? numberWord(item.n);
}

// ——— 2. Consignes ———

const frVerb = (s: string) => s.slice(0, s.indexOf(' '));
const frObject = (s: string) => s.slice(s.indexOf(' ') + 1);
type Who = 'tu' | 'vos';
const formOf = (o: Order, who: Who) => (who === 'tu' ? o.tu : o.vos);
const frOf = (o: Order, who: Who) => (who === 'tu' ? o.frTu : o.frVous);
const shout = (o: Order, who: Who) => `¡${cap(formOf(o, who))} ${o.obj}!`;
const whoWhy = (who: Who) =>
  who === 'vos'
    ? 'Le « d » final s’adresse à plusieurs personnes (« vosotros »).'
    : 'Sans « d » final, la consigne s’adresse à une seule personne (« tú »).';
const frSwitch = (o: Order, who: Who) => frOf(o, who === 'tu' ? 'vos' : 'tu');

const PUPILS = ['Inés', 'Pablo', 'Lucía', 'Hugo', 'Clara', 'Javier'] as const;
const REGULAR = ORDERS.filter((o) => o.kind === 'regulier');
const HARD = ORDERS.filter((o) => o.kind !== 'regulier');
const orderOf = (verb: string): Order => {
  const o = ORDERS.find((x) => x.verb === verb);
  if (!o) throw new Error(`consigne inconnue : ${verb}`);
  return o;
};

/** Traductions possibles d'une consigne : la bonne, le nombre inversé, le verbe voisin. */
function consigneChoice(rng: Rng, o: Order, who: Who): QuestionDraft {
  const foil = orderOf(o.foil);
  const other: Who = who === 'tu' ? 'vos' : 'tu';
  const right = frOf(o, who);
  const { answer, traps } = options(rng, `${right}.`, [
    [`${frSwitch(o, who)}.`, `Regarde la fin du verbe : ${whoWhy(who)}`],
    [`${frOf(foil, who)}.`, `Cette phrase traduit « ${shout(foil, who)} » : ce n’est pas la consigne entendue.`],
    [
      `${frOf(foil, other)}.`,
      `Cette phrase traduit « ${shout(foil, other)} » : le verbe et le nombre de personnes sont à revoir.`,
    ],
  ]);
  return {
    prompt: `La professeure dit : « ${shout(o, who)} » Choisis ce qu’elle demande.`,
    answer,
    traps,
    hint: 'Regarde la fin du verbe pour savoir à combien de personnes elle parle, puis cherche son sens.',
    steps: [
      `Regarde la fin de « ${formOf(o, who)} ». ${whoWhy(who)}`,
      `Cherche le verbe : « ${formOf(o, who)} » vient de « ${o.verb} » (${o.frInf}).`,
      `Choisis la phrase française avec « ${who === 'tu' ? 'tu' : 'vous'} » et le complément « ${o.obj} ».`,
      answerStep(`${right}.`),
    ],
  };
}

function consigneQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const who: Who = rng.pick(['tu', 'vos']);
    const o = rng.pick(REGULAR);
    const others = rng.shuffle(
      ORDERS.filter(
        (x) =>
          x.kind === 'regulier' &&
          x.verb !== o.verb &&
          frObject(x.frTu) !== frObject(o.frTu) &&
          frVerb(x.frTu) !== frVerb(o.frTu),
      ),
    );
    const { answer, traps } = options(
      rng,
      `${frOf(o, who)}.`,
      others.slice(0, 2).map((x) => [`${frOf(x, who)}.`, `Cette consigne se dit « ${shout(x, who)} »`] as const),
    );
    return {
      prompt: `La professeure dit : « ${shout(o, who)} » Choisis ce qu’elle demande.`,
      answer,
      traps,
      hint: 'Cherche le verbe, puis le mot qui le suit : ils disent ce qu’il faut faire.',
      steps: [
        `Repère le premier mot : « ${formOf(o, who)} ».`,
        `Cherche son verbe : il vient de « ${o.verb} » (${o.frInf}).`,
        `Regarde le reste de la phrase : « ${o.obj} ».`,
        answerStep(`${frOf(o, who)}.`),
      ],
    };
  }
  if (level === 2) {
    const who: Who = rng.pick(['tu', 'vos']);
    const pool = ORDERS.filter((o) => o.kind !== 'irregulier');
    if (rng.int(0, 2) === 0) {
      const picked: Order[] = [];
      for (const o of rng.shuffle(pool))
        if (picked.every((p) => frVerb(p.frTu) !== frVerb(o.frTu) && p.obj !== o.obj)) picked.push(o);
      const three = picked.slice(0, 3);
      return {
        prompt: `Associe chaque consigne de la professeure à sa traduction (elle parle à ${who === 'tu' ? 'un seul élève' : 'toute la classe'}) : ${three.map((o) => shout(o, who)).join(' ')}`,
        answer: matching(
          rng,
          three.map((o) => [shout(o, who), `${frOf(o, who)}.`] as const),
        ),
        hint: 'Cherche d’abord le verbe de chaque consigne, puis lis le mot qui le suit.',
        steps: [
          `Regarde la fin de chaque verbe. ${whoWhy(who)}`,
          'Cherche le sens de chaque verbe, puis associe-le à sa phrase.',
          answerStep(three.map((o) => `${formOf(o, who)} = ${frVerb(frOf(o, who))}`).join(' ; ')),
        ],
      };
    }
    return consigneChoice(rng, rng.pick(pool), who);
  }
  const who: Who = rng.pick(['tu', 'vos']);
  const o = level === 3 ? rng.pick(REGULAR) : rng.pick(HARD);
  const audience = who === 'tu' ? rng.pick(PUPILS) : 'toute la classe';
  const rightForm = formOf(o, who);
  const traps =
    who === 'tu'
      ? [
          { text: o.tuWrong, why: o.tuWhy },
          {
            text: o.vos,
            why: `« ${o.vos} » s’adresse à plusieurs personnes (« vosotros ») : ici, la professeure parle à ${audience}.`,
          },
        ]
      : [
          {
            text: o.verb,
            why: `L’infinitif « ${o.verb} » n’est pas un ordre à plusieurs : remplace le « r » final par « d ».`,
          },
          {
            text: o.tu,
            why: `« ${o.tu} » s’adresse à une seule personne (« tú ») : ici, la professeure parle à toute la classe.`,
          },
        ];
  const second =
    level === 3
      ? who === 'tu'
        ? `Écris la forme de « él » au présent : « ${o.tu} ».`
        : `Prends l’infinitif « ${o.verb} » et remplace le « r » final par « d » : « ${o.vos} ».`
      : o.kind === 'voyelle'
        ? who === 'tu'
          ? `Retiens que ce verbe change de voyelle : à « tú », on dit « ${o.tu} » (et non « ${o.tuWrong} »).`
          : `Pour « vosotros », la voyelle ne change pas : remplace le « r » de « ${o.verb} » par « d ».`
        : who === 'tu'
          ? `Retiens cette forme par cœur : « ${o.tu} » (et non « ${o.tuWrong} »).`
          : `À « vosotros », remplace le « r » de l’infinitif par « d » : « ${o.vos} ».`;
  return {
    prompt: `La professeure parle à ${audience} : « ${frOf(o, who)}. » Écris sa consigne en espagnol : « ___ ${o.obj}. » (verbe ${o.verb})`,
    answer: { kind: 'text', accepted: dotted(rightForm) },
    traps,
    hint:
      level === 3
        ? who === 'tu'
          ? 'Pour une seule personne, prends le verbe conjugué comme pour « él » au présent.'
          : 'Pour plusieurs personnes, regarde la fin de l’infinitif et change-la.'
        : who === 'tu'
          ? 'Pour une seule personne, pense à la forme qui ne suit pas la règle habituelle.'
          : 'Pour plusieurs personnes, la règle de l’infinitif en « -d » ne change pas.',
    steps: [
      `Cherche à qui parle la professeure : ${audience}, donc ${who === 'tu' ? 'une personne (« tú »)' : 'plusieurs personnes (« vosotros »)'}.`,
      second,
      answerStep(rightForm),
    ],
  };
}

function consigneDocument(rng: Rng): QuestionDraft {
  const four = rng.shuffle(ORDERS).slice(0, 4);
  const targets = rng.shuffle(PUPILS);
  const given = four.map((o, k) => {
    const who: Who = rng.int(0, 1) === 0 ? 'tu' : 'vos';
    return { o, who, label: who === 'tu' ? at(targets, k) : 'Todos' };
  });
  const lines = given.map((g, k) => `${k + 1}. ${g.label} : ${g.o.verb} ${g.o.obj}.`);
  const asked = rng
    .shuffle(given.map((g, k) => ({ g, k })))
    .slice(0, 3)
    .sort((a, b) => a.k - b.k);
  const items = asked.map(({ g, k }, i): DocItem => ({
    before: `${g.label}, `,
    after: ` ${g.o.obj}.${i === asked.length - 1 ? '' : ' '}`,
    accepted: dotted(formOf(g.o, g.who)),
    step: `Ligne ${k + 1} : regarde « ${g.label} » : ${g.who === 'tu' ? 'une personne, donc « tú »' : 'plusieurs personnes, donc « vosotros »'}. Écris « ${formOf(g.o, g.who)} ».`,
  }));
  return documentQuestion(
    'El plan de la profesora',
    lines,
    items,
    'Lis le plan de la professeure, puis écris les consignes qu’elle va dire à l’impératif.',
    'Regarde à qui elle parle : un prénom (une personne) ou « Todos » (plusieurs personnes).',
  );
}

function consignesQuestion(rng: Rng, level: Level): QuestionDraft {
  return level === 5 ? consigneDocument(rng) : consigneQuestion(rng, level);
}

// ——— 3. Repères culturels : pays hispanophones et capitales ———

const countryLabel = (c: Country) => `${c.name} (${c.fr})`;
const sameGroup = (c: Country) => COUNTRIES.filter((x) => x.id !== c.id && x.continent === 'Amérique');
const capitalWhy = (c: Country) => `« ${c.capital} » est la capitale ${c.frDe}.`;
const countryWhy = (c: Country) => `${cap(c.fr)} a pour capitale « ${c.capital} » : ce n’est pas le pays demandé.`;
const capitalsOf = (c: Country) => unique([c.capital, ...c.capitalAlt, c.capitalFr]);
const namesOf = (c: Country) => unique([c.name, ...c.nameAlt, c.fr.replace(/^(le |la |l’)/, '')]);
const TEXT_COUNTRIES = COUNTRIES.filter((c) => c.textOk);

function culturelsQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const c = rng.pick(COUNTRIES);
    if (rng.int(0, 2) === 0) {
      const rightCont = c.continent === 'Europe' ? 'Europe' : 'Amérique';
      const { answer, traps } = options(
        rng,
        rightCont,
        ['Europe', 'Amérique', 'Asie']
          .filter((x) => x !== rightCont)
          .map((x) => [x, `${c.fr} se trouve en ${rightCont}, pas en ${x}.`] as const),
      );
      return {
        prompt: `Choisis le continent où se trouve ${c.fr}, un pays où l’on parle espagnol.`,
        answer,
        traps,
        hint: 'Pense aux pays où l’on parle espagnol : un seul est en Europe.',
        steps: [
          `Repère le pays : ${c.fr}${c.fr === c.name ? '' : `, en espagnol « ${c.name} »`}.`,
          'Retiens que l’espagnol se parle en Europe (Espagne) et en Amérique.',
          answerStep(rightCont),
        ],
      };
    }
    const others = rng.shuffle(COUNTRIES.filter((x) => x.id !== c.id && x.capital !== c.capital));
    const { answer, traps } = options(
      rng,
      c.capital,
      others.slice(0, 2).map((x) => [x.capital, capitalWhy(x)] as const),
    );
    return {
      prompt: `Choisis la capitale ${c.frDe}.`,
      answer,
      traps,
      hint: 'Cherche une ville dont le nom te dit quelque chose avec ce pays.',
      steps: [
        `Repère le pays : ${c.fr}${c.fr === c.name ? '' : `, en espagnol « ${c.name} »`}.`,
        'Passe en revue les trois villes proposées.',
        answerStep(c.capital),
      ],
    };
  }
  if (level === 2) {
    if (rng.int(0, 1) === 0) {
      const c = rng.pick(COUNTRIES);
      const near = rng.shuffle(sameGroup(c)).slice(0, 3);
      const { answer, traps } = options(
        rng,
        countryLabel(c),
        near.map((x) => [countryLabel(x), countryWhy(x)] as const),
      );
      return {
        prompt: `Choisis le pays dont « ${c.capital} » est la capitale.`,
        answer,
        traps,
        hint: 'Élimine les pays dont tu connais déjà la capitale.',
        steps: [
          `Repère la ville : « ${c.capital} ».`,
          'Élimine les pays dont la capitale est une autre ville.',
          answerStep(countryLabel(c)),
        ],
      };
    }
    const three = rng.shuffle(COUNTRIES).slice(0, 3);
    return {
      prompt: `Associe chaque pays à sa capitale : ${three.map((c) => c.name).join(', ')}.`,
      answer: matching(
        rng,
        three.map((c) => [c.name, c.capital] as const),
      ),
      hint: 'Commence par le pays dont tu es le plus sûr.',
      steps: [
        'Lis les trois pays, puis les trois villes.',
        'Associe d’abord la paire dont tu es sûr, puis les suivantes.',
        answerStep(three.map((c) => `${c.name} = ${c.capital}`).join(' ; ')),
      ],
    };
  }
  if (level === 3) {
    const c = rng.pick(TEXT_COUNTRIES);
    const others = rng.shuffle(TEXT_COUNTRIES.filter((x) => x.id !== c.id)).slice(0, 2);
    return {
      prompt: `Écris la capitale ${c.frDe}, en espagnol.`,
      answer: { kind: 'text', accepted: unique(capitalsOf(c).flatMap((x) => dotted(x))) },
      traps: others.map((x) => ({ text: x.capital, why: capitalWhy(x) })),
      hint: 'Pense à ce que tu as retenu : une capitale a souvent un nom bien reconnaissable.',
      steps: [
        `Repère le pays : ${c.fr}${c.fr === c.name ? '' : `, en espagnol « ${c.name} »`}.`,
        'Rappelle-toi les capitales vues dans les questions précédentes.',
        answerStep(c.capital),
      ],
    };
  }
  if (level === 4) {
    // « Ciudad de México » donnerait la réponse (« México ») dans l'énoncé : ce pays est exclu ici.
    const c = rng.pick(TEXT_COUNTRIES);
    const others = rng
      .shuffle(COUNTRIES.filter((x) => x.id !== c.id && !namesOf(x).some((n) => namesOf(c).includes(n))))
      .slice(0, 2);
    return {
      prompt: `Écris le nom du pays dont « ${c.capital} » est la capitale.`,
      answer: { kind: 'text', accepted: unique(namesOf(c).flatMap((x) => dotted(x))) },
      traps: others.map((x) => ({
        text: x.name,
        why: `${cap(x.fr)} a pour capitale « ${x.capital} », pas « ${c.capital} ».`,
      })),
      hint: 'Pars de la ville et cherche le pays où elle se trouve.',
      steps: [
        `Repère la ville : « ${c.capital} ».`,
        'Cherche le pays dont elle est la capitale, en espagnol ou en français.',
        answerStep(c.name),
      ],
    };
  }
  return culturelsDocument(rng);
}

function culturelsDocument(rng: Rng): QuestionDraft {
  if (rng.int(0, 1) === 0) {
    // « Ciudad de México » contient la réponse (« México ») : ce pays est exclu de l'itinéraire.
    const three = rng.shuffle(TEXT_COUNTRIES).slice(0, 3);
    const lines = [
      `Primero, Ana llega a ${at(three, 0).capital}.`,
      `Después, viaja a ${at(three, 1).capital}.`,
      `Al final, vuela a ${at(three, 2).capital}.`,
    ];
    const labels = ['Étape 1 : le pays est ', 'Étape 2 : le pays est ', 'Étape 3 : le pays est '];
    return documentQuestion(
      'El viaje de Ana',
      lines,
      three.map((c, k): DocItem => ({
        before: at(labels, k),
        after: k === 2 ? '.' : '. ',
        accepted: unique(namesOf(c).flatMap((x) => dotted(x))),
        step: `Ligne ${k + 1} : retiens que « ${c.capital} » est la capitale ${c.frDe}.`,
      })),
      'Lis l’itinéraire d’Ana, puis écris le pays de chaque étape.',
      'Pour chaque ligne, pars de la ville et cherche son pays.',
    );
  }
  const three = rng.shuffle(TEXT_COUNTRIES).slice(0, 3);
  const lines = [
    `Marta prefiere ${at(three, 0).name}.`,
    `Hugo sueña con ${at(three, 1).name}.`,
    `Lucía quiere ir a ${at(three, 2).name}.`,
  ];
  const labels = ['Capitale du pays de Marta : ', 'Capitale du pays de Hugo : ', 'Capitale du pays de Lucía : '];
  return documentQuestion(
    'Los países de los amigos',
    lines,
    three.map((c, k): DocItem => ({
      before: at(labels, k),
      after: k === 2 ? '.' : '. ',
      accepted: unique(capitalsOf(c).flatMap((x) => dotted(x))),
      step: `Ligne ${k + 1} : retiens que la capitale ${c.frDe} est « ${c.capital} ».`,
    })),
    'Lis le document, puis écris la capitale de chaque pays cité.',
    'Pour chaque ligne, repère le pays, puis cherche sa capitale.',
  );
}

// ——— Notions ———

interface Spec {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sources: readonly string[];
  readonly sens: readonly Sens[];
  readonly generate: (rng: Rng, level: Level) => QuestionDraft;
}
const skill = ({ id, title, memo, detail, sources, sens, generate }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version: 1,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: ['espagnol-college-2025', 'lv-college-2025', ...sources],
  },
  sens,
  generate,
});

const nombresEntendus = skill({
  id: 'e5-nombres-entendus',
  title: 'Nombres entendus : prix, âges, numéros',
  memo: [
    'Écoute la fin du mot : « -ce » (trece, 13) n’est pas « -nta » (treinta, 30), et « dieci- » annonce 16 à 19.',
    'Un **nombre composé** s’additionne (cuarenta y ocho = 40 + 8) ; devant un nom masculin, « uno » devient « un ».',
    'Un numéro de téléphone se dicte par deux chiffres : « setenta y ocho, quince » = 78 15.',
  ],
  detail: 'Comprendre des nombres de zéro à cent (prix, âges, numéros de téléphone).',
  sources: ['rae-dpd-cardinales'],
  sens: [
    {
      type: 'usage',
      text: 'Tu peux noter un numéro de téléphone dicté en espagnol : « Apunta : cero, seis… »',
      source: 'espagnol-college-2025',
      citation: 'Épeler des mots, donner des numéros de téléphone.',
    },
  ],
  generate: nombresQuestion,
});

const consignes = skill({
  id: 'e5-consignes',
  title: 'Les consignes de classe',
  memo: [
    'Une consigne est un ordre à l’**impératif** : « Abre el libro » à une personne (« tú »), « Abrid el libro » à plusieurs (« vosotros »).',
    'Pour « tú », prends la forme de « él » au présent (habla) ; pour « vosotros », remplace le « r » de l’infinitif par « d » (hablad).',
    'Certains verbes changent de voyelle (pedir → pide) ou sont irréguliers (tener → ten) : retiens-les par cœur.',
  ],
  detail: 'Comprendre des consignes courantes à l’impératif, à la 2e personne du singulier et du pluriel.',
  sources: ['rae-dpd-modelos-conjugacion'],
  sens: [
    {
      type: 'usage',
      text: 'Comprendre « Abrid los libros » ou « Escuchad atentamente », c’est suivre une consigne de classe en espagnol.',
      source: 'espagnol-college-2025',
      citation: 'Abrid los libros. / Escuchad atentamente.',
    },
  ],
  generate: consignesQuestion,
});

const reperesCulturels = skill({
  id: 'e5-reperes-culturels',
  title: 'Repères culturels : pays hispanophones et capitales',
  memo: [
    'Un pays **hispanophone** est un pays où l’on parle espagnol : España en Europe, et de nombreux pays d’Amérique (México, Cuba, Chile…).',
    'Chaque pays a sa **capitale** : España → Madrid, Argentina → Buenos Aires.',
    'Ne confonds pas le pays et sa capitale : « México » est le pays, « Ciudad de México » est sa capitale.',
  ],
  detail: 'Repères culturels : l’espagnol dans le monde, les pays hispanophones et leurs capitales.',
  sources: ['rae-dpd-paises-capitales'],
  sens: [
    {
      type: 'savais-tu',
      text: 'L’espagnol est la deuxième langue maternelle au monde, avec près de 500 millions de personnes.',
      source: 'espagnol-college-2025',
      citation:
        'L’espagnol est la deuxième langue maternelle au monde en termes de locuteurs avec près de 500 millions de personnes.',
    },
  ],
  generate: culturelsQuestion,
});

export const ECOUTER_COMPRENDRE_SKILLS: readonly Skill[] = [nombresEntendus, consignes, reperesCulturels];

export const ECOUTER_COMPRENDRE_CHAPTER: Chapter = {
  id: 'e5-ecouter-comprendre',
  subject: 'espagnol',
  grade: '5e',
  domain: 'langue',
  title: 'Écouter et comprendre',
  skills: ECOUTER_COMPRENDRE_SKILLS,
};
