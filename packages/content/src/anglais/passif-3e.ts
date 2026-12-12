import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, some } from './temps.ts';
import { WRITTEN } from './outils-5e.ts';
import { gap, qcm, sens, solutions, story, typed, type Gap } from './outils-4e.ts';
import { IRREGULAR_VERBS, regularised } from './verbs.ts';

/**
 * Anglais 3e — « La voix passive » (lot an-3e-04, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles : British Council (voir passif-3e-faits.ts).
 */
const PROG = 'anglais-college-2025';
const PASSIVES = 'bc-passives';
const VOICE = 'bc-active-passive';
const PRONOUNS = 'bc-personal-pronouns';
const IRR = 'british-council-irregular-verbs';
const reference = (detail: string) =>
  `Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e — ${detail}. Règles : British Council, « Passives » et « Active and passive voice ».`;

interface Wrong {
  readonly text: string;
  readonly why: string;
}
const wrong = (text: string, why: string): Wrong => ({ text, why });
const choices = (list: readonly Wrong[]) => list.map((w) => ({ label: w.text, why: w.why }));

type Make = (rng: Rng) => QuestionDraft;
const pickLevel = (level: Level, rng: Rng, by: readonly [Make, Make, Make, Make, Make]) => at(by, level - 1)(rng);

// ——— QCM et saisie communs ———
interface Choose {
  readonly prompt: string;
  readonly right: string;
  readonly wrong: readonly Wrong[];
}
function choose(rng: Rng, list: readonly Choose[], hint: string, steps: readonly [string, string]): QuestionDraft {
  const c = rng.pick(list);
  return qcm(rng, c.prompt, c.right, choices(c.wrong), {
    hint,
    steps: [...steps, `Choisis : **${c.right}**`],
  });
}

interface Write {
  readonly prompt: string;
  readonly accepted: readonly string[];
  readonly traps: readonly Wrong[];
}
function write(rng: Rng, list: readonly Write[], hint: string, how: readonly [string, string]): QuestionDraft {
  const w = rng.pick(list);
  return typed(w.prompt, w.accepted, w.traps, hint, [
    'Lis la consigne et la phrase en entier.',
    ...how,
    `Écris : **${at(w.accepted, 0)}**`,
  ]);
}

/** Document : une phrase à un trou par groupe, dans un ordre variable ; les quatre cas sont toujours présents. */
interface Line {
  readonly note: string;
  readonly gap: Gap;
}
const line = (note: string, before: string, after: string, ...accepted: string[]): Line => ({
  note,
  gap: gap(before, after, ...accepted),
});
interface Sheet {
  readonly title: string;
  readonly prompt: string;
  readonly hint: string;
  readonly how: readonly [string, string];
}
function documentTask(rng: Rng, groups: readonly (readonly Line[])[], sheet: Sheet): QuestionDraft {
  const lines = some(
    rng,
    groups.map((g) => rng.pick(g)),
    groups.length,
  );
  const gaps = lines.map((l, i) => ({ ...l.gap, before: `${i + 1}. ${l.gap.before}` }));
  return {
    prompt: sheet.prompt,
    figure: { kind: 'document', title: sheet.title, lines: lines.map((l) => l.note), credit: WRITTEN },
    answer: story(gaps),
    traps: [],
    hint: sheet.hint,
    steps: [
      'Lis chaque note avant de compléter sa phrase.',
      ...sheet.how,
      `Écris dans l’ordre : **${solutions(gaps)}**`,
    ],
  };
}

// ——— Formes de be et du participe passé ———
type Tense = 'present' | 'past';
/** Personne du sujet : I, une seule personne ou chose, plusieurs. */
type Who = 'I' | 'one' | 'many';

const BE: Record<Tense, Record<Who, string>> = {
  present: { I: 'am', one: 'is', many: 'are' },
  past: { I: 'was', one: 'was', many: 'were' },
};
/** Contractions courantes à l’écrit ; après un nom pluriel, « are » reste entier. */
const SHORT: Partial<Record<Who, string>> = { I: '’m', one: '’s' };

/** Toutes les écritures du groupe verbal passif : be (contracté ou non au présent), not, participe passé. */
export function passiveForms(tense: Tense, who: Who, negative: boolean, participle: string): string[] {
  const be = BE[tense][who];
  const not = negative ? 'not ' : '';
  const short = tense === 'present' ? SHORT[who] : undefined;
  const joined = negative && !(who === 'I' && tense === 'present') ? [`${be}n’t ${participle}`] : [];
  return [`${be} ${not}${participle}`, ...joined, ...(short ? [`${short} ${not}${participle}`] : [])];
}

/** Formes d’un verbe : participe et prétérit du tableau cité (verbs.ts), sinon en -ed ou -d. */
export function verbForms(base: string) {
  const found = IRREGULAR_VERBS.find((v) => v.base === base);
  const regular = regularised(base);
  return {
    past: found?.past[0] ?? regular,
    participle: found?.participle ?? regular,
    regular,
    irregular: found !== undefined,
  };
}

const WHY_NUMBER = 'Accorde be avec le sujet : un seul ou plusieurs ?';
const WHY_ING = 'La forme en -ing ne fait pas ce passif : il faut le participe passé.';
const WHY_BASE = 'Après be, le passif demande le participe passé, pas le verbe tel quel.';
const WHY_ACTIVE = 'Cette forme est active : le sujet ferait l’action.';
const WHY_TENSE_NOW = 'La phrase est au présent : be doit rester au présent.';
const WHY_TENSE_PAST = 'La phrase est au passé : be passe au prétérit.';
const WHY_PARTICIPLE = 'Ce verbe est irrégulier : prends son participe passé, la troisième forme (go, went, gone).';

const ingOf = (base: string) => (base.endsWith('e') && !base.endsWith('ee') ? `${base.slice(0, -1)}ing` : `${base}ing`);

/** [début de phrase, personne, verbe, suite]. */
type Row = readonly [string, Who, string, string];

/** Erreurs typiques d’un groupe verbal passif. */
function passiveTraps(tense: Tense, [, who, base]: Row): Wrong[] {
  const { past, participle, irregular, regular } = verbForms(base);
  const be = BE[tense][who];
  const other = BE[tense === 'present' ? 'past' : 'present'][who];
  const swapped = BE[tense][who === 'many' ? 'one' : 'many'];
  return [
    wrong(`${swapped} ${participle}`, WHY_NUMBER),
    wrong(`${other} ${participle}`, tense === 'present' ? WHY_TENSE_NOW : WHY_TENSE_PAST),
    wrong(`${be} ${base}`, WHY_BASE),
    wrong(`${be} ${ingOf(base)}`, WHY_ING),
    wrong(tense === 'present' ? (who === 'one' ? `${base}s` : base) : past, WHY_ACTIVE),
    ...(irregular && past !== participle ? [wrong(`${be} ${past}`, WHY_PARTICIPLE)] : []),
    ...(irregular && regular !== participle ? [wrong(`${be} ${regular}`, WHY_PARTICIPLE)] : []),
  ];
}

const writes = (tense: Tense, label: string, rows: readonly Row[]): Write[] =>
  rows.map((row) => {
    const [start, who, base, rest] = row;
    return {
      prompt: `Écris le groupe verbal ${label}, avec be (verbe : ${base}) : « ${start} … ${rest} »`,
      accepted: passiveForms(tense, who, false, verbForms(base).participle),
      traps: passiveTraps(tense, row),
    };
  });

/** QCM à quatre formes : juste, mauvais accord, -ing, verbe sans terminaison ou mauvais temps. */
const forms = (tense: Tense, label: string, rows: readonly Row[]): Choose[] =>
  rows.map(([start, who, base, rest]) => {
    const { participle } = verbForms(base);
    const be = BE[tense][who];
    return {
      prompt: `Choisis la forme du ${label} : « ${start} … ${rest} »`,
      right: `${be} ${participle}`,
      wrong: [
        wrong(`${BE[tense][who === 'many' ? 'one' : 'many']} ${participle}`, WHY_NUMBER),
        wrong(`${be} ${ingOf(base)}`, WHY_ING),
        tense === 'present'
          ? wrong(`${be} ${base}`, WHY_BASE)
          : wrong(`${BE.present[who]} ${participle}`, WHY_TENSE_PAST),
      ],
    };
  });

// ——— 1. Passif au présent ———
/** [thème, phrase passive, phrase active, phrase en be + ing]. */
const PRESENT_SENTENCES = [
  ['les fenêtres', 'The windows are cleaned.', 'They clean the windows.', 'They are cleaning the windows.'],
  ['le jardin', 'The garden is watered.', 'Tom waters the garden.', 'Tom is watering the garden.'],
  ['les billets', 'The tickets are checked.', 'A guard checks the tickets.', 'A guard is checking the tickets.'],
  ['le repas', 'Lunch is served.', 'The cook serves lunch.', 'The cook is serving lunch.'],
  ['les vélos', 'The bikes are repaired.', 'Maya repairs the bikes.', 'Maya is repairing the bikes.'],
  ['la salle', 'The room is painted.', 'We paint the room.', 'We are painting the room.'],
  ['les colis', 'The parcels are delivered.', 'Emir delivers the parcels.', 'Emir is delivering the parcels.'],
  ['le match', 'The match is recorded.', 'Lisa records the match.', 'Lisa is recording the match.'],
] as const;

const PRESENT_SPOT: readonly Choose[] = PRESENT_SENTENCES.map(([theme, passive, active, ing]) => ({
  prompt: `Choisis la phrase au passif présent (thème : ${theme}).`,
  right: passive,
  wrong: [
    wrong(active, 'Ici le sujet fait l’action : c’est la voix active.'),
    wrong(ing, 'be suivi de -ing montre une action en cours : le sujet agit.'),
  ],
}));

const PRESENT_PICKS = forms('present', 'passif présent', [
  ['The windows', 'many', 'wash', 'every week.'],
  ['The garden', 'one', 'water', 'every evening.'],
  ['The tickets', 'many', 'check', 'at the door.'],
  ['The library', 'one', 'visit', 'every day.'],
  ['The bins', 'many', 'collect', 'on Mondays.'],
  ['The classroom', 'one', 'paint', 'every summer.'],
  ['The meals', 'many', 'serve', 'at noon.'],
  ['The match', 'one', 'record', 'for the club.'],
]);

const PRESENT_WRITES = writes('present', 'au passif, au présent simple', [
  ['The fence', 'one', 'paint', 'every spring.'],
  ['The bikes', 'many', 'repair', 'in this shop.'],
  ['The parcels', 'many', 'deliver', 'in the morning.'],
  ['The pool', 'one', 'test', 'every morning.'],
  ['The flowers', 'many', 'plant', 'in April.'],
  ['The homework', 'one', 'collect', 'on Fridays.'],
  ['The photos', 'many', 'print', 'at school.'],
  ['The song', 'one', 'play', 'on the radio.'],
]);

const PRESENT_HARD = writes('present', 'au passif, au présent simple', [
  ['The bread', 'one', 'make', 'here.'],
  ['These books', 'many', 'sell', 'in this shop.'],
  ['The letters', 'many', 'send', 'on Mondays.'],
  ['History', 'one', 'teach', 'in room two.'],
  ['The costumes', 'many', 'wear', 'in the school play.'],
  ['The bikes', 'many', 'keep', 'behind the gym.'],
  ['The class diary', 'one', 'write', 'every week.'],
  ['The prizes', 'many', 'choose', 'by the pupils.'],
  ['Many shells', 'many', 'find', 'on this beach.'],
  ['The photos', 'many', 'take', 'at the end of the year.'],
  ['I', 'I', 'teach', 'by a great coach.'],
]);

/** Une phrase d’un document : note, début et fin, personne, négation, verbe. */
const noted = (
  tense: Tense,
  [note, before, after]: readonly [string, string, string],
  who: Who,
  negative: boolean,
  base: string,
): Line =>
  line(`${note} (verbe : ${base})`, before, after, ...passiveForms(tense, who, negative, verbForms(base).participle));

const PRESENT_DOC: readonly (readonly Line[])[] = [
  [
    noted('present', ['Cleaning plan: the hall, yes.', 'The hall ', ' every evening.'], 'one', false, 'clean'),
    noted('present', ['Garden plan: the garden, yes.', 'The garden ', ' every morning.'], 'one', false, 'water'),
    noted('present', ['Sports plan: the pool, yes.', 'The pool ', ' every Monday.'], 'one', false, 'test'),
  ],
  [
    noted('present', ['School shop: pencils, yes.', 'Pencils ', ' all year.'], 'many', false, 'sell'),
    noted('present', ['Art club: posters by hand, yes.', 'The posters ', ' by hand.'], 'many', false, 'make'),
    noted('present', ['Office: reports, yes.', 'The reports ', ' every Friday.'], 'many', false, 'send'),
  ],
  [
    noted('present', ['Library rule: lunch, no.', 'Lunch ', ' in the library.'], 'one', true, 'serve'),
    noted('present', ['Club rule: filming the meeting, no.', 'The meeting ', '.'], 'one', true, 'record'),
    noted('present', ['Night rule: the heating, no.', 'The heating ', ' at night.'], 'one', true, 'use'),
  ],
  [
    noted('present', ['Museum rule: photos, no.', 'Photos ', ' inside.'], 'many', true, 'take'),
    noted('present', ['Class rule: caps, no.', 'Caps ', ' in class.'], 'many', true, 'wear'),
    noted('present', ['Shop notice: tickets here, no.', 'Tickets ', ' here.'], 'many', true, 'sell'),
  ],
];

const HOW_PRESENT: readonly [string, string] = [
  'Choisis be : am avec I, is pour un seul, are pour plusieurs.',
  'Ajoute le participe passé : ici, le verbe suivi de -ed.',
];

const presentSkill: Skill = {
  id: 'a3-passif-present',
  title: 'Former le passif au présent',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'À la **voix passive**, le sujet subit l’action.',
      'Au présent, écris am, is ou are, puis le **participe passé** : English is spoken here.',
      'Pour dire non, place not juste après am, is ou are.',
    ],
    source: reference('la voix passive au présent'),
    sources: [PROG, PASSIVES, VOICE, IRR],
  },
  sens: [
    sens(
      'usage',
      'Le passif sert quand tu ignores qui agit, ou que tu préfères ne pas le dire.',
      PASSIVES,
      "when we prefer not to mention who or what does the action (for example, it's not known, it's obvious or we don't want to say)",
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, PRESENT_SPOT, 'Cherche la phrase dont le sujet ne fait pas l’action.', [
          'Repère le sujet de chaque phrase.',
          'Cherche un sujet qui **subit** l’action, avec am, is ou are.',
        ]),
      (r) =>
        choose(r, PRESENT_PICKS, 'Le sujet : un seul ou plusieurs ? Puis regarde la fin du verbe.', [
          'Regarde le sujet : un seul ou plusieurs ?',
          'Prends is pour un seul, are pour plusieurs, puis le **participe passé**.',
        ]),
      (r) => write(r, PRESENT_WRITES, 'Deux mots : un petit verbe accordé, puis la forme en -ed.', HOW_PRESENT),
      (r) =>
        write(r, PRESENT_HARD, 'Ce verbe est irrégulier : pense à sa troisième forme, son participe passé.', [
          'Choisis be : am avec I, is pour un seul, are pour plusieurs.',
          'Cherche le participe passé irrégulier du verbe.',
        ]),
      (r) =>
        documentTask(r, PRESENT_DOC, {
          title: 'School notices',
          prompt: 'Entraînement brevet. Complète au passif, au présent simple, avec be : ajoute not si la note dit no.',
          hint: 'Pour chaque note : un ou plusieurs ? Puis yes ou no ?',
          how: [
            'Écris is pour un seul, are pour plusieurs ; si la note dit no, ajoute not après.',
            'Ajoute le participe passé du verbe de la note.',
          ],
        }),
    ]),
};

// ——— 2. Passif au prétérit ———
/** [thème, passif au prétérit, actif au prétérit, passif au présent]. */
const PAST_SENTENCES = [
  ['le pont', 'The bridge was built in 1900.', 'They built the bridge in 1900.', 'The bridge is built of stone.'],
  ['les lettres', 'The letters were sent.', 'Tom sent the letters.', 'The letters are sent.'],
  ['le gâteau', 'The cake was made.', 'Lisa made the cake.', 'The cake is made with eggs.'],
  ['les photos', 'The photos were taken.', 'Emir took the photos.', 'The photos are taken at school.'],
  ['la chanson', 'The song was written.', 'Maya wrote the song.', 'The song is written in English.'],
  ['les billets', 'The tickets were sold.', 'A guard sold the tickets.', 'The tickets are sold online.'],
  ['les clés', 'The keys were found.', 'My sister found the keys.', 'The keys are kept here.'],
  ['le mur', 'The wall was painted.', 'We painted the wall.', 'The wall is painted every year.'],
] as const;

const PAST_SPOT: readonly Choose[] = PAST_SENTENCES.map(([theme, passive, active, present]) => ({
  prompt: `Choisis la phrase au passif prétérit (thème : ${theme}).`,
  right: passive,
  wrong: [
    wrong(active, 'Ici le sujet fait l’action : c’est la voix active.'),
    wrong(present, 'is et are sont au présent : cherche was ou were.'),
  ],
}));

const PAST_PICKS = forms('past', 'passif prétérit', [
  ['The streets', 'many', 'clean', 'yesterday.'],
  ['The museum', 'one', 'paint', 'last year.'],
  ['The windows', 'many', 'wash', 'last Monday.'],
  ['The match', 'one', 'record', 'last Saturday.'],
  ['The guests', 'many', 'invite', 'last night.'],
  ['The tree', 'one', 'plant', 'in 2020.'],
  ['The bikes', 'many', 'repair', 'last week.'],
  ['The door', 'one', 'lock', 'at six yesterday.'],
]);

const PAST_WRITES = writes('past', 'au passif, au prétérit simple', [
  ['The parcels', 'many', 'deliver', 'yesterday.'],
  ['The roof', 'one', 'repair', 'last winter.'],
  ['The results', 'many', 'announce', 'on Friday.'],
  ['The garden', 'one', 'water', 'last night.'],
  ['The hall', 'one', 'decorate', 'for the party last week.'],
  ['The costumes', 'many', 'wash', 'after the show yesterday.'],
  ['The cake', 'one', 'bake', 'last Sunday.'],
  ['The posters', 'many', 'print', 'last week.'],
]);

const PAST_HARD = writes('past', 'au passif, au prétérit simple', [
  ['The bridge', 'one', 'build', 'in 1900.'],
  ['The invitations', 'many', 'send', 'last Tuesday.'],
  ['The keys', 'many', 'find', 'under a chair yesterday.'],
  ['The tickets', 'many', 'sell', 'in one hour last night.'],
  ['The poem', 'one', 'write', 'in 1850.'],
  ['The photos', 'many', 'take', 'last summer.'],
  ['The cakes', 'many', 'eat', 'at lunch yesterday.'],
  ['The first prize', 'one', 'give', 'to Maya last June.'],
  ['The winners', 'many', 'choose', 'last night.'],
  ['This picture', 'one', 'draw', 'by a child in 2019.'],
]);

const PAST_DOC: readonly (readonly Line[])[] = [
  [
    noted('past', ['Archive card: the old tower, yes.', 'The old tower ', ' in 1850.'], 'one', false, 'build'),
    noted('past', ['Diary: the first letter, yes.', 'The first letter ', ' in 1902.'], 'one', false, 'write'),
    noted('past', ['Museum file: the map, yes.', 'The map ', ' in 1910.'], 'one', false, 'draw'),
  ],
  [
    noted('past', ['Photo album: the first pictures, yes.', 'The first pictures ', ' in 1920.'], 'many', false, 'take'),
    noted('past', ['Fair report: old books, yes.', 'Old books ', ' at the fair last May.'], 'many', false, 'sell'),
    noted('past', ['Post log: the cards, yes.', 'The cards ', ' last December.'], 'many', false, 'send'),
  ],
  [
    noted('past', ['Report: roof repairs, no.', 'The roof ', ' last winter.'], 'one', true, 'repair'),
    noted('past', ['Report: painting the gate, no.', 'The gate ', ' last spring.'], 'one', true, 'paint'),
    noted('past', ['Report: opening the tower, no.', 'The tower ', ' to visitors last year.'], 'one', true, 'open'),
  ],
  [
    noted('past', ['Police note: the lost keys, no.', 'The keys ', ' last week.'], 'many', true, 'find'),
    noted('past', ['Staff note: cleaning the halls, no.', 'The halls ', ' yesterday.'], 'many', true, 'clean'),
    noted('past', ['Club note: inviting the parents, no.', 'The parents ', ' last month.'], 'many', true, 'invite'),
  ],
];

const preteritSkill: Skill = {
  id: 'a3-passif-preterit',
  title: 'Former le passif au prétérit',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Au passif **prétérit**, écris was ou were, puis le **participe passé** : The match was cancelled.',
      'Choisis was pour un sujet singulier, were pour un pluriel.',
      'Seul be change de temps : le participe passé garde la même forme.',
    ],
    source: reference('la voix passive au prétérit'),
    sources: [PROG, PASSIVES, VOICE, IRR],
  },
  sens: [
    sens(
      'metier',
      'On rencontre le passif dans les écrits scientifiques ou d’un style soutenu.',
      PASSIVES,
      'in more formal or scientific writing.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, PAST_SPOT, 'Cherche une phrase passée dont le sujet ne fait pas l’action.', [
          'Repère la phrase qui parle du passé.',
          'Cherche un sujet qui **subit** l’action, avec was ou were.',
        ]),
      (r) =>
        choose(r, PAST_PICKS, 'Repère le moment, puis demande-toi : un seul sujet ou plusieurs ?', [
          'Repère le moment passé et le nombre du sujet.',
          'Prends was pour un seul, were pour plusieurs, puis le **participe passé**.',
        ]),
      (r) =>
        write(r, PAST_WRITES, 'Le moment est passé : accorde le petit verbe, puis ajoute la terminaison.', [
          'Choisis was pour un seul, were pour plusieurs.',
          'Ajoute le participe passé : ici, le verbe suivi de -ed ou -d.',
        ]),
      (r) =>
        write(r, PAST_HARD, 'Ce verbe est irrégulier : cherche sa troisième forme.', [
          'Choisis was pour un seul, were pour plusieurs.',
          'Cherche le participe passé irrégulier du verbe.',
        ]),
      (r) =>
        documentTask(r, PAST_DOC, {
          title: 'Town archive',
          prompt:
            'Entraînement brevet. Complète au passif, au prétérit simple, avec be : ajoute not si la note dit no.',
          hint: 'Pour chaque note : un ou plusieurs ? Puis yes ou no ?',
          how: [
            'Écris was pour un seul, were pour plusieurs ; si la note dit no, ajoute not après.',
            'Ajoute le participe passé du verbe de la note.',
          ],
        }),
    ]),
};

// ——— 3. by + agent ———
/** [phrase, auteur nommé après by, sujet de la phrase]. */
const BY_FIND = [
  ['The cake was made by Lisa.', 'Lisa', 'the cake'],
  ['The song was written by a young singer.', 'a young singer', 'the song'],
  ['The match was won by our team.', 'our team', 'the match'],
  ['The photos were taken by my uncle.', 'my uncle', 'the photos'],
  ['The poster was drawn by Emir.', 'Emir', 'the poster'],
  ['The letters were sent by the school.', 'the school', 'the letters'],
] as const;
const NOBODY = 'Personne n’est nommé';

const BY_SPOT: readonly Choose[] = [
  ...BY_FIND.map(([sentence, agent, subject]) => ({
    prompt: `Choisis qui fait l’action dans : « ${sentence} »`,
    right: agent,
    wrong: [
      wrong(subject, 'Ce mot est le sujet : il subit l’action.'),
      wrong(NOBODY, 'Regarde après by : l’auteur de l’action est écrit.'),
    ],
  })),
  ...(
    [
      ['The bridge was built in 1900.', 'the bridge', '1900'],
      ['The windows were broken last night.', 'the windows', 'last night'],
    ] as const
  ).map(([sentence, subject, time]) => ({
    prompt: `Choisis qui fait l’action dans : « ${sentence} »`,
    right: NOBODY,
    wrong: [
      wrong(subject, 'Ce mot est le sujet : il subit l’action.'),
      wrong(time, 'Ces mots disent quand, pas qui agit.'),
    ],
  })),
];

/** [phrase en français, sujet anglais, verbe au passif, auteur, verbe seul]. */
const BY_ORDER = [
  ['C’est Emir qui a marqué le but.', 'The goal', 'was scored', 'Emir', 'scored'],
  ['C’est Lisa qui a cuisiné le repas.', 'The meal', 'was cooked', 'Lisa', 'cooked'],
  ['C’est Tom qui a peint le mur.', 'The wall', 'was painted', 'Tom', 'painted'],
  ['C’est Maya qui a ouvert la porte.', 'The door', 'was opened', 'Maya', 'opened'],
  ['C’est un voisin qui a réparé le vélo.', 'The bike', 'was repaired', 'a neighbour', 'repaired'],
  ['C’est le gardien qui a fermé la salle.', 'The room', 'was closed', 'the guard', 'closed'],
  ['C’est la classe qui a planté l’arbre.', 'The tree', 'was planted', 'the class', 'planted'],
  ['C’est un élève qui a nettoyé la table.', 'The table', 'was cleaned', 'a pupil', 'cleaned'],
] as const;

const capital = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const lower = (s: string) => (s.startsWith('The ') ? `the ${s.slice(4)}` : s);

const BY_PICKS: readonly Choose[] = BY_ORDER.map(([fr, subject, verb, agent, active]) => ({
  prompt: `Choisis la phrase qui dit : « ${fr} »`,
  right: `${subject} ${verb} by ${agent}.`,
  wrong: [
    wrong(
      `${capital(agent)} ${verb} by ${lower(subject)}.`,
      'Les rôles sont inversés : après by vient celui qui agit.',
    ),
    wrong(`${subject} ${verb} from ${agent}.`, 'from dit une origine : pour l’auteur, emploie by.'),
    wrong(`${subject} ${active} ${agent}.`, 'Sans was ni by, la chose ferait l’action.'),
  ],
}));

/** [début de phrase, auteur]. */
const BY_AGENTS = [
  ['The picture was painted', 'my sister'],
  ['The song was written', 'a young singer'],
  ['The goal was scored', 'our captain'],
  ['The cake was made', 'my grandfather'],
  ['The lesson was prepared', 'our teacher'],
  ['The photos were taken', 'a journalist'],
  ['The garden is watered', 'the neighbours'],
  ['The tickets are checked', 'a guard'],
] as const;

const agentTraps = (agent: string): Wrong[] => [
  wrong(`from ${agent}`, 'from dit une origine : pour l’auteur, un autre mot s’impose.'),
  wrong(`with ${agent}`, 'with indique un outil ou un compagnon, pas l’auteur.'),
  wrong(`of ${agent}`, 'of ne présente pas celui qui agit au passif.'),
  wrong(agent, 'Il manque le mot qui annonce l’auteur.'),
];

const BY_WRITES: readonly Write[] = BY_AGENTS.map(([start, agent]) => ({
  prompt: `Complète pour dire qui fait l’action (auteur : ${agent}) : « ${start} … . »`,
  accepted: [`by ${agent}`],
  traps: agentTraps(agent),
}));

/** [début de phrase, auteur affiché, pronom complément, pronom sujet]. */
const BY_PRONOUN_ROWS = [
  ['The window was broken', 'Tom', 'him', 'he'],
  ['The robot was built', 'Lisa', 'her', 'she'],
  ['The poster was made', 'Tom and Lisa', 'them', 'they'],
  ['The song was written', 'Maya', 'her', 'she'],
  ['The goal was scored', 'Emir', 'him', 'he'],
  ['The cakes were baked', 'the pupils', 'them', 'they'],
  ['The photo was taken', 'my friends and me', 'us', 'we'],
  ['The letter was sent', 'moi', 'me', 'I'],
] as const;

const BY_PRONOUNS: readonly Write[] = BY_PRONOUN_ROWS.map(([start, agent, object, subject]) => ({
  prompt: `Complète avec by et un pronom qui remplace l’auteur (auteur : ${agent}) : « ${start} … . »`,
  accepted: [`by ${object}`],
  traps: [
    wrong(`by ${subject}`, 'Ce pronom est un sujet : après by, prends la forme complément.'),
    wrong(`from ${object}`, 'from dit une origine : pour l’auteur, un autre mot s’impose.'),
    wrong(object, 'Il manque le mot qui annonce l’auteur.'),
  ],
}));

/** Niveau 5 : la note à la voix active devient une phrase passive avec by. */
const byNote = (note: string, base: string, before: string, who: Who, agent: string): Line =>
  line(
    note,
    before,
    '.',
    ...passiveForms('past', who, false, verbForms(base).participle).map((f) => `${f} by ${agent}`),
  );

const BY_DOC: readonly (readonly Line[])[] = [
  [
    byNote('Maya wrote the song.', 'write', 'The song ', 'one', 'Maya'),
    byNote('Tom drew the map.', 'draw', 'The map ', 'one', 'Tom'),
    byNote('Lisa took the best photo.', 'take', 'The best photo ', 'one', 'Lisa'),
  ],
  [
    byNote('Emir drew the posters.', 'draw', 'The posters ', 'many', 'Emir'),
    byNote('Maya took the pictures.', 'take', 'The pictures ', 'many', 'Maya'),
    byNote('Lisa chose the books.', 'choose', 'The books ', 'many', 'Lisa'),
  ],
  [
    byNote('She made the model.', 'make', 'The model ', 'one', 'her'),
    byNote('He broke the cup.', 'break', 'The cup ', 'one', 'him'),
    byNote('They built the stage.', 'build', 'The stage ', 'one', 'them'),
  ],
  [
    byNote('We ate the sandwiches.', 'eat', 'The sandwiches ', 'many', 'us'),
    byNote('He wrote the emails.', 'write', 'The emails ', 'many', 'him'),
    byNote('They sent the cards.', 'send', 'The cards ', 'many', 'them'),
  ],
];

const bySkill: Skill = {
  id: 'a3-passif-by',
  title: 'Dire qui agit : by',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Au passif, by annonce qui fait l’action : The film was directed by a woman.',
      'Après by, utilise un **pronom complément**, jamais un pronom sujet.',
      'Si l’auteur est inconnu ou inutile à dire, la phrase peut s’arrêter sans by.',
    ],
    source: reference('la voix passive et le complément introduit par by'),
    sources: [PROG, PASSIVES, VOICE, PRONOUNS, IRR],
  },
  sens: [
    sens(
      'savais-tu',
      'Au passif, tu n’es pas toujours obligé de dire qui ou quoi a fait l’action.',
      PASSIVES,
      'It is not always necessary to add who or what did the action.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, BY_SPOT, 'Un petit mot annonce celui qui agit. Est-il là ?', [
          'Cherche le mot **by** dans la phrase.',
          'Lis ce qui le suit ; sans lui, personne n’est nommé.',
        ]),
      (r) =>
        choose(r, BY_PICKS, 'La chose qui subit ouvre la phrase ; l’auteur la termine.', [
          'Place d’abord la chose qui **subit** l’action.',
          'Cherche l’auteur annoncé par by, à la fin.',
        ]),
      (r) =>
        write(r, BY_WRITES, 'Pense au mot qui présente celui qui agit au passif.', [
          'Place **by** devant l’auteur de l’action.',
          'Recopie l’auteur en entier, sans changer ses mots.',
        ]),
      (r) =>
        write(r, BY_PRONOUNS, 'Pense à la forme du pronom utilisée après un petit mot comme with.', [
          'Remplace l’auteur par un **pronom complément** : me, him, her, us ou them.',
          'Écris by devant ce pronom.',
        ]),
      (r) =>
        documentTask(r, BY_DOC, {
          title: 'Who did what?',
          prompt:
            'Entraînement brevet. Complète au passif, au prétérit simple : be, participe passé, by et l’auteur (garde les noms).',
          hint: 'Garde le nom de l’auteur. Un pronom sujet change de forme après le mot qui l’annonce.',
          how: [
            'Choisis was ou were, puis le participe passé du verbe de la note.',
            'Ajoute by et l’auteur ; transforme un pronom sujet en pronom complément.',
          ],
        }),
    ]),
};

// ——— 4. Passif ou actif ———
/** [thème, phrase active, phrase passive, autre active, autre passive]. */
const VOICE_SENTENCES = [
  [
    'le gâteau',
    'Lisa made the cake.',
    'The cake was made by Lisa.',
    'Lisa is making the cake.',
    'The cake is made with eggs.',
  ],
  [
    'le mur',
    'Tom painted the wall.',
    'The wall was painted by Tom.',
    'Tom is painting the wall.',
    'The wall is painted every year.',
  ],
  [
    'la lettre',
    'Maya wrote the letter.',
    'The letter was written by Maya.',
    'Maya is writing the letter.',
    'The letter is written in French.',
  ],
  [
    'les billets',
    'Emir sells the tickets.',
    'The tickets are sold by Emir.',
    'Emir is selling the tickets.',
    'The tickets were sold online.',
  ],
  [
    'le vélo',
    'My uncle repaired the bike.',
    'The bike was repaired by my uncle.',
    'My uncle is repairing the bike.',
    'The bike is repaired in this shop.',
  ],
  [
    'les photos',
    'The pupils took the photos.',
    'The photos were taken by the pupils.',
    'The pupils are taking the photos.',
    'The photos are taken at school.',
  ],
  [
    'le jardin',
    'We water the garden.',
    'The garden is watered by us.',
    'We are watering the garden.',
    'The garden was watered last night.',
  ],
  [
    'la maison',
    'They built the house.',
    'The house was built by them.',
    'They are building the house.',
    'The house is built of wood.',
  ],
] as const;

const WHY_PASSIVE_PICKED = 'Ici be précède un participe passé : le sujet subit.';
const VOICE_SPOT: readonly Choose[] = VOICE_SENTENCES.flatMap(([theme, active, passive, active2, passive2]) => [
  {
    prompt: `Choisis la phrase à la voix active (thème : ${theme}).`,
    right: active,
    wrong: [wrong(passive, WHY_PASSIVE_PICKED), wrong(passive2, WHY_PASSIVE_PICKED)],
  },
  {
    prompt: `Choisis la phrase à la voix passive (thème : ${theme}).`,
    right: passive,
    wrong: [wrong(active, WHY_ACTIVE), wrong(active2, 'be suivi de -ing montre un sujet qui agit.')],
  },
]);

/** [phrase active, phrase passive, verbe, sujet actif, sujet passif]. */
const VOICE_PAIRS = [
  ['The neighbours … their car every Sunday.', 'Their car … by the neighbours every Sunday.', 'wash', 'many', 'one'],
  ['Our teacher … the tests on Fridays.', 'The tests … by our teacher on Fridays.', 'check', 'one', 'many'],
  ['The children … the plants every day.', 'The plants … by the children every day.', 'water', 'many', 'many'],
  ['A volunteer … the hall every week.', 'The hall … by a volunteer every week.', 'clean', 'one', 'one'],
  ['Two pupils … the old papers on Mondays.', 'The old papers … by two pupils on Mondays.', 'collect', 'many', 'many'],
  ['My aunt … the kitchen every spring.', 'The kitchen … by my aunt every spring.', 'paint', 'one', 'one'],
] as const;

const VOICE_PICKS: readonly Choose[] = VOICE_PAIRS.flatMap(([active, passive, base, doer, thing]) => {
  const done = verbForms(base).participle;
  const third = base.endsWith('ch') || base.endsWith('sh') ? `${base}es` : `${base}s`;
  const right = doer === 'one' ? third : base;
  const wrongNumber = doer === 'one' ? base : third;
  return [
    {
      prompt: `Choisis la forme au présent, active ou passive : « ${active} »`,
      right,
      wrong: [
        wrong(wrongNumber, WHY_NUMBER),
        wrong(`is ${done}`, 'Le sujet agit sur un complément : la voix est active.'),
        wrong(`are ${done}`, 'Le sujet agit sur un complément : la voix est active.'),
      ],
    },
    {
      prompt: `Choisis la forme au présent, active ou passive : « ${passive} »`,
      right: `${BE.present[thing]} ${done}`,
      wrong: [
        wrong(`${BE.present[thing === 'one' ? 'many' : 'one']} ${done}`, WHY_NUMBER),
        wrong(third, 'Le sujet subit l’action : il faut la voix passive.'),
        wrong(base, 'Le sujet subit l’action : il faut la voix passive.'),
      ],
    },
  ];
});

/** [auteur, chose, personne de la chose, verbe, complément, moment]. */
const VOICE_WRITE_ROWS = [
  ['Tom', 'The fence', 'one', 'paint', 'the fence', 'last week'],
  ['Lisa', 'The windows', 'many', 'wash', 'the windows', 'yesterday'],
  ['Emir', 'The bike', 'one', 'repair', 'the bike', 'last night'],
  ['Maya', 'The flowers', 'many', 'plant', 'the flowers', 'in April'],
  ['The guard', 'The door', 'one', 'lock', 'the door', 'at six yesterday'],
] as const;

const VOICE_WRITES: readonly Write[] = VOICE_WRITE_ROWS.flatMap(([doer, thing, who, base, object, time]) => {
  const done = verbForms(base).participle;
  const be = BE.past[who];
  const label = `Écris au prétérit simple, à la voix active ou passive (verbe : ${base}) :`;
  return [
    {
      prompt: `${label} « ${doer} … ${object} ${time}. »`,
      accepted: [done],
      traps: [
        wrong(`${be} ${done}`, 'Le sujet fait l’action : pas besoin de be.'),
        wrong(`was ${ingOf(base)}`, 'La consigne demande le prétérit simple.'),
        wrong(`has ${done}`, 'La consigne demande le prétérit simple.'),
        wrong(base, 'La phrase est passée : change le verbe.'),
      ],
    },
    {
      prompt: `${label} « ${thing} … by ${lower(doer)} ${time}. »`,
      accepted: passiveForms('past', who, false, done),
      traps: [
        wrong(done, 'Le sujet subit l’action : ajoute be au bon temps.'),
        wrong(`${BE.past[who === 'many' ? 'one' : 'many']} ${done}`, WHY_NUMBER),
        wrong(`${BE.present[who]} ${done}`, WHY_TENSE_PAST),
        wrong(`${be} ${ingOf(base)}`, WHY_ING),
      ],
    },
  ];
});

/** [phrase active, sujet passif, personne, temps, verbe, auteur après by]. */
const TRANSFORM_ROWS = [
  ['Tom broke the window.', 'The window', 'one', 'past', 'break', 'Tom'],
  ['Maya writes the newsletter.', 'The newsletter', 'one', 'present', 'write', 'Maya'],
  ['The pupils made these posters.', 'These posters', 'many', 'past', 'make', 'the pupils'],
  ['Lisa takes the photos.', 'The photos', 'many', 'present', 'take', 'Lisa'],
  ['Our neighbour built this wall.', 'This wall', 'one', 'past', 'build', 'our neighbour'],
  ['Emir sells the tickets.', 'The tickets', 'many', 'present', 'sell', 'Emir'],
  ['The chef chose the menu.', 'The menu', 'one', 'past', 'choose', 'the chef'],
  ['My cousins draw the maps.', 'The maps', 'many', 'present', 'draw', 'my cousins'],
] as const;

const VOICE_TRANSFORMS: readonly Write[] = TRANSFORM_ROWS.map(([active, subject, who, tense, base, agent]) => {
  const { participle, past } = verbForms(base);
  const say = (verb: string) => `${subject} ${verb} by ${agent}`;
  const other: Tense = tense === 'present' ? 'past' : 'present';
  const accepted = passiveForms(tense, who, false, participle).map((f) =>
    // La forme contractée se colle au sujet.
    say(f).replace(' ’', '’'),
  );
  return {
    prompt: `Transforme à la voix passive avec be et by, sans changer de temps. Écris toute la phrase : « ${active} »`,
    accepted,
    traps: [
      wrong(`${subject} ${BE[tense][who]} ${participle} ${agent}`, 'Il manque by devant l’auteur.'),
      wrong(`${subject} ${BE[tense][who]} ${participle} from ${agent}`, 'L’auteur est annoncé par by, pas par from.'),
      wrong(say(`${BE[other][who]} ${participle}`), 'Garde le temps de la phrase de départ.'),
      wrong(say(`${BE[tense][who === 'many' ? 'one' : 'many']} ${participle}`), WHY_NUMBER),
      wrong(say(participle), 'Il manque be : il porte le temps du passif.'),
      ...(past === participle ? [] : [wrong(say(`${BE[tense][who]} ${past}`), WHY_PARTICIPLE)]),
    ],
  };
});

/** Une ligne du niveau 5 : titre de la note, verbe et réponses selon la voix. */
const town = (title: string, base: string, before: string, after: string, ...accepted: string[]) =>
  line(`${title} (verbe : ${base})`, before, after, ...accepted);

const VOICE_DOC: readonly (readonly Line[])[] = [
  [
    town('Town news: a new pool', 'build', 'Last year, the town ', ' a new pool.', 'built'),
    town('Town news: the new park', 'open', 'Last month, the mayor ', ' the new park.', 'opened'),
    town('School news: a funny poem', 'write', 'Yesterday, Maya ', ' a funny poem.', 'wrote'),
  ],
  [
    town('Town news: the old bridge', 'repair', 'Last June, the bridge ', ' by a local team.', 'was repaired'),
    town('School news: young trees', 'plant', 'In 2020, the trees ', ' by the pupils.', 'were planted'),
    town('Club news: the cups', 'wash', 'Yesterday, the cups ', ' by Tom.', 'were washed'),
  ],
  [
    town('Daily life: the water', 'check', 'Every morning, a guard ', ' the water.', 'checks'),
    town('Daily life: fish soup', 'make', 'Every Friday, our cook ', ' fish soup.', 'makes'),
    town('Daily life: the plants', 'water', 'Every Monday, the pupils ', ' the plants.', 'water'),
  ],
  [
    town('Notice: tickets', 'sell', 'Every day, the tickets ', ' at the door.', 'are sold'),
    town('Notice: the hall', 'clean', 'Every week, the hall ', ' by volunteers.', 'is cleaned', '’s cleaned'),
    town('Notice: a letter', 'send', 'Every month, a letter ', ' to parents.', 'is sent', '’s sent'),
  ],
];

const voiceSkill: Skill = {
  id: 'a3-passif-actif',
  title: 'Choisir : passif ou actif',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'À la **voix active**, le sujet agit ; à la **voix passive**, il subit.',
      'Pour passer au passif, le **complément d’objet** devient le sujet.',
      'Mets ensuite be au même temps, ajoute le participe passé, puis by si utile.',
    ],
    source: reference('choisir entre voix active et voix passive'),
    sources: [PROG, PASSIVES, VOICE, IRR],
  },
  sens: [
    sens(
      'usage',
      'Passer au passif change ce que ta phrase met en avant.',
      PASSIVES,
      'We use the passive voice to change the focus of the sentence.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, VOICE_SPOT, 'Demande-toi si le sujet agit ou subit.', [
          'Repère le sujet de chaque phrase.',
          'Vérifie s’il **agit** (voix active) ou s’il subit (voix passive).',
        ]),
      (r) =>
        choose(r, VOICE_PICKS, 'Le sujet fait-il l’action ? Un by après le trou aide.', [
          'Demande-toi si le sujet fait l’action ou la **subit**.',
          'S’il subit, prends be et le participe passé ; vérifie ensuite l’accord.',
        ]),
      (r) =>
        write(r, VOICE_WRITES, 'Regarde ce qui suit le trou : une chose touchée, ou by ?', [
          'Demande-toi si le sujet agit : sinon, il **subit**.',
          'Écris le prétérit seul s’il agit, was ou were avec le participe sinon.',
        ]),
      (r) =>
        write(r, VOICE_TRANSFORMS, 'La chose touchée passe en tête. Garde le temps de départ.', [
          'Place le **complément d’objet** en sujet, puis be au même temps.',
          'Ajoute le participe passé, puis by et l’ancien sujet.',
        ]),
      (r) =>
        documentTask(r, VOICE_DOC, {
          title: 'The local paper',
          prompt:
            'Entraînement brevet. Complète à l’actif ou au passif avec be : présent simple pour une habitude actuelle, prétérit pour un fait passé.',
          hint: 'Pour chaque phrase, cherche le moment, puis si le sujet agit.',
          how: [
            'Trouve le temps grâce aux mots comme **last year** ou every day.',
            'Choisis l’actif si le sujet agit, be et le participe passé sinon.',
          ],
        }),
    ]),
};

export const ENGLISH_PASSIVE_3E_CHAPTER: Chapter = {
  id: 'a3-passif',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'La voix passive',
  skills: [presentSkill, preteritSkill, bySkill, voiceSkill],
};
