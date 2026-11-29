import type { Chapter, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { at, shuffledOther, some } from './temps.ts';
import {
  ALL_COLOURS,
  ARTICLE_TRICKY,
  ARTICLE_WORDS,
  NATURAL_COLOURS,
  NOUNS,
  SHOWN,
  SIZES,
  THINGS,
  type Adjective,
  type ArticleWord,
  type Noun,
  type PluralRule,
  type Thing,
} from './groupe-nominal-faits.ts';

/**
 * Anglais CM2 — « Le groupe nominal » (lot an-cm2-01, docs/adr/0034). Programme : cycle 3, langues vivantes,
 * grammaire du groupe nominal (nombre, articles, démonstratifs, place et accord de l'adjectif). Le programme
 * de 2026 ne s'applique au CM2 qu'à la rentrée 2027. Règles et mots : British Council (voir
 * groupe-nominal-faits.ts : chaque fait y porte sa source et sa citation).
 */
const PROGRAMME = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), langues vivantes';
const source = (detail: string) => `${PROGRAMME} — le groupe nominal. ${detail}`;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Réponses avec ou sans point final. */
const full = (forms: readonly string[]) => forms.flatMap((f) => [f, `${f}.`]);
const KIDS = ['Emir', 'Ana', 'Yuna', 'Paul'];

// ——— 1. Le pluriel des noms ———
const RULES: Readonly<Record<PluralRule, string>> = {
  s: 'En général, on ajoute -s (voyelle + y aussi).',
  es: 'Après -s, -ch, -sh, -ss, -x ou -o, on ajoute -es.',
  ies: 'Consonne + y : le y s’en va et on écrit -ies.',
  irregulier: 'C’est un pluriel irrégulier : le mot change, il faut le connaître.',
};
const NO_APOSTROPHE = 'L’apostrophe ne sert pas à faire un pluriel.';
const whyWrong = (n: Noun, w: string) => (w.includes('’') ? NO_APOSTROPHE : RULES[n.rule]);
const byRule = (...rules: PluralRule[]) => NOUNS.filter((n) => rules.includes(n.rule));
/** Noms demandés en saisie : « person » est écarté (voir les données). */
const WRITABLE = NOUNS.filter((n) => n.one !== 'person');

/** Ce qu’il faut faire à la fin du mot, selon la règle. */
const ending = (n: Noun) => {
  if (n.rule === 'es') return `ajoute -es après -${/(ss|ch|sh|x|o)$/.exec(n.one)?.[1] ?? ''}`;
  if (n.rule === 'ies') return 'remplace le y par -ies';
  if (n.rule === 'irregulier') return 'ce mot change, retiens-le';
  return /[aeiou]y$/.test(n.one) ? 'garde le y et ajoute -s' : 'ajoute -s à la fin';
};
const LOOK: Readonly<Record<Exclude<PluralRule, 'irregulier'>, string>> = {
  s: 'Regarde la fin du mot.',
  es: 'Repère les dernières lettres du mot.',
  ies: 'Repère la consonne juste devant le y.',
};
const pluralSteps = (n: Noun, verb: 'Choisis' | 'Écris') => [
  `Lis « ${n.one} » (${n.fr}). Imagine-en plusieurs.`,
  n.rule === 'irregulier'
    ? 'Retiens : ce mot est irrégulier. Il change au pluriel.'
    : `${/[aeiou]y$/.test(n.one) ? 'Repère la voyelle juste devant le y.' : LOOK[n.rule]} Ensuite, ${ending(n)}.`,
  `${verb} **${n.many}**.`,
];

const pluralTraps = (n: Noun) => [
  { text: n.one, why: 'C’est le singulier : une seule chose. Il en faut plusieurs.' },
  ...n.wrong.map((w) => ({ text: w, why: whyWrong(n, w) })),
];

function pluralChoice(rng: Rng, n: Noun, count: 3 | 4): QuestionDraft {
  const wrong = [
    { label: n.one, why: 'C’est le singulier : une seule chose.' },
    ...n.wrong.slice(0, count - 2).map((w) => ({ label: w, why: whyWrong(n, w) })),
  ];
  const { answer, traps } = choice(rng, n.many, wrong);
  return {
    prompt: `One ${n.one}, two … ? Choisis le pluriel de « ${n.one} » (${n.fr}).`,
    answer,
    traps,
    hint: 'Regarde les dernières lettres du mot. Que faut-il ajouter ?',
    steps: pluralSteps(n, 'Choisis'),
  };
}

function pluralLevel5(rng: Rng): QuestionDraft {
  const [a, b, c] = [
    rng.pick(byRule('es').filter((n) => n.one !== 'wish')),
    rng.pick(byRule('ies').filter((n) => n.one === 'party' || n.one === 'lady')),
    rng.pick(byRule('irregulier').filter((n) => n.one === 'child' || n.one === 'man' || n.one === 'woman')),
  ];
  const list = rng.shuffle([a, b, c]);
  const kid = rng.pick(KIDS);
  const [n, word] = rng.pick([
    [2, 'two'],
    [3, 'three'],
    [4, 'four'],
  ] as const);
  return {
    prompt: `${kid} décrit un dessin. Dans un 2e dessin, il y en a ${n} de chaque. Écris les mots au pluriel, dans l’ordre de la liste.`,
    figure: {
      kind: 'document',
      title: 'My picture',
      lines: [`In my picture, I can see:`, ...list.map((x) => `one ${x.one}`)],
      credit: 'Écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [`In picture two, I can see ${word} `, `, ${word} `, ` and ${word} `, '.'],
      blanks: list.map((x) => ({ mode: 'text' as const, accepted: [x.many] })),
    },
    hint: 'Un mot après l’autre : regarde sa fin. Certains mots changent complètement.',
    steps: [
      ...list.map((x) => `Regarde « ${x.one} » : ${ending(x)}.`),
      `Écris **${list.map((x) => x.many).join(', ')}**.`,
    ],
  };
}

const plural: Skill = {
  id: 'acm2-pluriel',
  title: 'Le pluriel des noms',
  levels: 5,
  version: 3,
  lesson: {
    memo: [
      'Au **pluriel**, ajoute en général -s, même après **voyelle** + y (boy → boys).',
      'Après -s, -ch, -sh, -x ou -o, ajoute -es (gas → gases).',
      '**Consonne** + y donne -ies (country → countries) ; les **irréguliers** changent (foot → feet).',
    ],
    source: source('Règles : British Council, LearnEnglish, « Count nouns ».'),
    sources: ['cycle3-2020', 'bc-count-nouns'],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'En anglais, certains pluriels changent le mot : « foot » (pied) devient « feet ».',
      source: 'bc-count-nouns',
      citation: 'Some common nouns have irregular plurals: man>men woman>women child>children person>people foot>feet',
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return pluralChoice(rng, rng.pick(byRule('s')), 3);
    if (level === 2) return pluralChoice(rng, rng.pick(byRule('es', 'ies')), 4);
    if (level === 3) {
      const n = rng.pick(byRule('s', 'es', 'ies'));
      return {
        prompt: `Écris le pluriel de « ${n.one} » (${n.fr}).`,
        answer: { kind: 'text', accepted: [n.many] },
        traps: pluralTraps(n),
        hint: 'Regarde la fin du mot : y, s, x, o, ch ou sh ?',
        steps: pluralSteps(n, 'Écris'),
      };
    }
    if (level === 4) {
      if (rng.int(0, 2) === 0) {
        // Au moins deux irréguliers parmi les cinq paires.
        const irregulars = some(rng, byRule('irregulier'), 2);
        const simple = rng.pick(byRule('s'));
        const withEs = rng.pick(byRule('es'));
        const withIes = rng.pick(byRule('ies'));
        const rows = rng.shuffle([...irregulars, simple, withEs, withIes]);
        const left = rows.map((n) => n.one);
        const right = shuffledOther(
          rng,
          rows.map((n) => n.many),
        );
        return {
          prompt: `Associe chaque nom à son pluriel : ${left.join(', ')}.`,
          answer: { kind: 'match', left, right, pairs: rows.map((n) => right.indexOf(n.many)) },
          hint: 'Commence par les mots qui gardent presque la même forme. Les autres suivront.',
          steps: [
            `Commence par « ${simple.one} » et « ${withEs.one} » : cherche -s ou -es.`,
            `Remplace le y de « ${withIes.one} » par -ies.`,
            `Retiens les mots qui changent : ${irregulars.map((n) => `${n.one} → ${n.many}`).join(', ')}.`,
            `Associe **${rows.map((n) => `${n.one} = ${n.many}`).join(' ; ')}**.`,
          ],
        };
      }
      const n = rng.pick(WRITABLE.filter((x) => x.rule === 'irregulier'));
      return {
        prompt: `Complète au pluriel : « I can see three … » (${n.one}).`,
        answer: { kind: 'text', accepted: [n.many] },
        traps: pluralTraps(n),
        hint: 'Ce mot suit-il la règle du -s ? Cherche s’il change de forme.',
        steps: pluralSteps(n, 'Écris'),
      };
    }
    return pluralLevel5(rng);
  },
};

// ——— 2. a, an, the ———
const SOUND: Readonly<Record<'a' | 'an', string>> = {
  a: '« a » va devant un son de consonne.',
  an: '« an » va devant un son de voyelle.',
};
const otherArticle = (x: 'a' | 'an') => (x === 'a' ? 'an' : 'a');
const soundOf = (x: 'a' | 'an') => (x === 'an' ? 'voyelle' : 'consonne');
const listen = (w: ArticleWord) => `Écoute le début de « ${w.word} » : son de ${soundOf(w.article)}.`;
/** Ce que l’élève écoute dans un cas qui piège. */
const trickyListen = (w: ArticleWord) => {
  if (w.word === 'hour') return 'Écoute : on n’entend pas le h. Retiens un son de voyelle.';
  if (w.word === 'university') return 'Écoute le début, comme « you ». Retiens un son de consonne.';
  return `Écoute son premier son : une ${soundOf(w.article)}.`;
};

const articles: Skill = {
  id: 'acm2-articles',
  title: 'a, an et the',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **article** se met avant le nom : la première fois, **a** ou **an** (« un », « une »).',
      'Écoute le son qui suit : a teacher (son de **consonne**), an idea (son de **voyelle**).',
      'Quand tu reparles de la chose, écris **the** : a bird → the bird.',
    ],
    source: source(
      'Règles : British Council, LearnEnglish Kids, « Articles » ; LearnEnglish, « The indefinite article ».',
    ),
    sources: ['cycle3-2020', 'bck-articles', 'bc-indefinite-article', 'bc-count-nouns'],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'En anglais, on choisit « a » ou « an » selon le son, pas selon l’écriture.',
      source: 'bc-indefinite-article',
      citation: 'Note that the choice of a or an depends on sound, not spelling.',
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) {
      const w = rng.pick(ARTICLE_WORDS);
      const { answer, traps } = choice(rng, w.article, [
        { label: otherArticle(w.article), why: SOUND[w.article] },
        { label: 'two', why: '« two » veut dire « deux » : il faudrait plusieurs choses.' },
      ]);
      return {
        prompt: `Il y en a un seul. Complète : « I’ve got … ${w.word}. » (${w.fr})`,
        answer,
        traps,
        hint: 'Dis le mot à voix haute. Quel est le tout premier son ?',
        steps: [listen(w), `Retiens : ${SOUND[w.article]}`, `Choisis **${w.article} ${w.word}**.`],
      };
    }
    if (level === 2) {
      const w = rng.pick(ARTICLE_WORDS);
      const bad = otherArticle(w.article);
      const many = `${w.word}${w.word === 'sandwich' ? 'es' : 's'}`;
      const { answer, traps } = choice(rng, `${w.article} ${w.word}`, [
        { label: `${bad} ${w.word}`, why: SOUND[w.article] },
        { label: `${w.article} ${many}`, why: 'Pas de a ni de an devant un nom au pluriel.' },
        { label: `${bad} ${many}`, why: 'Pas de a ni de an devant un nom au pluriel.' },
      ]);
      return {
        prompt: `Quel groupe de mots est juste pour dire « ${w.fr} » ?`,
        answer,
        traps,
        hint: 'Une seule chose : le nom a-t-il un s ? Puis écoute son premier son.',
        steps: ['Compte : une seule chose. Garde le nom sans s.', listen(w), `Choisis **${w.article} ${w.word}**.`],
      };
    }
    if (level === 3) {
      const x = rng.pick(ARTICLE_WORDS.filter((w) => w.article === 'a'));
      const y = rng.pick(ARTICLE_WORDS.filter((w) => w.article === 'an'));
      const [first, second] = rng.shuffle([x, y]) as [typeof x, typeof y];
      return {
        prompt: `Écris « a » ou « an » dans chaque trou : « I can see … ${first.word} and … ${second.word}. »`,
        answer: {
          kind: 'cloze',
          parts: ['I can see ', ` ${first.word} and `, ` ${second.word}.`],
          blanks: [first, second].map((w) => ({ mode: 'text' as const, accepted: [w.article] })),
        },
        hint: 'Pour chaque trou, dis le mot qui suit. Commence-t-il par un son de voyelle ?',
        steps: [
          listen(first),
          listen(second),
          `Écris **${first.article}** devant « ${first.word} », **${second.article}** devant « ${second.word} ».`,
        ],
      };
    }
    if (level === 4) {
      const w = rng.pick(ARTICLE_TRICKY);
      return {
        prompt: `Écris « a » ou « an » : « … ${w.word} » (${w.fr}).`,
        answer: { kind: 'text', accepted: full([w.article, `${w.article} ${w.word}`]) },
        traps: [
          { text: otherArticle(w.article), why: w.why },
          { text: `${otherArticle(w.article)} ${w.word}`, why: w.why },
          { text: 'the', why: '« the » veut dire « le » ou « la ». Ici, on demande « a » ou « an ».' },
        ],
        hint: 'Écoute le premier son juste après le trou. La première lettre peut te tromper.',
        steps: [
          `Regarde le mot juste après le trou : « ${w.word.split(' ')[0] ?? ''} ».`,
          trickyListen(w),
          `Écris **${w.article}** : « ${w.article} ${w.word} ».`,
        ],
      };
    }
    const x = rng.pick(ARTICLE_WORDS.filter((w) => w.article === 'a'));
    const y = rng.pick(ARTICLE_WORDS.filter((w) => w.article === 'an'));
    const [first, second] = rng.shuffle([x, y]) as [typeof x, typeof y];
    const back = rng.pick([first, second]);
    const colour = rng.pick(['blue', 'red', 'green', 'black']);
    const kid = rng.pick(KIDS);
    return {
      prompt: `${kid} montre son dessin pour la première fois (${first.fr}, ${second.fr}), puis reparle d’une chose. Écris « a », « an » ou « the ».`,
      answer: {
        kind: 'cloze',
        parts: ['In my picture, I’ve got ', ` ${first.word} and `, ` ${second.word}. `, ` ${back.word} is ${colour}.`],
        blanks: [
          { mode: 'text', accepted: [first.article] },
          { mode: 'text', accepted: [second.article] },
          { mode: 'text', accepted: ['the'] },
        ],
      },
      hint: 'La première fois ou la deuxième fois ? Regarde si le mot a déjà été dit.',
      steps: [
        'Repère les choses dites la première fois : utilise « a » ou « an ».',
        `Écoute le début : « ${first.word} », ${soundOf(first.article)} ; « ${second.word} », ${soundOf(second.article)}.`,
        `Repère « ${back.word} » : on en reparle, donc utilise « the ».`,
        `Écris **${first.article}, ${second.article}, The**.`,
      ],
    };
  },
};

// ——— 3. this / that ———
type Demonstrative = 'this' | 'that' | 'these' | 'those';
const demonstrative = (near: boolean, one: boolean): Demonstrative =>
  near ? (one ? 'this' : 'these') : one ? 'that' : 'those';
const MEANING: Readonly<Record<Demonstrative, string>> = {
  this: '« this » : une seule chose, près de toi.',
  these: '« these » : plusieurs choses, près de toi.',
  that: '« that » : une seule chose, loin de toi.',
  those: '« those » : plusieurs choses, loin de toi.',
};
const ALL_DEMONSTRATIVES: readonly Demonstrative[] = ['this', 'that', 'these', 'those'];
const mistake = (given: Demonstrative, right: Demonstrative) =>
  `${MEANING[given]} Ici, il faut un autre mot : ${
    (given === 'this' || given === 'these') !== (right === 'this' || right === 'these')
      ? 'regarde la distance.'
      : 'compte les choses.'
  }`;
const demonstrativeTraps = (right: Demonstrative) =>
  ALL_DEMONSTRATIVES.filter((d) => d !== right).map((d) => ({ text: d, why: mistake(d, right) }));

function demonstrativeChoice(rng: Rng, level: 1 | 2): QuestionDraft {
  const s = rng.pick(SHOWN.slice(0, 6));
  const near = rng.int(0, 1) === 0;
  const one = level === 1 ? true : rng.int(0, 1) === 0;
  const right = demonstrative(near, one);
  const wrong: readonly Demonstrative[] =
    level === 1 ? [near ? 'that' : 'this', near ? 'those' : 'these'] : ALL_DEMONSTRATIVES.filter((d) => d !== right);
  const { answer, traps } = choice(
    rng,
    cap(right),
    wrong.map((d) => ({ label: cap(d), why: mistake(d, right) })),
  );
  const thing = one ? s.one : s.many;
  const where = near ? 'here' : 'over there';
  return {
    prompt: `Complète : « … ${thing} ${where} ${one ? 'is' : 'are'} mine. » (here = ici, over there = là-bas)`,
    answer,
    traps,
    hint: 'Pose-toi deux questions : près ou loin ? Une seule chose ou plusieurs ?',
    steps: [
      `Repère « ${where} » : c’est ${near ? 'près' : 'loin'}.`,
      `Compte avec « ${thing} » : ${one ? 'une seule chose' : 'plusieurs choses'}.`,
      `Choisis **${cap(right)}** : « ${cap(right)} ${thing} ».`,
    ],
  };
}

function demonstrativeCloze(rng: Rng): QuestionDraft {
  const [a, b] = some(rng, SHOWN.slice(0, 6), 2) as [(typeof SHOWN)[number], (typeof SHOWN)[number]];
  const nearFirst = rng.int(0, 1) === 0;
  const [x, y]: readonly Demonstrative[] = nearFirst ? ['this', 'that'] : ['that', 'this'];
  const place = (near: boolean) => (near ? 'here' : 'over there');
  return {
    prompt: `Écris « this » ou « that » : « … ${a.one} ${place(nearFirst)} is mine. … ${b.one} ${place(!nearFirst)} is yours. »`,
    answer: {
      kind: 'cloze',
      parts: ['', ` ${a.one} ${place(nearFirst)} is mine. `, ` ${b.one} ${place(!nearFirst)} is yours.`],
      blanks: [
        { mode: 'text', accepted: [x ?? 'this'] },
        { mode: 'text', accepted: [y ?? 'that'] },
      ],
    },
    hint: '« here » veut dire « ici ». « over there » veut dire « là-bas ».',
    steps: [
      `Repère « ${place(nearFirst)} » après « ${a.one} » : c’est ${nearFirst ? 'près' : 'loin'}, utilise « ${x ?? ''} ».`,
      `Repère « ${place(!nearFirst)} » après « ${b.one} » : c’est ${nearFirst ? 'loin' : 'près'}, utilise « ${y ?? ''} ».`,
      `Écris **${cap(x ?? '')}, ${cap(y ?? '')}**.`,
    ],
  };
}

function demonstrativeWrite(rng: Rng): QuestionDraft {
  const near = rng.int(0, 1) === 0;
  const noun = rng.pick(NOUNS.filter((n) => ['child', 'man', 'woman', 'foot', 'box', 'watch', 'lady'].includes(n.one)));
  const one = rng.int(0, 2) === 0;
  const right = demonstrative(near, one);
  const thing = one ? noun.one : noun.many;
  return {
    prompt: `Écris le démonstratif : « Look at … ${thing} ${near ? 'here' : 'over there'}. »`,
    answer: { kind: 'text', accepted: [right] },
    traps: demonstrativeTraps(right),
    hint: 'Le nom est-il au singulier ou au pluriel ? Attention aux pluriels sans s. Puis : près ou loin ?',
    steps: [
      `Regarde « ${thing} » : le nom est au ${one ? 'singulier' : 'pluriel'}.`,
      `Repère « ${near ? 'here' : 'over there'} » : c’est ${near ? 'près' : 'loin'}.`,
      `Écris **${right}** : « ${right} ${thing} ».`,
    ],
  };
}

const amount = (one: boolean) => (one ? 'une seule chose' : 'deux choses');

function demonstrativeScene(rng: Rng): QuestionDraft {
  const [held, far] = some(rng, SHOWN.slice(0, 6), 2) as [(typeof SHOWN)[number], (typeof SHOWN)[number]];
  const kid = rng.pick(KIDS);
  const heldOne = rng.int(0, 1) === 0;
  const farOne = rng.int(0, 1) === 0;
  const x = demonstrative(true, heldOne);
  const y = demonstrative(false, farOne);
  const heldWord = heldOne ? held.one : held.many;
  const farWord = farOne ? far.one : far.many;
  const article = /^[aeiou]/.test(far.one) ? 'an' : 'a';
  const heldLine = `There ${heldOne ? `is a ${held.one}` : `are two ${held.many}`} right next to ${kid}.`;
  const farLine = `There ${farOne ? `is ${article} ${far.one}` : `are two ${far.many}`} at the end of the garden, far from ${kid}.`;
  return {
    prompt: `Lis la scène. ${kid} montre les objets et parle. Complète avec this, that, these ou those.`,
    figure: {
      kind: 'document',
      title: 'In the garden',
      lines: [heldLine, farLine],
      credit: 'Écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [
        'Look! ',
        ` ${heldWord} ${heldOne ? 'is' : 'are'} new, and `,
        ` ${farWord} ${farOne ? 'is' : 'are'} old.`,
      ],
      blanks: [
        { mode: 'text', accepted: [x] },
        { mode: 'text', accepted: [y] },
      ],
    },
    hint: '« next to » = à côté de, « far from » = loin de. Pour chaque trou : près ou loin ? une ou plusieurs ?',
    steps: [
      `Repère « ${heldWord} » : tout près, ${amount(heldOne)}. Utilise « ${x} ».`,
      `Repère « ${farWord} » : loin, ${amount(farOne)}. Utilise « ${y} ».`,
      `Écris **${cap(x)}, ${y}**.`,
    ],
  };
}

const thisThat: Skill = {
  id: 'acm2-this-that',
  title: 'this et that',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **démonstratif** montre : **this** pour une chose près, **that** pour une chose loin.',
      'Au pluriel, utilise **these** (près) et **those** (loin).',
      'Regarde : that house over there (cette maison là-bas).',
    ],
    source: source(
      'Règles : British Council, LearnEnglish Kids, « This, that, these, those » ; LearnEnglish, « Demonstratives ».',
    ),
    sources: ['cycle3-2020', 'bck-this-that', 'bc-demonstratives'],
  },
  sens: [
    {
      type: 'usage',
      text: '« This » et « these » t’aident à parler de ce qui est près de toi.',
      source: 'bck-this-that',
      citation: 'We can use this and these to talk about things near us.',
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1 || level === 2) return demonstrativeChoice(rng, level);
    if (level === 3) return demonstrativeCloze(rng);
    if (level === 4) return demonstrativeWrite(rng);
    return demonstrativeScene(rng);
  },
};

// ——— 4. L'adjectif avant le nom ———
interface Group {
  readonly thing: Thing;
  readonly size: Adjective;
  readonly colour: Adjective;
}
const drawGroup = (rng: Rng): Group => {
  const thing = rng.pick(THINGS);
  return { thing, size: rng.pick(SIZES), colour: rng.pick(thing.animal ? NATURAL_COLOURS : ALL_COLOURS) };
};
const frForm = (a: Adjective, t: Thing, many: boolean) => a.fr[(many ? 2 : 0) + (t.feminine ? 1 : 0)] ?? a.fr[0];
/** « un grand sac », « 3 chats noirs » : en français, la taille précède le nom et la couleur le suit. */
const frGroup = (a: Adjective, t: Thing, count?: number) => {
  const many = count !== undefined;
  const det = many ? String(count) : t.feminine ? 'une' : 'un';
  const noun = many ? t.frMany : t.fr;
  const form = frForm(a, t, many);
  return SIZES.includes(a) ? `${det} ${form} ${noun}` : `${det} ${noun} ${form}`;
};
const NUMBERS = [
  [2, 'two'],
  [3, 'three'],
  [4, 'four'],
  [5, 'five'],
] as const;
const BEFORE = 'En anglais, l’adjectif se place avant le nom.';
const NO_S = 'Un adjectif anglais ne prend jamais de s.';
const SIZE_FIRST = 'La taille se place avant la couleur.';
const colourForms = (c: Adjective) => [c.en, ...(c.alt ? [c.alt] : [])];
/** « small » se traduit aussi par « little ». */
const sizeForms = (s: Adjective) => (s.en === 'small' ? [s.en, 'little'] : [s.en]);
/** En traduction depuis le français, « grand » peut aussi se dire « large ». */
const translatedSizeForms = (s: Adjective) => (s.en === 'big' ? [s.en, 'large'] : sizeForms(s));
/** « two small black cats » (ou « 2 … »), avec la virgule et l'orthographe américaine acceptées. */
const bigForms = ([n, word]: (typeof NUMBERS)[number], g: Group, sizes: readonly string[] = sizeForms(g.size)) =>
  full(
    [word, String(n)].flatMap((number) =>
      sizes.flatMap((s) =>
        colourForms(g.colour).flatMap((c) => [
          `${number} ${s} ${c} ${g.thing.many}`,
          `${number} ${s}, ${c} ${g.thing.many}`,
        ]),
      ),
    ),
  );
const groupTraps = (number: string, g: Group) => {
  const { size, colour, thing } = g;
  return [
    { text: `${number} ${thing.many} ${size.en} ${colour.en}`, why: BEFORE },
    { text: `${number} ${colour.en} ${size.en} ${thing.many}`, why: SIZE_FIRST },
    { text: `${number} ${size.en} ${colour.en}s ${thing.many}`, why: NO_S },
    { text: `${number} ${size.en}s ${colour.en} ${thing.many}`, why: NO_S },
    {
      text: `${number} ${size.en} ${colour.en} ${thing.one}`,
      why: 'Il y en a plusieurs : le nom doit être au pluriel.',
    },
  ];
};

function adjectiveLevel1(rng: Rng): QuestionDraft {
  const { thing, colour } = drawGroup(rng);
  const good = `a ${colour.en} ${thing.one}`;
  const { answer, traps } = choice(rng, good, [
    { label: `a ${thing.one} ${colour.en}`, why: BEFORE },
    { label: `${colour.en} a ${thing.one}`, why: '« a » se place tout au début du groupe.' },
  ]);
  const fr = frGroup(colour, thing);
  return {
    prompt: `Comment dit-on « ${fr} » en anglais ?`,
    answer,
    traps,
    hint: 'Regarde la place de la couleur. En anglais, l’ordre change.',
    steps: [
      `Lis le groupe français : « ${fr} ».`,
      'Place « a » au début, puis la couleur avant le nom.',
      `Choisis **${good}**.`,
    ],
  };
}

function adjectiveLevel2(rng: Rng): QuestionDraft {
  const { thing, colour } = drawGroup(rng);
  const [n, number] = rng.pick(NUMBERS);
  const good = `${number} ${colour.en} ${thing.many}`;
  const { answer, traps } = choice(rng, good, [
    { label: `${number} ${thing.many} ${colour.en}`, why: BEFORE },
    { label: `${number} ${colour.en}s ${thing.many}`, why: NO_S },
    { label: `${number} ${colour.en} ${thing.one}`, why: 'Il y en a plusieurs : le nom prend la marque du pluriel.' },
  ]);
  return {
    prompt: `Quel groupe est juste pour « ${frGroup(colour, thing, n)} » ?`,
    answer,
    traps,
    hint: 'Vérifie la place de la couleur. Puis regarde quel mot prend un s.',
    steps: ['Place la couleur avant le nom.', 'Vérifie les s : seul le nom en prend un.', `Choisis **${good}**.`],
  };
}

function adjectiveLevel3(rng: Rng): QuestionDraft {
  const { thing, size, colour } = drawGroup(rng);
  const adjective = rng.pick([size, colour]);
  const many = rng.int(0, 1) === 0;
  const [n, number] = rng.pick(NUMBERS);
  const words = many ? [number, adjective.en, thing.many] : ['a', adjective.en, thing.one];
  const items = shuffledOther(rng, words);
  const fr = frGroup(adjective, thing, many ? n : undefined);
  return {
    prompt: `Remets les mots dans l’ordre pour dire « ${fr} » : ${items.join(', ')}.`,
    answer: { kind: 'order', items, correct: words.map((w) => items.indexOf(w)) },
    hint: 'Commence par le petit mot ou le nombre. Où se place le mot qui décrit ?',
    steps: [
      `Place d’abord « ${at(words, 0)} » : ce mot ouvre le groupe.`,
      `Mets ensuite le mot qui décrit : « ${adjective.en} ».`,
      `Termine par le nom : **${words.join(' ')}**.`,
    ],
  };
}

function adjectiveLevel4(rng: Rng): QuestionDraft {
  const g = drawGroup(rng);
  const count = rng.pick(NUMBERS);
  const [n, number] = count;
  const good = `${number} ${g.size.en} ${g.colour.en} ${g.thing.many}`;
  // Taille avant le nom en français, couleur après.
  const fr = `${n} ${frForm(g.size, g.thing, true)} ${g.thing.frMany} ${frForm(g.colour, g.thing, true)}`;
  return {
    prompt: `Écris en anglais : « ${fr} ».`,
    answer: { kind: 'text', accepted: bigForms(count, g, translatedSizeForms(g.size)) },
    traps: groupTraps(number, g),
    hint: 'Quatre mots : le nombre, deux adjectifs, puis le nom. Quel adjectif passe en premier ?',
    steps: [
      `Commence par le nombre : « ${number} ».`,
      'Place la taille puis la couleur, sans ajouter de s.',
      `Ajoute le nom au pluriel : « ${g.thing.many} ».`,
      `Écris **${good}**.`,
    ],
  };
}

function adjectiveLevel5(rng: Rng): QuestionDraft {
  const kids = some(rng, KIDS, 3);
  const things = some(rng, THINGS, 3);
  const groups = things.map((thing): Group => ({
    thing,
    size: rng.pick(SIZES),
    colour: rng.pick(thing.animal ? NATURAL_COLOURS : ALL_COLOURS),
  }));
  const counts = groups.map(() => rng.pick(NUMBERS));
  const i = rng.int(0, 2);
  const g = at(groups, i);
  const kid = at(kids, i);
  const count = at(counts, i);
  const [, number] = count;
  const good = `${number} ${g.size.en} ${g.colour.en} ${g.thing.many}`;
  const lines = kids.map((k, j) => {
    const x = at(groups, j);
    return `${k}: I’ve got ${at(counts, j)[1]} ${x.thing.many}. They are ${x.colour.en}. They are ${x.size.en}.`;
  });
  const elided = /^[AEIOU]/.test(kid);
  const who = elided ? `qu’${kid}` : `que ${kid}`;
  const of = elided ? `d’${kid}` : `de ${kid}`;
  return {
    prompt: `Lis les messages. Écris en anglais, avec le nombre, ce ${who} possède. Fais un seul groupe de mots.`,
    figure: { kind: 'document', title: 'What have you got?', lines, credit: 'Écrit pour l’exercice.' },
    answer: { kind: 'text', accepted: bigForms(count, g) },
    traps: groupTraps(number, g),
    hint: `Cherche la ligne ${of}. Les deux mots qui décrivent doivent passer devant le nom.`,
    steps: [
      `Cherche la ligne ${of} dans les messages.`,
      `Relève les mots : ${number}, ${g.size.en}, ${g.colour.en}, ${g.thing.many}.`,
      'Place la taille puis la couleur avant le nom.',
      `Écris **${good}**.`,
    ],
  };
}

const adjective: Skill = {
  id: 'acm2-adjectif',
  title: 'L’adjectif avant le nom',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'L’**adjectif** décrit et se place avant le nom : old films (de vieux films).',
      'Il ne prend jamais de s, et la taille précède la couleur : a big blue ball.',
      'Après le verbe **be**, il suit le verbe : That building is tall.',
    ],
    source: source('Règles : British Council, LearnEnglish Kids, « Adjectives » ; LearnEnglish, « Noun phrases ».'),
    sources: ['cycle3-2020', 'bck-adjectives', 'bc-noun-phrases'],
  },
  sens: [
    {
      type: 'usage',
      text: 'Les adjectifs t’aident à décrire des personnes, des lieux et des choses.',
      source: 'bck-adjectives',
      citation: 'We can use adjectives to describe people, places and things.',
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return adjectiveLevel1(rng);
    if (level === 2) return adjectiveLevel2(rng);
    if (level === 3) return adjectiveLevel3(rng);
    if (level === 4) return adjectiveLevel4(rng);
    return adjectiveLevel5(rng);
  },
};

/** L'identifiant du chapitre garde l'ancien nom (« acm2-pluriel ») : la progression des élèves y est liée. */
export const ENGLISH_NOUN_GROUP_CHAPTER: Chapter = {
  id: 'acm2-pluriel',
  subject: 'anglais',
  grade: 'cm2',
  domain: 'langue',
  title: 'Le groupe nominal',
  skills: [plural, articles, thisThat, adjective],
};
