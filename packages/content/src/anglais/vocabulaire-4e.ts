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
  CITY,
  CITY_RIDDLES,
  GREEN,
  GREEN_RIDDLES,
  JOBS,
  JOB_RIDDLES,
  REFERENCES,
  TECH,
  TECH_RIDDLES,
  type Reference,
  type Riddle,
} from './vocabulaire-4e-faits.ts';

/**
 * Anglais 4e — « Vocabulaire thématique » (lot an-4e-08, docs/adr/0034). Programme d'anglais du collège (arrêté du
 * 5 mai 2025), classe de 4e : lexique en lien avec les axes culturels ; mots : programme et fiches du British
 * Council (voir vocabulaire-4e-faits.ts : chaque fait y porte sa source et sa citation). Les niveaux 1 à 4 reprennent
 * le moteur de lexique de 5e ; le niveau 5 fait deviner les mots à partir de définitions anglaises.
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 4e';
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

const city: Skill = {
  id: 'a4-voc-ville',
  title: 'Le vocabulaire de la ville',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'Une ville, un village ou un quartier portent la marque d’une culture.',
      PROG,
      'Le village, le quartier et la ville portent l’inscription d’une culture donnée.',
    ),
  ],
  lesson: {
    memo: [
      'Ton **lexique** de la ville commence dans la rue : « road » (route), « corner » (coin de la rue), « square » (place).',
      'Retiens aussi des lieux, comme « cinema » (cinéma), et des zones, comme « city centre » (centre-ville).',
    ],
    source: source('lexique des espaces urbains'),
    sources: [PROG, 'bct-voc-places-town', 'bct-voc-around-town'],
  },
  generate: lexicon({
    terms: CITY,
    name: 'la ville',
    hard: [
      'roundabout',
      'crossroads',
      'pavement',
      'signpost',
      'suburbs',
      'neighbourhood',
      'countryside',
      'alley',
      'factory',
      'library',
    ],
    riddles: CITY_RIDDLES,
  }),
};

const tech: Skill = {
  id: 'a4-voc-technologie',
  title: 'Le vocabulaire des technologies',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'L’innovation a fait avancer les sciences et les techniques.',
      PROG,
      'L’innovation a été le moteur des grandes avancées scientifiques et de révolutions techniques et technologiques.',
    ),
  ],
  lesson: {
    memo: [
      'Avec ton **lexique** des technologies, tu nommes des objets : « computer » (ordinateur), « tablet » (tablette).',
      'Pour échanger : « email » (courrier électronique). Pour inventer : « idea » (idée).',
    ],
    source: source('lexique des sciences, de l’innovation et du numérique'),
    sources: [PROG, 'bct-voc-technology', 'bck-flashcards-technology'],
  },
  generate: lexicon({
    terms: TECH,
    name: 'les technologies',
    hard: [
      'laptop',
      'keyboard',
      'screen',
      'password',
      'torch',
      'light switch',
      'to discover',
      'to improve',
      'to log in',
      'website',
    ],
    riddles: TECH_RIDDLES,
  }),
};

const green: Skill = {
  id: 'a4-voc-environnement',
  title: 'Le vocabulaire de l’environnement',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Avec « environmentally friendly », tu dis en anglais qu’une idée respecte l’environnement.',
      PROG,
      'visionary, environmentally friendly, to come up with an idea',
    ),
  ],
  lesson: {
    memo: [
      'Avec ton **lexique** de l’environnement, tu nommes des milieux, comme « ocean » (océan).',
      'Tu nommes aussi des problèmes, comme « pollution », et des objets utiles, comme « recycling bin » (poubelle de tri).',
    ],
    source: source('lexique des paysages et de l’environnement'),
    sources: [PROG, 'bck-flashcards-environment', 'bck-helping-environment'],
  },
  generate: lexicon({
    terms: GREEN,
    name: 'l’environnement',
    hard: [
      'global warming',
      'rubbish',
      'to recycle',
      'environmentally friendly',
      'rainfall',
      'weeds',
      'stream',
      'wetlands',
      'tap',
      'littering',
    ],
    riddles: GREEN_RIDDLES,
  }),
};

const jobs: Skill = {
  id: 'a4-voc-metiers',
  title: 'Le vocabulaire des métiers',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Avec « painter », « writer » et « photographer », tu parles en anglais des métiers de l’art.',
      PROG,
      'author, painter, writer, photographer, architecture',
    ),
  ],
  lesson: {
    memo: [
      'Ton **lexique** des métiers : « doctor » (médecin), « teacher » (professeur), « pilot » (pilote).',
      'Retiens aussi des métiers de création, comme « painter » (peintre) ou « photographer » (photographe).',
    ],
    source: source('lexique des personnes et de leurs métiers'),
    sources: [PROG, 'bct-voc-jobs', 'bck-flashcards-jobs-1', 'bck-flashcards-jobs-2'],
  },
  generate: lexicon({
    terms: JOBS,
    name: 'les métiers',
    hard: [
      'engineer',
      'lawyer',
      'hairdresser',
      'vet',
      'plumber',
      'shop assistant',
      'referee',
      'writer',
      'firefighter',
      'scientist',
    ],
    riddles: JOB_RIDDLES,
  }),
};

// ——— Les repères des axes culturels ———

const AXIS_RULE = 'Cherche le grand thème : sport, voyage, ville, invention, art ou Irlande.';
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
      hint: 'Relis la description : un lieu, une personne, un sport ou une formule ?',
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
    hint: 'Pour chaque présentation, trouve le détail unique : un lieu, une date ou un sport.',
    steps: [
      'Lis une présentation à la fois et cherche son détail unique.',
      `Relie le détail à ce que tu sais : la présentation A désigne ${at(chosen, 0).about}.`,
      `Écris la réponse : **${chosen.map((r) => r.name).join(', ')}**`,
    ],
  };
}

const axes: Skill = {
  id: 'a4-reperes-axes',
  title: 'Les repères des axes culturels de 4e',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'En Irlande, « Céad míle fáilte » veut dire « bienvenue cent mille fois ».',
      PROG,
      'Céad míle fáilte, bienvenue cent mille fois : l’Irlande, terre d’accueil',
    ),
  ],
  lesson: {
    memo: [
      'En 4e, tu étudies cinq des six **axes culturels**, et toujours celui sur l’Irlande.',
      'Voici les premiers : Sport et société ; Voyages et explorations ; Villes, villages, quartiers.',
      'Voici les autres : Inventer, innover, créer ; Langages et messages artistiques ; L’Irlande.',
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

export const ENGLISH_VOCABULARY_4E_CHAPTER: Chapter = {
  id: 'a4-vocabulaire-thematique',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Vocabulaire thématique',
  skills: [city, tech, green, jobs, axes],
};
