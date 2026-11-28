import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { de, some } from './temps.ts';
import { WRITTEN, asked, askedTraps, dotted, dottedTraps } from './outils-5e.ts';
import { cap, coin } from './futur.ts';
import {
  SINGLES,
  SUBJECTS,
  VERBS,
  blank,
  gap,
  solutions,
  story,
  has,
  negated,
  present,
  qcm,
  typed,
  verbOf,
  verbsIn,
  type Subject,
  type Verb,
} from './outils-4e.ts';

/**
 * Anglais 4e — « Le present perfect » (lot an-4e-01, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir parfait-4e-faits.ts) ; participes : verbs.ts.
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 4e';
const source = (detail: string, pages: string) => `${PROGRAMME} — ${detail}. Règles : British Council, ${pages}.`;
const PROG = 'anglais-college-2025';

const sens = (type: Sens['type'], text: string, src: string, citation: string): Sens => ({
  type,
  text,
  source: src,
  citation,
});

/** Contraction de have ou has après le sujet : ’ve, ’s. */
const short = (s: Subject) => (s.plural ? '’ve' : '’s');
const otherHas = (s: Subject) => (s.plural ? 'has' : 'have');
/** Sujet et son pronom : les deux phrases sont justes. */
const subjectsOf = (s: Subject) => [s.name, s.pronoun];
const participleStep = (v: Verb) =>
  v.irregular
    ? `Retrouve le participe passé irrégulier : ${v.base} donne ${v.participle}.`
    : `Ajoute la terminaison du participe passé : ${v.base} donne ${v.participle}.`;
const haveStep = (s: Subject) => `Choisis **${has(s)}** avec ${s.name}.`;
const WHY_HAVE = 'has avec une seule personne ; have avec plusieurs.';
const WHY_PAST_FORM = 'C’est le prétérit : après have ou has, il faut le participe passé.';
const WHY_BASE_FORM = 'Après have ou has, le verbe prend la forme du participe passé.';
const WHY_NO_HAVE = 'Il manque have ou has devant le participe passé.';
const WHY_DID = 'Au present perfect, have ou has porte la négation et la question, sans do ni did.';

// ——— 1. Formation ———
function formSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(VERBS);
  const good = `${s.name} ${has(s)} ${v.participle} ${v.obj}.`;
  return qcm(
    rng,
    `Choisis la phrase au present perfect : ${s.name}, « ${v.fr} ».`,
    good,
    [
      { label: `${s.name} ${present(s, v)} ${v.obj}.`, why: 'C’est le présent simple : un seul verbe, sans have.' },
      {
        label: `${s.name} ${s.plural ? 'are' : 'is'} ${v.ing} ${v.obj}.`,
        why: 'am, is, are puis -ing : c’est le présent be + ing.',
      },
    ],
    {
      hint: 'Cherche le verbe « avoir » anglais suivi d’une deuxième forme verbale.',
      steps: [
        'Cherche les deux morceaux : have ou has, puis le participe passé.',
        haveStep(s),
        `Choisis : **${good}**`,
      ],
    },
  );
}

/** Verbes dont le participe passé diffère du prétérit : le choix entre les deux a un sens. */
const DISTINCT = VERBS.filter((v) => v.participle !== v.past);

function formChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(DISTINCT);
  const good = `${has(s)} ${v.participle}`;
  return qcm(
    rng,
    `Choisis la forme au present perfect : « ${s.name} … ${v.obj}. »`,
    good,
    [
      { label: `${otherHas(s)} ${v.participle}`, why: WHY_HAVE },
      { label: `${has(s)} ${v.past}`, why: WHY_PAST_FORM },
      { label: `${has(s)} ${v.base}`, why: WHY_BASE_FORM },
    ],
    {
      hint: 'Vérifie deux choses : l’auxiliaire pour ce sujet, puis la forme du verbe.',
      steps: [haveStep(s), participleStep(v), `Complète avec : **${good}**`],
    },
  );
}

function formType(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(VERBS);
  const good = `${has(s)} ${v.participle}`;
  return typed(
    `Écris le verbe « to ${v.base} » au present perfect : « ${s.name} … ${v.obj}. »`,
    [good, `${short(s)} ${v.participle}`],
    [
      { text: v.participle, why: WHY_NO_HAVE },
      { text: `${otherHas(s)} ${v.participle}`, why: WHY_HAVE },
      { text: `${has(s)} ${v.past}`, why: WHY_PAST_FORM },
      { text: `${has(s)} ${v.base}`, why: WHY_BASE_FORM },
      { text: v.past, why: 'C’est le prétérit simple : la consigne demande le present perfect.' },
    ],
    'Il faut deux mots : l’auxiliaire accordé, puis la troisième forme du verbe.',
    [haveStep(s), participleStep(v), `Écris les deux mots : **${good}**`],
  );
}

const HARD = verbsIn('write', 'take', 'eat', 'see', 'break', 'speak', 'make', 'build', 'buy', 'win', 'meet');

function formTransform(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(HARD);
  const aux = has(s);
  const said = `${s.name} ${aux} ${v.participle} ${v.obj}.`;
  if (coin(rng)) {
    const forms = subjectsOf(s).flatMap((n) => {
      const shortNot = n === s.name ? [] : [`${short(s)} not`];
      return [
        ...negated(aux, `${v.participle} ${v.obj}`).map((rest) => `${cap(n)} ${rest}`),
        ...(s.plural ? shortNot : ['’s not']).map((a) => `${cap(n)}${a} ${v.participle} ${v.obj}`),
      ];
    });
    const answer = `${s.name} ${aux}n’t ${v.participle} ${v.obj}.`;
    return {
      prompt: `Mets à la forme négative : « ${said} »`,
      answer: { kind: 'text', accepted: dotted(forms) },
      traps: dottedTraps([
        { text: `${s.name} didn’t ${v.participle} ${v.obj}`, why: WHY_DID },
        { text: `${s.name} ${aux}n’t ${v.past === v.participle ? v.base : v.past} ${v.obj}`, why: WHY_BASE_FORM },
        { text: `${s.name} ${otherHas(s)}n’t ${v.participle} ${v.obj}`, why: WHY_HAVE },
        { text: `${s.name} not ${aux} ${v.participle} ${v.obj}`, why: 'not se place après have ou has.' },
      ]),
      hint: 'Aucun auxiliaire à ajouter : un mot déjà présent porte la négation.',
      steps: [
        `Place la négation juste après **${aux}**.`,
        `Garde le participe passé : ${v.participle}.`,
        `Écris la phrase : **${answer}**`,
      ],
    };
  }
  const forms = subjectsOf(s).map((n) => `${cap(aux)} ${n} ${v.participle} ${v.obj}`);
  const answer = `${cap(aux)} ${s.name} ${v.participle} ${v.obj}?`;
  return {
    prompt: `Transforme en question (réponse : oui ou non) : « ${said} »`,
    answer: { kind: 'text', accepted: asked(forms) },
    traps: askedTraps([
      { text: `Did ${s.name} ${v.participle} ${v.obj}`, why: WHY_DID },
      { text: `${cap(otherHas(s))} ${s.name} ${v.participle} ${v.obj}`, why: WHY_HAVE },
      {
        text: `${s.name} ${aux} ${v.participle} ${v.obj}`,
        why: 'Dans la question, have ou has passe devant le sujet.',
      },
    ]),
    hint: 'Aucun mot à ajouter : change seulement la place d’un mot.',
    steps: [`Place **${cap(aux)}** devant le sujet.`, participleStep(v), `Écris la question : **${answer}**`],
  };
}

function formDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  // « break a chair » n’a pas sa place dans une liste de choses à faire.
  const [a, b, c] = some(
    rng,
    HARD.filter((v) => v.base !== 'break'),
    3,
  ) as [Verb, Verb, Verb];
  const He = cap(s.pronoun);
  return {
    prompt: `Lis la liste ${de(s.name)} (done = fait, not yet = pas encore). Complète au present perfect.`,
    figure: {
      kind: 'document',
      title: `${s.name}’s list`,
      lines: [`${a.base} ${a.obj}: done`, `${b.base} ${b.obj}: not yet`, `Question for a friend: ${c.base} ${c.obj}?`],
      credit: WRITTEN,
    },
    answer: {
      kind: 'cloze',
      parts: [`${s.name} `, ` ${a.obj}. ${He} `, ` ${b.obj} yet. « `, ` you `, ` ${c.obj}? »`],
      blanks: [
        blank(`has ${a.participle}`, `’s ${a.participle}`),
        blank(...negated('has', b.participle), `’s not ${b.participle}`),
        blank('Have'),
        blank(c.participle),
      ],
    },
    hint: 'La liste donne les verbes à la base. La question s’adresse à « you » : accorde l’auxiliaire.',
    steps: [
      'Pour « done », écris has puis le participe passé.',
      'Pour « not yet », ajoute la négation à has. Avec you, place Have devant.',
      `Retiens les réponses : **has ${a.participle} ; hasn’t ${b.participle} ; Have ; ${c.participle}**`,
    ],
  };
}

const formation: Skill = {
  id: 'a4-pp-formation',
  title: 'Former le present perfect',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **present perfect** : have ou has au présent, puis le **participe passé**.',
      'Exemple : I have finished. Pour un verbe irrégulier, apprends le participe : go → gone.',
    ],
    source: source('le present perfect, formation', '« Present perfect », « Irregular verbs »'),
    sources: [PROG, 'bc-present-perfect-ref', 'bc-present-perfect', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'usage',
      'Avec ce temps, tu relies une action ou un état du passé à maintenant.',
      'bc-present-perfect',
      'to talk about past actions or states which are still connected to the present',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return formSpot(rng);
    if (level === 2) return formChoose(rng);
    if (level === 3) return formType(rng);
    if (level === 4) return formTransform(rng);
    return formDocument(rng);
  },
};

// ——— 2. For / since ———
interface Period {
  readonly en: string;
  /** Autres écritures justes de la durée (chiffres, tournure équivalente). */
  readonly alt: readonly string[];
  readonly fr: string;
  readonly word: 'for' | 'since';
}
const lasting = (en: string, fr: string, ...alt: string[]): Period => ({ en, fr, word: 'for', alt });
const starting = (en: string, fr: string): Period => ({ en, fr, word: 'since', alt: [] });
const LENGTHS: readonly Period[] = [
  lasting('three days', 'trois jours', '3 days'),
  lasting('two weeks', 'deux semaines', '2 weeks'),
  lasting('five months', 'cinq mois', '5 months'),
  lasting('two years', 'deux ans', '2 years'),
  lasting('ten years', 'dix ans', '10 years'),
  lasting('a week', 'une semaine', 'one week', '1 week'),
  lasting('a long time', 'longtemps', 'ages'),
];
const STARTS: readonly Period[] = [
  starting('Monday', 'lundi'),
  starting('March', 'mars'),
  starting('September', 'septembre'),
  starting('2023', '2023'),
  starting('last summer', 'l’été dernier'),
  starting('last week', 'la semaine dernière'),
  starting('January', 'janvier'),
];
const STATES: readonly { readonly participle: string; readonly text: string; readonly fr: string }[] = [
  { participle: 'lived', text: 'in Dublin', fr: 'habite à Dublin' },
  { participle: 'known', text: 'the coach', fr: 'connaît l’entraîneur' },
  { participle: 'had', text: 'this bike', fr: 'a ce vélo' },
  { participle: 'been', text: 'a hockey fan', fr: 'est fan de hockey' },
  { participle: 'played', text: 'hockey', fr: 'joue au hockey' },
];
const state = (rng: Rng, s: Subject) => {
  const x = rng.pick(STATES);
  return { ...x, head: `${s.name} has ${x.participle} ${x.text}` };
};
const other = (w: Period['word']) => (w === 'for' ? 'since' : 'for');
const WHY_WORD: Record<Period['word'], string> = {
  for: 'Ici, on compte combien de temps cela dure : c’est le rôle de for.',
  since: 'Ici, on donne le point de départ : c’est le rôle de since.',
};
const RULE = 'Demande-toi : est-ce une durée à compter, ou un point de départ ?';
const KIND: Record<Period['word'], string> = {
  for: 'Repère une durée : on peut la compter.',
  since: 'Repère un point de départ : une date ou un moment.',
};

function sinceSpot(rng: Rng): QuestionDraft {
  const word = rng.pick(['for', 'since'] as const);
  const right = rng.pick(word === 'for' ? LENGTHS : STARTS);
  const wrong = some(rng, word === 'for' ? STARTS : LENGTHS, 2);
  const what = word === 'for' ? 'une durée' : 'un point de départ';
  return qcm(
    rng,
    `Choisis ce qui indique ${what}.`,
    right.en,
    wrong.map((p) => ({
      label: p.en,
      why: word === 'for' ? 'C’est un point de départ, pas une durée.' : 'C’est une durée, pas un point de départ.',
    })),
    {
      hint: 'Lis chaque proposition. Peux-tu compter combien de temps elle dure ?',
      steps: [RULE, KIND[word], `Choisis : **${right.en}**`],
    },
  );
}

function sinceChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const x = state(rng, s);
  const p = rng.pick([...LENGTHS, ...STARTS]);
  const good = `${p.word} ${p.en}`;
  const opposite = rng.pick(p.word === 'for' ? STARTS : LENGTHS);
  return qcm(
    rng,
    `Choisis la fin de la phrase : « ${x.head} … . »`,
    good,
    [
      { label: `${other(p.word)} ${p.en}`, why: WHY_WORD[p.word] },
      { label: `${p.word} ${opposite.en}`, why: WHY_WORD[opposite.word] },
      { label: `${p.en} ago`, why: 'ago accompagne le prétérit simple, pas le present perfect.' },
    ],
    {
      hint: 'Regarde le groupe de mots final : compte-t-il du temps, ou marque-t-il un début ?',
      steps: [RULE, KIND[p.word], `Choisis : **${good}**`],
    },
  );
}

function sinceWord(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const x = state(rng, s);
  const p = rng.pick([...LENGTHS, ...STARTS]);
  return typed(
    `Écris le mot anglais qui traduit « depuis » : « ${x.head} … ${p.en}. »`,
    [p.word],
    [
      { text: other(p.word), why: WHY_WORD[p.word] },
      { text: 'ago', why: 'ago veut dire « il y a » et se place après une durée.' },
      { text: 'during', why: 'during ne traduit pas « depuis ».' },
    ],
    'Deux mots anglais traduisent « depuis ». Observe ce qui suit le trou.',
    [RULE, KIND[p.word], `Écris le mot : **${p.word}**`],
  );
}

function sincePhrase(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const x = state(rng, s);
  const p = rng.pick([...LENGTHS, ...STARTS]);
  const good = `${p.word} ${p.en}`;
  return typed(
    `Écris en anglais la fin de la phrase : « ${x.head} … » (depuis ${p.fr}).`,
    [good, ...p.alt.map((a) => `${p.word} ${a}`)],
    [
      { text: `${other(p.word)} ${p.en}`, why: WHY_WORD[p.word] },
      { text: `${p.en} ago`, why: 'ago veut dire « il y a » : ici, le français dit « depuis ».' },
      { text: `during ${p.en}`, why: 'during ne traduit pas « depuis ».' },
    ],
    'Traduis d’abord « depuis » selon le groupe qui suit, puis ce groupe.',
    [RULE, KIND[p.word], `Écris la réponse : **${good}**`],
  );
}

const YEARS_WORDS = ['', '', 'two', 'three', 'four', 'five', 'six'] as const;
export const NOW_YEAR = 2026;

const COMPANIONS: readonly (readonly [string, string, string])[] = [
  ['know', 'known', 'the coach'],
  ['have', 'had', 'a blue bike'],
  ['play', 'played', 'chess'],
  ['be', 'been', 'a hockey fan'],
];

function sinceDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const n = rng.int(2, 6);
  const year = NOW_YEAR - n;
  const club = rng.pick(['hockey', 'hiking', 'drama', 'chess'] as const);
  const [base, participle, obj] = rng.pick(COMPANIONS);
  const duration = `${YEARS_WORDS[n]} years`;
  const rows = rng.shuffle([
    {
      line: `June ${year}: ${s.name} moves to Dublin.`,
      gap: gap(`${s.name} has lived in Dublin `, ` ${year}.`, 'since'),
    },
    {
      line: `June ${year}: first day at the ${club} club.`,
      gap: gap(`${s.name} has been in the ${club} club for `, '.', duration, `${n} years`),
    },
    {
      line: `From June ${year} to now: ${base} ${obj}.`,
      gap: gap(
        `${s.name} `,
        ` (${base}) ${obj} since June ${year}.`,
        `has ${participle}`,
        `’s ${participle}`,
        // Verbe d’action : la forme en be + -ing est juste aussi.
        ...(base === 'play' ? ['has been playing', '’s been playing'] : []),
      ),
    },
  ]);
  const gaps = rows.map((r) => r.gap);
  return {
    prompt: `Lis la fiche ${de(s.name)}, puis complète. Écris les durées en nombre d’années.`,
    figure: {
      kind: 'document',
      title: `${s.name}’s story (now: June ${NOW_YEAR})`,
      lines: rows.map((r) => r.line),
      credit: WRITTEN,
    },
    answer: story(gaps),
    hint: 'Compare l’année de la fiche avec celle du titre. Un début et une durée ne s’annoncent pas pareil.',
    steps: [
      `Compte les années de ${year} à ${NOW_YEAR} : il y en a ${n}.`,
      'Place le bon mot devant la date de départ. Mets le verbe au present perfect.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const forSince: Skill = {
  id: 'a4-pp-for-since',
  title: 'For ou since',
  levels: 5,
  version: 1,
  lesson: {
    memo: ['**For** dit combien de temps : for ten minutes.', '**Since** dit quand cela a commencé : since Friday.'],
    source: source('for et since avec le present perfect', '« How long », « Present perfect »'),
    sources: [PROG, 'bc-how-long', 'bc-present-perfect'],
  },
  sens: [
    sens(
      'usage',
      'For et since accompagnent souvent un état qui n’est pas encore terminé.',
      'bc-present-perfect',
      'We also use the present perfect to talk about unfinished states, especially with for, since and how long.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return sinceSpot(rng);
    if (level === 2) return sinceChoose(rng);
    if (level === 3) return sinceWord(rng);
    if (level === 4) return sincePhrase(rng);
    return sinceDocument(rng);
  },
};

// ——— 3. Present perfect ou prétérit ———
const FINISHED = ['yesterday', 'last week', 'last Saturday', 'in 2023', 'two days ago', 'last summer'] as const;
const OPEN = ['so far', 'up to now', 'since Monday', 'since last week', 'since 2024'] as const;
const WHY_FINISHED = 'Le moment est terminé et précisé : prends le prétérit simple.';
const WHY_OPEN = 'La période continue jusqu’à maintenant : prends le present perfect.';
/** Actions que l’on peut compter, naturelles aux deux temps. */
const COUNTED: readonly { readonly base: string; readonly obj: string }[] = [
  { base: 'visit', obj: 'three castles' },
  { base: 'watch', obj: 'two matches' },
  { base: 'write', obj: 'four postcards' },
  { base: 'take', obj: 'twenty photos' },
  { base: 'see', obj: 'two plays' },
  { base: 'make', obj: 'three models' },
  { base: 'win', obj: 'two races' },
  { base: 'eat', obj: 'at that café twice' },
  { base: 'paint', obj: 'two posters' },
  { base: 'buy', obj: 'three books' },
];

interface Case {
  readonly s: Subject;
  readonly v: Verb;
  readonly obj: string;
  readonly open: boolean;
  readonly when: string;
}
const pickCase = (rng: Rng, subjects: readonly Subject[] = SUBJECTS): Case => {
  const c = rng.pick(COUNTED);
  const open = coin(rng);
  return {
    s: rng.pick(subjects),
    v: verbOf(c.base),
    obj: c.obj,
    open,
    when: rng.pick(open ? OPEN : FINISHED),
  };
};
const rightForm = (c: Case) => (c.open ? `${has(c.s)} ${c.v.participle}` : c.v.past);
const whenRule = (c: Case) =>
  c.open
    ? `Repère « ${c.when} » : la période continue jusqu’à maintenant.`
    : `Repère « ${c.when} » : ce moment est terminé.`;
const tenseRule = (c: Case) => (c.open ? 'Choisis le **present perfect**.' : 'Choisis le **prétérit simple**.');

function eitherSpot(rng: Rng): QuestionDraft {
  const right = rng.pick(FINISHED);
  const wrong = some(rng, OPEN, 2);
  return qcm(
    rng,
    'Choisis le marqueur de temps qui désigne un moment terminé.',
    right,
    wrong.map((w) => ({ label: w, why: 'Cette période va jusqu’à maintenant : elle n’est pas terminée.' })),
    {
      hint: 'Pour chaque proposition, demande-toi si cette période touche encore aujourd’hui.',
      steps: [
        'Cherche le moment qui ne touche plus le présent.',
        'Écarte ceux qui vont jusqu’à maintenant.',
        `Choisis : **${right}**`,
      ],
    },
  );
}

function eitherChoose(rng: Rng): QuestionDraft {
  const c = pickCase(rng, SINGLES);
  const good = rightForm(c);
  const wrong = c.open
    ? [
        { label: c.v.past, why: WHY_OPEN },
        { label: c.v.s, why: 'Le présent simple ne fait pas le bilan d’une période.' },
        { label: `has ${c.v.base}`, why: WHY_BASE_FORM },
      ]
    : [
        { label: `has ${c.v.participle}`, why: WHY_FINISHED },
        { label: c.v.s, why: 'Le présent simple ne raconte pas un fait terminé.' },
        { label: `is ${c.v.ing}`, why: 'be + ing au présent parle de maintenant, pas d’un moment terminé.' },
      ];
  return qcm(rng, `Choisis la forme correcte : « ${c.s.name} … ${c.obj} ${c.when}. »`, good, wrong, {
    hint: 'Lis la fin de la phrase. Le moment est-il fini, ou continue-t-il ?',
    steps: [whenRule(c), tenseRule(c), `Complète avec : **${good}**`],
  });
}

const eitherTraps = (c: Case) =>
  c.open
    ? [
        { text: c.v.past, why: WHY_OPEN },
        { text: `${has(c.s)} ${c.v.past}`, why: WHY_PAST_FORM },
        { text: `${otherHas(c.s)} ${c.v.participle}`, why: WHY_HAVE },
      ]
    : [
        { text: `${has(c.s)} ${c.v.participle}`, why: WHY_FINISHED },
        { text: c.v.participle, why: WHY_NO_HAVE },
        { text: c.v.base, why: 'Le fait est passé : le verbe doit changer.' },
      ];
const eitherAccepted = (c: Case) => (c.open ? [rightForm(c), `${short(c.s)} ${c.v.participle}`] : [rightForm(c)]);

function eitherType(rng: Rng): QuestionDraft {
  const c = pickCase(rng);
  const good = rightForm(c);
  return typed(
    `Écris « to ${c.v.base} » au prétérit simple ou au present perfect : « ${c.s.name} … ${c.obj} ${c.when}. »`,
    eitherAccepted(c),
    eitherTraps(c),
    'Observe le marqueur de temps à la fin : il décide du temps.',
    [whenRule(c), tenseRule(c), `Écris la réponse : **${good}**`],
  );
}

function eitherNegative(rng: Rng): QuestionDraft {
  const c = pickCase(rng);
  const aux = has(c.s);
  const accepted = c.open
    ? [...negated(aux, c.v.participle), `${short(c.s)} not ${c.v.participle}`]
    : negated('did', c.v.base);
  const good = c.open ? `${aux}n’t ${c.v.participle}` : `didn’t ${c.v.base}`;
  return typed(
    `Écris à la forme négative, au temps qui convient (« to ${c.v.base} ») : « ${c.s.name} … ${c.obj} ${c.when}. »`,
    accepted,
    c.open
      ? [
          { text: `didn’t ${c.v.base}`, why: WHY_OPEN },
          { text: `${aux}n’t ${c.v.base}`, why: WHY_BASE_FORM },
          { text: `${otherHas(c.s)}n’t ${c.v.participle}`, why: WHY_HAVE },
        ]
      : [
          { text: `${aux}n’t ${c.v.participle}`, why: WHY_FINISHED },
          { text: `didn’t ${c.v.past}`, why: 'Après didn’t, le verbe reste à la base verbale.' },
          { text: `not ${c.v.past}`, why: 'La négation du prétérit simple se construit avec did.' },
        ],
    'Choisis d’abord le temps avec le marqueur, puis le mot qui porte la négation.',
    [
      whenRule(c),
      c.open ? 'Choisis le present perfect, négation sur have ou has.' : 'Choisis le prétérit simple avec **didn’t**.',
      `Écris la réponse : **${good}**`,
    ],
  );
}

const PLACES = ['Ireland', 'Scotland', 'Wales', 'London'] as const;
const NUMBERS = ['twice', 'three times', 'four times'] as const;
/** Fait daté : verbe, prétérit, complément, ligne de la fiche. */
const FIRSTS: readonly (readonly [string, string, string, string])[] = [
  ['go', 'went', 'there for the first time', 'First trip'],
  ['take', 'took', 'first photo there', 'First photo there'],
  ['make', 'made', 'first friend there', 'First friend there'],
  ['buy', 'bought', 'first map there', 'First map bought there'],
];
/** État qui dure : verbe, participe, complément. */
const LASTING: readonly (readonly [string, string, string])[] = [
  ['be', 'been', 'a member of a hiking club'],
  ['have', 'had', 'a travel diary'],
  ['know', 'known', 'a guide there'],
  ['collect', 'collected', 'postcards'],
];

function eitherDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const place = rng.pick(PLACES);
  const count = rng.pick(NUMBERS);
  const year = rng.int(2019, 2023);
  const [firstBase, firstPast, firstObj, firstLabel] = rng.pick(FIRSTS);
  const [base, participle, obj] = rng.pick(LASTING);
  const rows = rng.shuffle([
    {
      line: `Trips to ${place} up to now: ${count}`,
      gap: gap(`${s.name} `, ` (visit) ${place} ${count} so far.`, 'has visited', '’s visited'),
    },
    {
      line: `${firstLabel}: ${year}`,
      gap: gap(
        `${s.name} `,
        // « his first photo », « her first map » ; « there for the first time » reste tel quel.
        ` (${firstBase}) ${firstBase === 'go' ? '' : `${s.pronoun === 'he' ? 'his' : 'her'} `}${firstObj} in ${year}.`,
        firstPast,
      ),
    },
    {
      line: `From ${year + 1} to now: ${base} ${obj}`,
      gap: gap(
        `${s.name} `,
        ` (${base}) ${obj} since ${year + 1}.`,
        `has ${participle}`,
        `’s ${participle}`,
        ...(base === 'collect' ? ['has been collecting', '’s been collecting'] : []),
      ),
    },
  ]);
  const gaps = rows.map((r) => r.gap);
  return {
    prompt: `Lis la fiche ${de(s.name)}, puis complète au prétérit simple ou au present perfect.`,
    figure: {
      kind: 'document',
      title: `${s.name}’s travel card: ${place}`,
      lines: rows.map((r) => r.line),
      credit: WRITTEN,
    },
    answer: story(gaps),
    hint: 'Pour chaque phrase, repère le marqueur : bilan, date terminée, ou état qui dure ?',
    steps: [
      'Cherche « so far » et « since » : la période continue.',
      'Mets la date terminée au prétérit simple. Garde le present perfect ailleurs.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const eitherTense: Skill = {
  id: 'a4-pp-ou-preterit',
  title: 'Present perfect ou prétérit',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Moment terminé et précisé (yesterday) : **prétérit simple**.',
      'Bilan ou état qui touche maintenant (so far, since) : **present perfect**.',
    ],
    source: source('choisir entre present perfect et prétérit', '« Present perfect »'),
    sources: [PROG, 'bc-present-perfect', 'bc-present-perfect-ref', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'savais-tu',
      'En anglais, ta vie compte comme une période qui n’est pas encore terminée.',
      'bc-present-perfect',
      'We also use it to talk about life experiences, as our life is also an unfinished time period.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return eitherSpot(rng);
    if (level === 2) return eitherChoose(rng);
    if (level === 3) return eitherType(rng);
    if (level === 4) return eitherNegative(rng);
    return eitherDocument(rng);
  },
};

// ——— 4. Ever, never, already, yet ———
type Adverb = 'ever' | 'never' | 'already' | 'yet';
const ADVERBS: readonly Adverb[] = ['ever', 'never', 'already', 'yet'];
const MEANING: Record<Adverb, string> = {
  ever: 'déjà, au moins une fois (dans une question)',
  never: 'ne… jamais',
  already: 'déjà, c’est fait (dans une phrase affirmative)',
  yet: 'pas encore (en fin de phrase négative)',
};
const WHY_ADVERB: Record<Adverb, string> = {
  ever: 'ever interroge sur une expérience : « as-tu déjà… ? ».',
  never: 'never veut dire « ne… jamais » et rend la phrase négative.',
  already: 'already veut dire « déjà » : l’action est faite.',
  yet: 'yet se met en fin de question ou de phrase négative.',
};
const ADVERB_RULE: Record<Adverb, string> = {
  ever: 'Place **ever** dans la question, devant le participe passé.',
  never: 'Place **never** après has : la phrase dit « ne… jamais ».',
  already: 'Place **already** après has pour dire que c’est fait.',
  yet: 'Place **yet** à la fin de la phrase négative.',
};

/** Niveau 1 : le rôle du mot, avant de le choisir. */
const SPOT_RULE: Record<Adverb, string> = {
  ever: 'Pense au mot des questions sur une expérience : **ever**.',
  never: 'Cherche le mot qui est déjà négatif : **never**.',
  already: 'Cherche le mot qui montre une action déjà faite : **already**.',
  yet: 'Cherche le mot placé à la fin d’une phrase négative : **yet**.',
};

/** Expériences de vie (ever, never) : participe, complément, français après « a ». */
interface Deed {
  readonly en: string;
  readonly done: string;
  readonly negated: string;
}
const deed = (en: string, done: string, negatedFr: string): Deed => ({ en, done, negated: negatedFr });
const EXPERIENCES: readonly Deed[] = [
  deed('seen a whale', 'vu une baleine', 'vu de baleine'),
  deed('visited Dublin', 'visité Dublin', 'visité Dublin'),
  deed('eaten sushi', 'mangé des sushis', 'mangé de sushis'),
  deed('climbed a mountain', 'gravi une montagne', 'gravi de montagne'),
  deed('written a song', 'écrit une chanson', 'écrit de chanson'),
  deed('played hockey', 'joué au hockey', 'joué au hockey'),
];
/** Tâches prévues (already, yet). */
const TASKS: readonly Deed[] = [
  deed('finished the model', 'fini la maquette', 'fini la maquette'),
  deed('packed the bag', 'préparé le sac', 'préparé le sac'),
  deed('cleaned the kitchen', 'nettoyé la cuisine', 'nettoyé la cuisine'),
  deed('bought the tickets', 'acheté les billets', 'acheté les billets'),
  deed('made the poster', 'fait l’affiche', 'fait l’affiche'),
  deed('cooked dinner', 'préparé le dîner', 'préparé le dîner'),
];

interface Use {
  readonly adverb: Adverb;
  readonly s: Subject;
  readonly d: Deed;
  readonly fr: string;
  readonly before: string;
  readonly after: string;
}
function use(rng: Rng, adverb: Adverb = rng.pick(ADVERBS)): Use {
  const s = rng.pick(SINGLES);
  const d = rng.pick(adverb === 'ever' || adverb === 'never' ? EXPERIENCES : TASKS);
  const lines: Record<Adverb, readonly [string, string, string]> = {
    ever: [`Est-ce que ${s.name} a déjà ${d.done}, au moins une fois ?`, `Has ${s.name} `, ` ${d.en}?`],
    never: [`${s.name} n’a jamais ${d.negated}.`, `${s.name} has `, ` ${d.en}.`],
    already: [`${s.name} a déjà ${d.done} : c’est fait.`, `${s.name} has `, ` ${d.en}.`],
    yet: [`${s.name} n’a pas encore ${d.negated}.`, `${s.name} hasn’t ${d.en} `, '.'],
  };
  const [fr, before, after] = lines[adverb];
  return { adverb, s, d, fr, before, after };
}
const gapped = (u: Use) => `${u.before}…${u.after}`;
const adverbSteps = (u: Use, last: string) => [
  'Lis la phrase française et repère le sens attendu.',
  ADVERB_RULE[u.adverb],
  last,
];

function everSpot(rng: Rng): QuestionDraft {
  const adverb = rng.pick(ADVERBS);
  const wrong = some(
    rng,
    ADVERBS.filter((a) => a !== adverb),
    2,
  );
  return qcm(
    rng,
    `Choisis le mot anglais qui veut dire « ${MEANING[adverb]} ».`,
    adverb,
    wrong.map((a) => ({ label: a, why: WHY_ADVERB[a] })),
    {
      hint: 'Repère d’abord si le sens est positif, négatif ou interrogatif.',
      steps: ['Lis le sens français entre guillemets.', SPOT_RULE[adverb], `Choisis : **${adverb}**`],
    },
  );
}

function everChoose(rng: Rng): QuestionDraft {
  const u = use(rng);
  return qcm(
    rng,
    `Choisis le mot qui complète : « ${gapped(u)} » (${u.fr})`,
    u.adverb,
    ADVERBS.filter((a) => a !== u.adverb).map((a) => ({ label: a, why: WHY_ADVERB[a] })),
    { hint: 'Regarde la place du trou et le sens français.', steps: adverbSteps(u, `Choisis : **${u.adverb}**`) },
  );
}

function everType(rng: Rng): QuestionDraft {
  const u = use(rng);
  return typed(
    `Écris le mot anglais qui manque : « ${gapped(u)} » (${u.fr})`,
    u.adverb === 'never' ? ['never', 'not ever'] : [u.adverb],
    ADVERBS.filter((a) => a !== u.adverb).map((a) => ({ text: a, why: WHY_ADVERB[a] })),
    'Traduis le petit mot français qui parle de l’expérience ou de l’avancement.',
    adverbSteps(u, `Écris le mot : **${u.adverb}**`),
  );
}

/** Réécriture : la phrase affirmative sans adverbe, à transformer selon le sens français. */
function everRewrite(rng: Rng): QuestionDraft {
  const u = use(rng);
  const { s, d, adverb } = u;
  const subjects = subjectsOf(s);
  const base = `${s.name} has ${d.en}.`;
  const forms: Record<Adverb, readonly string[]> = {
    ever: subjects.map((n) => `Has ${n} ever ${d.en}`),
    never: subjects.flatMap((n) =>
      ['has never', '’s never', 'hasn’t ever', 'has not ever'].map(
        (a) => `${cap(n)}${a.startsWith('’') ? '' : ' '}${a} ${d.en}`,
      ),
    ),
    already: subjects.flatMap((n) => [
      `${cap(n)} has already ${d.en}`,
      `${cap(n)}’s already ${d.en}`,
      `${cap(n)} has ${d.en} already`,
      `${cap(n)}’s ${d.en} already`,
    ]),
    yet: subjects.flatMap((n) => [
      ...['hasn’t', 'has not'].flatMap((a) => [`${cap(n)} ${a} ${d.en} yet`, `${cap(n)} ${a} yet ${d.en}`]),
      `${cap(n)}’s not ${d.en} yet`,
      `${cap(n)}’s not yet ${d.en}`,
    ]),
  };
  const answers: Record<Adverb, string> = {
    ever: `Has ${s.name} ever ${d.en}?`,
    never: `${s.name} has never ${d.en}.`,
    already: `${s.name} has already ${d.en}.`,
    yet: `${s.name} hasn’t ${d.en} yet.`,
  };
  const wrong: Record<Adverb, readonly (readonly [string, string])[]> = {
    ever: [
      [`Has ${s.name} ${d.en} ever`, 'ever se place devant le participe passé.'],
      [`Did ${s.name} ever ${d.en}`, WHY_DID],
    ],
    never: [
      [`${s.name} hasn’t never ${d.en}`, 'never est déjà négatif : n’ajoute pas une deuxième négation.'],
      [`${s.name} never has ${d.en}`, 'never se place après has.'],
    ],
    already: [
      [`${s.name} already has ${d.en}`, 'already se place après has.'],
      [`${s.name} has ${d.en} yet`, WHY_ADVERB.yet],
    ],
    yet: [
      [`${s.name} has ${d.en} yet`, 'Il manque la négation sur has.'],
      [`${s.name} hasn’t ${d.en} already`, WHY_ADVERB.yet],
    ],
  };
  const traps = wrong[adverb].map(([text, why]) => ({ text, why }));
  const question = adverb === 'ever';
  return {
    prompt: `Transforme la phrase « ${base} » pour dire : « ${u.fr} »`,
    answer: { kind: 'text', accepted: question ? asked(forms.ever) : dotted(forms[adverb]) },
    traps: question ? askedTraps(traps) : dottedTraps(traps),
    hint: 'Choisis le bon mot, puis sa place. La phrase doit-elle devenir négative ou interrogative ?',
    steps: adverbSteps(u, `Écris la phrase : **${answers[adverb]}**`),
  };
}

function everDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const [a, b] = some(rng, TASKS, 2) as [Deed, Deed];
  const e = rng.pick(EXPERIENCES);
  const rows = rng.shuffle([
    { line: `« ${a.done} » : c’est fait.`, gap: gap(`${s.name} has `, ` ${a.en}.`, 'already') },
    { line: `« ${b.done} » : pas encore.`, gap: gap(`${s.name} hasn’t ${b.en} `, '.', 'yet') },
    {
      line: `« ${e.done} » : pas une seule fois dans sa vie.`,
      gap: gap(`${s.name} has `, ` ${e.en}.`, 'never', 'not ever'),
    },
    { line: `Question pour toi : « ${e.done} », au moins une fois ?`, gap: gap('Have you ', ` ${e.en}?`, 'ever') },
  ]);
  const gaps = rows.map((r) => r.gap);
  return {
    prompt: `Lis les notes sur ${s.name}, puis complète chaque phrase avec le mot qui convient.`,
    figure: { kind: 'document', title: `Notes about ${s.name}`, lines: rows.map((r) => r.line), credit: WRITTEN },
    answer: story(gaps),
    hint: 'Associe chaque ligne des notes à une phrase, dans le même ordre.',
    steps: [
      'Lis les notes dans l’ordre des phrases.',
      'Distingue le fait réalisé, l’attente, l’absence totale et la question.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const adverbs: Skill = {
  id: 'a4-pp-ever-yet',
  title: 'Ever, never, already, yet',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Ever** (dans une question) et **never** (jamais) parlent de ton expérience.',
      '**Already** dit que c’est fait ; **yet**, en fin de phrase, sert à la négation et à la question.',
    ],
    source: source('ever, never, already et yet avec le present perfect', '« Present perfect », « already and yet »'),
    sources: [PROG, 'bc-present-perfect-ref', 'bc-present-perfect', 'bc-already-yet'],
  },
  sens: [
    sens(
      'usage',
      'Avec ever, tu parles d’une expérience vécue jusqu’à maintenant.',
      'bc-present-perfect-ref',
      'We often use the adverb ever to talk about experience up to the present:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return everSpot(rng);
    if (level === 2) return everChoose(rng);
    if (level === 3) return everType(rng);
    if (level === 4) return everRewrite(rng);
    return everDocument(rng);
  },
};

export const ENGLISH_PERFECT_4E_CHAPTER: Chapter = {
  id: 'a4-present-perfect',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Le present perfect',
  skills: [formation, forSince, eitherTense, adverbs],
};
