import type { Chapter, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import {
  BULLETINS,
  DAYS,
  DEBATES,
  LANDMARKS,
  PLANS,
  VIEWS,
  type Bulletin,
  type Day,
  type Debate,
} from './ecoute-3e-donnees.ts';
import { cited, cloze, heard, landmarkQuestion } from './ecoute-outils.ts';
import { sens, typedTraps } from './outils-4e.ts';
import { dotted } from './outils-5e.ts';
import { de, others, some } from './temps.ts';

/**
 * Anglais 3e — « Écouter et comprendre » (lot an-3e-07, docs/adr/0034). Programme d'anglais du collège (arrêté du
 * 5 mai 2025), classe de 3e : bulletins d'information et discussions, informations à sélectionner et hiérarchiser,
 * points de vue à comparer, repères culturels (axe 6, les États-Unis, et objets d'étude des autres axes). Faits :
 * voir ecoute-3e-faits.ts. Chaque question d'écoute existe aussi à lire (appareil sans voix anglaise).
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e';
const source = (detail: string) => `${PROGRAMME} — ${detail}.`;
const PROG = 'anglais-college-2025';

const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const bare = (s: string) => s.replace(/\.$/, '');
/** Liste à choisir : les propositions sont mélangées, la bonne est repérée. */
function list(rng: Rng, right: string, wrong: readonly string[]) {
  const options = rng.shuffle([right, ...wrong]);
  return { mode: 'list' as const, options, correct: options.indexOf(right) };
}
const fixed = (options: readonly string[], right: string) => ({
  mode: 'list' as const,
  options: [...options],
  correct: options.indexOf(right),
});

// ——— 1. Comprendre un document audio : le bulletin d'information ———

const INTRO = 'Here is the local news.';
const LEVELS_OF_NEWS = ['l’essentiel', 'un détail utile', 'pas dit'] as const;
/** Ordre des quatre phrases du niveau 4, propre à chaque bulletin : essentiel, détail, puis les deux jamais dites. */
const ORDERS = [
  [2, 0, 3, 1],
  [0, 3, 1, 2],
  [3, 1, 2, 0],
  [1, 2, 0, 3],
  [0, 2, 3, 1],
  [3, 0, 1, 2],
  [1, 3, 2, 0],
  [2, 1, 0, 3],
] as const;
/** La remarque personnelle passe avant ou après la nouvelle : sa place ne dit rien. */
function news(rng: Rng, b: Bulletin): string[] {
  const core = [b.main.en, b.detail.en];
  return rng.int(0, 1) === 0 ? [INTRO, b.aside.en, ...core] : [INTRO, ...core, b.aside.en];
}
const bulletinHeard = (rng: Rng, b: Bulletin, lines: readonly string[], task: string) =>
  heard(rng, lines, `${b.listener} suit un bulletin d’information.`, task);

function topic(rng: Rng): QuestionDraft {
  const b = rng.pick(BULLETINS);
  const { answer, traps } = choice(
    rng,
    b.topic,
    b.topicLures.map(([label, why]) => ({ label, why })),
  );
  return {
    // La remarque vient toujours après la nouvelle : certains pièges la citent.
    ...bulletinHeard(rng, b, [INTRO, b.main.en, b.detail.en, b.aside.en], 'Choisis le sujet.'),
    answer,
    traps,
    hint: 'La nouvelle est annoncée juste après la présentation : cherche qui a besoin de quoi.',
    steps: [
      'Écoute surtout la phrase qui suit la présentation.',
      `Retrouve cette phrase : ${cited(b.main.en)}`,
      `Retiens la réponse : **${b.topic}**`,
    ],
  };
}

function mainNews(rng: Rng): QuestionDraft {
  const b = rng.pick(BULLETINS);
  const [distorted, why] = b.distorted;
  const { answer, traps } = choice(rng, b.main.fr, [
    { label: b.detail.fr, why: 'C’est vrai, mais ce n’est qu’un détail qui complète la nouvelle.' },
    { label: b.aside.fr, why: 'C’est une remarque personnelle : elle est hors sujet.' },
    { label: distorted, why },
  ]);
  return {
    ...bulletinHeard(rng, b, news(rng, b), 'Choisis l’information principale.'),
    answer,
    traps,
    hint: 'Demande-toi quelle phrase resterait si tu ne pouvais en garder qu’une.',
    steps: [
      'Écarte la remarque personnelle de la personne qui parle.',
      `Repère la nouvelle : ${cited(b.main.en)}`,
      'Vérifie que le détail ne fait que la compléter.',
      `Retiens la réponse : **${bare(b.main.fr)}**`,
    ],
  };
}

const countLines = (rng: Rng, b: Bulletin) => [...news(rng, b), b.count.before, b.count.now];
const countForms = (b: Bulletin, n: number) =>
  dotted([`${n}`, ...[...new Set(b.count.unit)].map((unit) => `${n} ${unit}`)]);

function figureNow(rng: Rng): QuestionDraft {
  const b = rng.pick(BULLETINS);
  const accepted = countForms(b, b.count.current);
  return {
    ...bulletinHeard(rng, b, countLines(rng, b), b.count.ask),
    answer: { kind: 'text', accepted },
    traps: typedTraps(
      accepted,
      countForms(b, b.count.old).map((text) => ({
        text,
        why: 'C’est l’ancien nombre : la question porte sur la situation présente.',
      })),
    ),
    hint: 'Deux nombres sont cités : compare les moments dont ils parlent.',
    steps: [
      'Repère les deux nombres et le moment de chacun.',
      `Écarte l’ancienne situation : ${cited(b.count.before)}.`,
      `Relève la phrase actuelle : ${cited(b.count.now)}.`,
      `Écris la réponse : **${b.count.current}**`,
    ],
  };
}

function ranking(rng: Rng): QuestionDraft {
  const b = rng.pick(BULLETINS);
  const [essential, useful, unsaid] = LEVELS_OF_NEWS;
  const [mainLure, mainWhy] = b.unsaid.main;
  const [detailLure, detailWhy] = b.unsaid.detail;
  const statements = [
    { fr: b.main.fr, level: essential },
    { fr: b.detail.fr, level: useful },
    { fr: mainLure, level: unsaid },
    { fr: detailLure, level: unsaid },
  ];
  // Ordre fixe par bulletin : un même énoncé attend toujours la même suite de réponses.
  const rows = (ORDERS[BULLETINS.indexOf(b)] ?? ORDERS[0]).flatMap((i) => statements[i] ?? []);
  return {
    ...bulletinHeard(rng, b, news(rng, b), 'Classe chaque phrase : l’essentiel, un détail utile ou pas dit.'),
    answer: cloze(
      [...rows.map((r, i) => `${i === 0 ? '' : ' · '}« ${bare(r.fr)} » : `), ''],
      rows.map((r) => fixed(LEVELS_OF_NEWS, r.level)),
    ),
    hint: 'Une phrase peut ressembler au document sans y être : compare chaque mot important.',
    steps: [
      `Repère la nouvelle : ${cited(b.main.en)}. Repère sa précision : ${cited(b.detail.en)}.`,
      `Écarte « ${bare(mainLure)} ». ${mainWhy}`,
      `Écarte « ${bare(detailLure)} ». ${detailWhy}`,
      `Vérifie la réponse : **${rows.map((r) => r.level).join(' ; ')}**`,
    ],
  };
}

function dayAt(index: number): Day {
  const found = DAYS[index];
  if (!found) throw new Error(`jour inconnu : ${index}`);
  return found;
}

function report(rng: Rng): QuestionDraft {
  const b = rng.pick(BULLETINS);
  const day = dayAt(b.day);
  const oldDay = dayAt(b.oldDay);
  const lines = [
    ...countLines(rng, b),
    `If you want to help, ${b.action.en}.`,
    `The last day to help was ${oldDay.en}, but now the last day is ${day.en}.`,
  ];
  const accepted = countForms(b, b.count.current);
  const actions = some(
    rng,
    BULLETINS.filter((o) => o !== b),
    3,
  ).map((o) => o.action.fr);
  const days = others(
    rng,
    DAYS.filter((d) => d !== oldDay),
    day,
    2,
  ).map((d) => d.fr);
  return {
    ...bulletinHeard(rng, b, lines, 'Complète les notes pour savoir comment aider.'),
    answer: cloze(
      ['Sujet : ', ' · Pour aider : ', ` · Nouveau nombre (${b.count.unit[1]}) : `, ' · Dernier jour : ', ''],
      [
        list(
          rng,
          b.topic,
          b.topicLures.map(([label]) => label),
        ),
        list(rng, b.action.fr, actions),
        { mode: 'text', accepted },
        list(rng, day.fr, [oldDay.fr, ...days]),
      ],
    ),
    hint: 'Certaines informations ont changé : garde seulement ce qui est valable maintenant.',
    steps: [
      'Écarte la remarque personnelle et les anciennes informations.',
      `Relève comment aider : ${cited(b.action.en)}.`,
      `Compare les jours : ${cited(`but now the last day is ${day.en}`)}.`,
      `Écris la réponse : **${b.topic}, ${b.action.fr}, ${b.count.current}, ${day.fr}**`,
    ],
  };
}

const audioDocument: Skill = {
  id: 'a3-document-audio',
  title: 'Comprendre un document audio',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Ça sert à saisir l’essentiel d’un bulletin radio en anglais assez lent, sur un sujet familier.',
      PROG,
      'Il peut comprendre les points principaux de bulletins d’information radiophoniques, ou de programmes télévisés sur des sujets familiers si le débit est assez lent',
    ),
  ],
  lesson: {
    memo: [
      'Un **bulletin d’information** donne une nouvelle, puis des précisions.',
      'Un **détail utile** complète la nouvelle ; une remarque personnelle est hors sujet.',
      'Les mots « but now » signalent un changement : garde la nouvelle information.',
    ],
    source: source('compréhension de l’oral : sélectionner et hiérarchiser les informations d’un bulletin'),
    sources: [PROG],
  },
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return topic(rng);
    if (level === 2) return mainNews(rng);
    if (level === 3) return figureNow(rng);
    if (level === 4) return ranking(rng);
    return report(rng);
  },
};

// ——— 2. Opinions et arguments ———

const STANCES = ['est pour', 'est contre', 'hésite'] as const;
const STANCE_LABELS = { pour: STANCES[0], contre: STANCES[1], hésite: STANCES[2] } as const;
const stanceOf = (s: Debate['stance']) => STANCE_LABELS[s];
const opposite = (s: Debate['stance']): Debate['stance'] => (s === 'pour' ? 'contre' : 'pour');
const agrees = (d: Debate) => d.reply === 'I quite agree';
const opening = (d: Debate) => (d.marker === 'In my opinion' ? `${d.marker},` : d.marker);
const view = (d: Debate, claim: string) => `${d.first} says: ${opening(d)} ${claim}.`;
const because = (d: Debate) => `This is because ${d.reason.en}.`;
const admitted = (d: Debate) => `Of course, ${d.concession.en}.`;
const firstLines = (d: Debate, claim: string) => [view(d, claim), because(d), admitted(d), d.aside.en];
/** Argument de la première personne que la seconde reprend : sa raison si elle l’approuve, sinon sa réserve. */
const shared = (d: Debate) => (agrees(d) ? d.reason : d.concession);
const secondLines = (d: Debate) => [
  `Then ${d.second} answers: ${d.reply}.`,
  `${cap(shared(d).en)}.`,
  `Also, ${d.added.en}.`,
];
const debateHeard = (rng: Rng, d: Debate, lines: readonly string[], task: string) =>
  heard(rng, lines, `${d.listener} suit une discussion à propos ${d.about}.`, task);

function stance(rng: Rng): QuestionDraft {
  const v = rng.pick(VIEWS);
  const good = STANCE_LABELS[v.stance];
  const why: Readonly<Record<(typeof STANCES)[number], string>> = {
    'est pour': 'Pour être pour, la personne devrait approuver clairement : réécoute ses mots.',
    'est contre': 'Pour être contre, la personne devrait refuser clairement : réécoute ses mots.',
    hésite: 'La personne choisit un camp : elle n’exprime aucun doute.',
  };
  const { answer, traps } = choice(
    rng,
    good,
    STANCES.filter((s) => s !== good).map((label) => ({ label, why: why[label] })),
  );
  return {
    ...heard(
      rng,
      [`${v.speaker} says: ${v.line}`],
      `${v.listener} entend un avis.`,
      `Choisis l’avis ${de(v.speaker)}.`,
    ),
    answer,
    traps,
    hint: 'Cherche les mots qui approuvent, qui refusent ou qui montrent un doute.',
    steps: [
      'Repère les mots qui jugent l’idée.',
      `Retrouve ce passage : ${cited(v.clue)}.`,
      `Traduis ces mots : « ${v.meaning} ».`,
      `Retiens la réponse : **${good}**`,
    ],
  };
}

function argument(rng: Rng): QuestionDraft {
  const d = rng.pick(DEBATES);
  const { answer, traps } = choice(rng, cap(d.reason.fr), [
    {
      label: cap(d.concession.fr),
      why: `${d.first} reconnaît cet argument, mais il va contre son avis.`,
    },
    { label: cap(d.added.fr), why: `C’est ${d.second} qui ajoute cette idée.` },
    { label: cap(d.aside.fr), why: 'C’est un détail personnel, pas un argument.' },
  ]);
  return {
    ...debateHeard(
      rng,
      d,
      [...firstLines(d, d.claim), ...secondLines(d)],
      `Choisis la raison avec laquelle ${d.first} défend son avis.`,
    ),
    answer,
    traps,
    hint: 'Un mot anglais annonce la raison : il répond à la question « pourquoi ? ».',
    steps: [
      'Cherche le mot « because », qui annonce une raison.',
      `Retrouve la phrase : ${cited(because(d))}`,
      `Retiens la réponse : **${cap(d.reason.fr)}**`,
    ],
  };
}

/** Autres écritures justes d’une expression d’accord ou de désaccord. */
const REPLY_FORMS: Readonly<Record<Debate['reply'], readonly string[]>> = {
  'I quite agree': [
    'I quite agree',
    'I agree',
    'I quite agree with you',
    'I agree with you',
    'quite agree',
    'quite agree with you',
    'agree',
    'agree with you',
  ],
  'I disagree': ['I disagree', 'I disagree with you', 'disagree', 'disagree with you'],
  'I beg to differ': ['I beg to differ', 'beg to differ'],
  'I don’t share your point of view': [
    'I don’t share your point of view',
    'I do not share your point of view',
    'don’t share your point of view',
    'do not share your point of view',
  ],
};
/** Sens français des expressions d’avis et de réaction. */
const MEANINGS: Readonly<Record<Debate['reply'] | Debate['marker'], string>> = {
  'I think': 'je pense',
  'I believe': 'je crois',
  'In my opinion': 'à mon avis',
  'I quite agree': 'je suis tout à fait d’accord',
  'I disagree': 'je ne suis pas d’accord',
  'I beg to differ': 'permets-moi de ne pas être d’accord',
  'I don’t share your point of view': 'je ne partage pas ton point de vue',
};
const markerForms = (marker: Debate['marker']) =>
  marker === 'In my opinion' ? [marker, `${marker},`] : [marker, `${marker} that`];

function expression(rng: Rng): QuestionDraft {
  const d = rng.pick(DEBATES);
  const askReply = rng.int(0, 1) === 0;
  const accepted = dotted(askReply ? REPLY_FORMS[d.reply] : markerForms(d.marker));
  const good = askReply ? d.reply : d.marker;
  const lines = askReply ? [...firstLines(d, d.claim), ...secondLines(d)] : firstLines(d, d.claim);
  const task = askReply
    ? `Écris les mots anglais qui montrent que ${d.second} ${agrees(d) ? 'est d’accord' : 'n’est pas d’accord'}.`
    : `Écris les mots anglais qui annoncent l’avis ${de(d.first)}.`;
  const wrong = askReply
    ? [
        { text: d.marker, why: `Ces mots annoncent l’avis ${de(d.first)}, au début.` },
        { text: 'Also', why: '« Also » sert à ajouter une idée.' },
      ]
    : [
        { text: 'because', why: '« because » annonce une raison, pas l’avis lui-même.' },
        { text: 'Of course', why: '« Of course » introduit ici un argument contraire reconnu.' },
      ];
  return {
    ...debateHeard(rng, d, lines, task),
    answer: { kind: 'text', accepted },
    traps: typedTraps(accepted, wrong),
    hint: askReply
      ? `Écoute les tout premiers mots de la réponse ${de(d.second)}.`
      : 'Cherche les mots placés juste avant l’idée défendue.',
    steps: [
      askReply ? `Repère le moment où ${d.second} répond.` : `Écoute le début de la phrase ${de(d.first)}.`,
      askReply ? 'Relève les premiers mots de sa réponse.' : 'Relève les mots placés avant l’idée.',
      `Vérifie leur sens : « ${MEANINGS[good]} ».`,
      `Écris la réponse : **${good}**`,
    ],
  };
}

function compare(rng: Rng): QuestionDraft {
  const d = rng.pick(DEBATES);
  const first = stanceOf(d.stance);
  const second = stanceOf(agrees(d) ? d.stance : opposite(d.stance));
  const alone = agrees(d) ? d.concession : d.reason;
  return {
    ...debateHeard(rng, d, [...firstLines(d, d.claim), ...secondLines(d)], 'Compare les deux points de vue.'),
    answer: cloze(
      [`${d.first} `, ` · ${d.second} `, ' · Les deux disent que ', ''],
      [fixed(STANCES, first), fixed(STANCES, second), list(rng, shared(d).fr, [alone.fr, d.added.fr])],
    ),
    hint: 'Pour le point commun, cherche la phrase que tu entends deux fois.',
    steps: [
      `Trouve l’avis ${de(d.first)}, puis la réaction ${de(d.second)}.`,
      `Repère la réaction : ${cited(d.reply)}.`,
      `Cherche la phrase dite deux fois : ${cited(shared(d).en)}.`,
      `Vérifie la réponse : **${first} ; ${second} ; ${shared(d).fr}**`,
    ],
  };
}

const REACTIONS = ['partage cet avis', 'ne partage pas cet avis', 'ne donne aucun avis', 'change de sujet'] as const;

function summary(rng: Rng): QuestionDraft {
  const d = rng.pick(DEBATES);
  const first = stanceOf(d.stance);
  const reaction = agrees(d) ? REACTIONS[0] : REACTIONS[1];
  const ideas = [d.reason.fr, d.concession.fr, d.added.fr, d.aside.fr];
  const rest = (right: string) => ideas.filter((i) => i !== right);
  return {
    ...debateHeard(rng, d, [...firstLines(d, d.implicit), ...secondLines(d)], 'Complète la synthèse.'),
    answer: cloze(
      [`${d.first} `, ' · Sa raison : ', ` · L’argument contraire que ${d.first} reconnaît : `, ` · ${d.second} `, ''],
      [
        fixed(STANCES, first),
        list(rng, d.reason.fr, rest(d.reason.fr)),
        list(rng, d.concession.fr, rest(d.concession.fr)),
        fixed(REACTIONS, reaction),
      ],
    ),
    hint: 'Aucun mot ne dit « bonne » ou « mauvaise idée » : regarde ce que la personne veut changer ou garder.',
    steps: [
      `Déduis l’avis de la phrase : ${cited(d.implicit)}.`,
      'Cherche la raison après « because », puis la réserve après « Of course ».',
      `Repère enfin la réaction : ${cited(d.reply)}.`,
      `Vérifie la réponse : **${first} ; ${d.reason.fr} ; ${d.concession.fr} ; ${reaction}**`,
    ],
  };
}

const opinions: Skill = {
  id: 'a3-opinion-arguments',
  title: 'Comprendre des opinions et des arguments',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Ça sert à comparer des avis différents sur un sujet, à partir de ce que tu étudies.',
      PROG,
      'Il compare des points de vue ou opinions sur un sujet en lien avec les supports étudiés.',
    ),
  ],
  lesson: {
    memo: [
      'Une **opinion** dit ce qu’une personne pense : cherche si elle approuve ou refuse l’idée.',
      'Un **argument** explique pourquoi, souvent après « because ».',
      'Une **concession** admet un point contraire : elle ne change pas forcément l’avis.',
    ],
    source: source('compréhension de l’oral : identifier et comparer des points de vue et leurs arguments'),
    sources: [PROG],
  },
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return stance(rng);
    if (level === 2) return argument(rng);
    if (level === 3) return expression(rng);
    if (level === 4) return compare(rng);
    return summary(rng);
  },
};

// ——— 3. Repères culturels à l'écoute ———

const landmarks: Skill = {
  id: 'a3-ecoute-reperes',
  title: 'Écouter des repères culturels de 3e',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'L’anglais est la première langue d’environ quatre cents millions de personnes dans le monde.',
      PROG,
      'la langue anglaise est parlée comme première langue par environ quatre cents millions de locuteurs natifs',
    ),
  ],
  lesson: {
    memo: [
      'Un **repère culturel** est un nom, un lieu ou une date qui fait connaître un pays.',
      'En 3e, un axe obligatoire du programme porte sur les États-Unis.',
      'À l’écoute, attrape le nom propre, puis le mot qui l’explique, comme « painting » ou « state ».',
    ],
    source: source('compréhension de l’oral ; repères culturels de 3e, dont l’axe 6, les États-Unis'),
    sources: [PROG, 'un-udhr-history', 'bc-teens-mandela'],
  },
  generate: (rng, level): QuestionDraft => landmarkQuestion(rng, level, LANDMARKS, PLANS),
};

export const ENGLISH_LISTENING_3E_CHAPTER: Chapter = {
  id: 'a3-ecouter-comprendre',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Écouter et comprendre',
  skills: [audioDocument, opinions, landmarks],
};
