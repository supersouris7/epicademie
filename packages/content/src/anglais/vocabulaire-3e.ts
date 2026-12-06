import type { Chapter, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { ended, pairs, typed } from './pronoms.ts';
import { at, others, some } from './temps.ts';
import { sens } from './outils-4e.ts';
import { spellings } from './vocabulaire-6e.ts';
import { complete, master, recognise, spot, type Lexis } from './vocabulaire-5e.ts';
import type { Word5 } from './vocabulaire-5e-faits.ts';
import {
  ACTIVITIES,
  AXES,
  COMMIT,
  COMMIT_RIDDLES,
  MEDIA,
  MEDIA_RIDDLES,
  REFERENCES,
  TRAVEL_3E,
  TRAVEL_RIDDLES,
  WORK,
  WORK_RIDDLES,
  type Reference,
  type Riddle,
} from './vocabulaire-3e-faits.ts';

/**
 * Anglais 3e — « Vocabulaire thématique » (lot an-3e-08, docs/adr/0034). Programme d'anglais du collège (arrêté du
 * 5 mai 2025), classe de 3e : lexique en lien avec les axes culturels ; mots : programme (voir
 * vocabulaire-3e-faits.ts : chaque fait y porte sa source et sa citation). Les niveaux 1 à 4 reprennent le moteur de
 * lexique de 5e ; le niveau 5 fait deviner les mots à partir de définitions anglaises.
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e';
const source = (detail: string) => `${PROGRAMME} — ${detail}.`;
const PROG = 'anglais-college-2025';
const CREDIT = 'Écrit pour l’exercice.';
const LETTERS = ['A', 'B', 'C'] as const;

const document = (title: string, lines: readonly string[]) => ({
  kind: 'document' as const,
  title,
  lines: [...lines],
  credit: CREDIT,
});

/** Trois présentations anglaises (A, B, C) et un mot à écrire pour chacune. */
function guess(rows: readonly { line: string; accepted: readonly string[] }[]) {
  return {
    figure: document(
      'Who or what is it?',
      rows.map((r, i) => `${at(LETTERS, i)} ${r.line}`),
    ),
    answer: {
      kind: 'cloze' as const,
      parts: ['A : ', ' · B : ', ' · C : ', ''],
      blanks: rows.map((r) => ({ mode: 'text' as const, accepted: ended(r.accepted) })),
    },
  };
}

// ——— Les quatre thèmes de lexique ———

interface Theme extends Lexis {
  readonly riddles: readonly Riddle[];
}

const find = (list: readonly Word5[], en: string): Word5 => {
  const t = list.find((x) => x.en === en);
  if (!t) throw new Error(`mot inconnu : ${en}`);
  return t;
};

/** Niveau 5 : lire trois définitions en anglais et écrire chaque mot ; seule la première lettre est donnée. */
function riddles(rng: Rng, th: Theme): QuestionDraft {
  const rows = some(rng, th.riddles, 3).map(([en, clue]) => {
    const t = find(th.terms, en);
    return { t, line: `(${en.slice(0, 1)}…): ${clue}`, accepted: spellings(t) };
  });
  return {
    prompt: 'Lis les trois définitions, puis écris chaque mot en anglais. La première lettre est donnée.',
    ...guess(rows),
    hint: 'Repère dans chaque définition les verbes et les mots que tu connais.',
    steps: [
      'Lis une définition à la fois et repère les mots que tu connais.',
      'Cherche le mot appris qui commence par la lettre donnée.',
      `Retiens les sens : ${rows.map((r) => `« ${r.t.en} » = ${r.t.fr}`).join(' ; ')}.`,
      `Écris la réponse : **${rows.map((r) => r.t.en).join(', ')}**`,
    ],
  };
}

const lexicon =
  (th: Theme): Skill['generate'] =>
  (rng, level): QuestionDraft => {
    if (level === 1) return spot(rng, th);
    if (level === 2) return recognise(rng, th);
    if (level === 3) return complete(rng, th);
    if (level === 4) return master(rng, th);
    return riddles(rng, th);
  };

const commit: Skill = {
  id: 'a3-voc-engagement',
  title: 'Le vocabulaire de l’engagement',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Avec « to raise awareness », tu dis en anglais que tu fais connaître une cause.',
      PROG,
      'to raise awareness, to make people aware of, to put in the spotlight, to advocate, to commit to, strike, demonstration, sustainability, threat, etc.',
    ),
  ],
  lesson: {
    memo: [
      'Ton **lexique** de l’engagement nomme les actions : « to protest » (protester) et « to raise awareness » (sensibiliser).',
      'Il nomme aussi une cause, comme « the environment » (l’environnement), et une opinion, comme « to believe in » (croire en).',
    ],
    source: source('lexique de l’engagement'),
    sources: [PROG],
  },
  generate: lexicon({
    terms: COMMIT,
    name: 'l’engagement',
    hard: [
      'to support',
      'to fight for',
      'to defend a cause',
      'to commit to',
      'to advocate',
      'strike',
      'demonstration',
      'sustainability',
      'threat',
      'the pros and cons',
    ],
    riddles: COMMIT_RIDDLES,
  }),
};

const media: Skill = {
  id: 'a3-voc-medias',
  title: 'Le vocabulaire des langages et des médias',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'L’anglais est langue officielle dans plus de cinquante pays.',
      PROG,
      'En tant que langue officielle dans plus de cinquante pays, la langue anglaise est parlée comme première langue par environ quatre cents millions de locuteurs natifs dans le monde.',
    ),
  ],
  lesson: {
    memo: [
      'Ton **lexique** des médias nomme les langues, comme « mother tongue » (langue maternelle).',
      'Il nomme aussi ce qui pousse à agir : « to influence » (influencer) et « to convince » (convaincre).',
    ],
    source: source('lexique des langages et des médias'),
    sources: [PROG],
  },
  generate: lexicon({
    terms: MEDIA,
    name: 'les médias',
    hard: [
      'dialect',
      'slang',
      'to give a speech',
      'hard facts',
      'gossip',
      'to publish',
      'to promote',
      'to manipulate',
      'mass consumption',
      'fake news',
    ],
    riddles: MEDIA_RIDDLES,
  }),
};

const work: Skill = {
  id: 'a3-voc-travail',
  title: 'Le vocabulaire du monde du travail',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'Les « teen jobs » sont les petits boulots des adolescents américains.',
      PROG,
      'Teen jobs : les « petits boulots » des adolescents américains hier et aujourd’hui',
    ),
  ],
  lesson: {
    memo: [
      'Ton **lexique** du travail dit comment on gagne sa vie : « to earn money » (gagner de l’argent).',
      'Il distingue aussi « employed » (qui a un emploi) et « unemployed » (sans emploi).',
    ],
    source: source('lexique du monde du travail'),
    sources: [PROG],
  },
  generate: lexicon({
    terms: WORK,
    name: 'le travail',
    hard: [
      'to apply for',
      'job offer',
      'cover letter',
      'odd job',
      'teamwork',
      'child labour',
      'gender stereotypes',
      'assembly-line work',
      'remote work',
      'to set boundaries',
    ],
    riddles: WORK_RIDDLES,
  }),
};

const travel: Skill = {
  id: 'a3-voc-voyages',
  title: 'Le vocabulaire des voyages et des migrations',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Avec « to book » et « accommodation », tu parles d’un séjour en anglais.',
      PROG,
      'holiday, trip, tourist, (over)tourism, tour, accommodation, to travel (by), to hike, to book, to move in/out, abroad, foreign, border, immigration/emigration, to increase, to decrease, etc.',
    ),
  ],
  lesson: {
    memo: [
      'Ton **lexique** des voyages nomme les séjours : « trip » (voyage) et « tour » (circuit).',
      'Il nomme aussi des actions : « to travel » (voyager) et « to book » (réserver).',
    ],
    source: source('lexique des voyages et des migrations'),
    sources: [PROG],
  },
  generate: lexicon({
    terms: TRAVEL_3E,
    name: 'les voyages',
    hard: [
      'accommodation',
      'resort',
      'tourist trap',
      'to hike',
      'to wander',
      'to set foot in',
      'well-travelled',
      'to settle in',
      'to seek asylum',
      'assimilation',
    ],
    riddles: TRAVEL_RIDDLES,
  }),
};

// ——— Les repères des axes culturels ———

const AXIS_RULE = 'Cherche le grand thème : rencontre, travail, voyage, médias, engagement ou États-Unis.';
const whatIs = (r: Reference) => `Retiens que « ${r.name} » désigne ${r.about}.`;

function referenceSpot(rng: Rng): QuestionDraft {
  const r = rng.pick(REFERENCES);
  const { answer, traps } = choice(
    rng,
    r.about,
    others(rng, REFERENCES, r, 2).map((o) => ({ label: o.about, why: `C’est la définition de « ${o.name} ».` })),
  );
  return {
    prompt: `Choisis ce que désigne « ${r.name} ».`,
    answer,
    traps,
    hint: 'Cherche dans ce nom un mot ou un lieu que tu connais.',
    steps: ['Observe le nom et cherche ce que tu connais.', whatIs(r), `Choisis la réponse : **${r.about}**`],
  };
}

function referenceRecognise(rng: Rng): QuestionDraft {
  if (rng.int(0, 1) === 0) {
    const r = rng.pick(REFERENCES);
    const { answer, traps } = choice(
      rng,
      r.name,
      others(rng, REFERENCES, r, 3).map((o) => ({ label: o.name, why: `« ${o.name} » désigne ${o.about}.` })),
    );
    return {
      prompt: `Choisis le repère décrit : ${r.about}.`,
      answer,
      traps,
      hint: 'Relis la description : un lieu, une personne, une fête ou une notion ?',
      steps: ['Relis le mot important de la description.', whatIs(r), `Choisis la réponse : **${r.name}**`],
    };
  }
  const rows = some(rng, REFERENCES, 3).map((r) => [r.name, r.short] as const);
  return {
    prompt: `Associe chaque repère à sa description : ${rows.map((r) => r[0]).join(', ')}.`,
    answer: pairs(rng, rows),
    hint: 'Commence par le repère que tu connais le mieux.',
    steps: [
      'Relie d’abord le repère que tu connais le mieux.',
      'Élimine, puis place les deux autres.',
      `Vérifie les paires : **${rows.map(([a, b]) => `${a} = ${b}`).join(' ; ')}**`,
    ],
  };
}

const initials = (name: string) => {
  const letters = name.split(' ').map((w) => `« ${w.slice(0, 1)} »`);
  return letters.length > 1
    ? `Les initiales du nom sont : ${letters.join(', ')}.`
    : `Le nom commence par la lettre ${letters.join('')}.`;
};

function referenceWrite(rng: Rng): QuestionDraft {
  const r = rng.pick(REFERENCES);
  const [good] = r.accepted;
  return {
    prompt: `Écris le nom du repère : ${r.about}.`,
    answer: { kind: 'text', accepted: ended(r.accepted) },
    traps: typed(good, [[r.typo, `Regarde bien l’orthographe : on écrit « ${good} ».`]]),
    hint: initials(good),
    steps: ['Cherche le nom qui correspond à cette description.', whatIs(r), `Écris la réponse : **${good}**`],
  };
}

const axisOf = (i: number) => at(AXES, i);

function axisMatch(rng: Rng): QuestionDraft {
  const picked = some(rng, [0, 1, 2, 3, 4, 5], 5).map((i) => rng.pick(ACTIVITIES.filter((a) => a[0] === i)));
  const rows = picked.map(([i, text]) => [text, axisOf(i)] as const);
  const half = (list: typeof picked) => list.map(([i, , key]) => `${key} = ${axisOf(i)}`).join(' ; ');
  return {
    prompt: `Associe chaque activité à son axe culturel : ${picked.map(([, , key]) => `« ${key} »`).join(' ')}`,
    answer: pairs(rng, rows),
    hint: 'Repère dans chaque phrase le mot qui annonce le thème.',
    steps: [
      AXIS_RULE,
      `Vérifie les premières paires : **${half(picked.slice(0, 2))}**`,
      `Vérifie les autres : **${half(picked.slice(2))}**`,
    ],
  };
}

/** Niveau 5 : lire trois présentations en anglais et écrire le nom de chaque repère. */
function referenceRead(rng: Rng): QuestionDraft {
  const chosen = some(rng, REFERENCES, 3);
  return {
    prompt: 'Lis les trois présentations en anglais, puis écris le nom de chaque repère.',
    ...guess(chosen.map((r) => ({ line: `: ${r.clue}`, accepted: r.accepted }))),
    hint: 'Pour chaque présentation, trouve le détail unique : un lieu, une date ou un chiffre.',
    steps: [
      'Lis une présentation à la fois et cherche son détail unique.',
      `Relie le détail à ce que tu sais : la présentation A désigne ${at(chosen, 0).about}.`,
      `Écris la réponse : **${chosen.map((r) => r.name).join(', ')}**`,
    ],
  };
}

const axes: Skill = {
  id: 'a3-reperes-axes',
  title: 'Les repères des axes culturels de 3e',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'Sarah Bernhardt disait de Chicago : « it is America’s pulse », le pouls de l’Amérique.',
      PROG,
      '“Chicago, it is America’s pulse” (Sarah Bernhardt)',
    ),
  ],
  lesson: {
    memo: [
      'En 3e, tu étudies cinq des six **axes culturels**, et toujours celui sur les États-Unis.',
      'Voici les premiers : À la rencontre de l’autre ; Travailler hier, aujourd’hui, demain ; Voyages et migrations.',
      'Voici les autres : Langages et médias ; Formes de l’engagement ; Les États-Unis.',
      'Repères : « James Cook » est un explorateur, le premier Européen en Nouvelle-Zélande (1769). « Lewis and Clark » ont exploré l’ouest des États-Unis.',
      'Repères : « Chicago » est « America’s pulse ». L’« Art Institute of Chicago » est le deuxième plus grand musée d’art du pays. La « Sun Belt » est le sud des États-Unis.',
      'Repères : « Australia Day » est la fête du 26 janvier. Les « teen jobs » sont les petits boulots des ados américains. « The Caribbean » est étudiée pour son tourisme de masse. « Philanthropy » : un engagement pour le bien public.',
    ],
    source: source('les six axes culturels et leurs objets d’étude (proposés à titre indicatif)'),
    sources: [PROG],
  },
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return referenceSpot(rng);
    if (level === 2) return referenceRecognise(rng);
    if (level === 3) return referenceWrite(rng);
    if (level === 4) return axisMatch(rng);
    return referenceRead(rng);
  },
};

export const ENGLISH_VOCABULARY_3E_CHAPTER: Chapter = {
  id: 'a3-vocabulaire-thematique',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Vocabulaire thématique',
  skills: [commit, media, work, travel, axes],
};
