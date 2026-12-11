import type { Chapter, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import {
  DAYS,
  DOCS,
  EVENTS,
  INTENTS,
  LANDMARKS,
  PLANS,
  STORIES,
  type AudioDoc,
  type EventNews,
  type Intent,
} from './ecoute-4e-donnees.ts';
import { cited, cloze, document, french, heard, landmarkQuestion } from './ecoute-outils.ts';
import { sens, typedTraps } from './outils-4e.ts';
import { dotted } from './outils-5e.ts';
import { pairs } from './pronoms.ts';
import { de, others, shuffledOther, some } from './temps.ts';

/**
 * Anglais 4e — « Écouter et comprendre » (lot an-4e-07, docs/adr/0034). Programme d'anglais du collège (arrêté du
 * 5 mai 2025), classe de 4e : documents audio variés et plus longs, informations principales et digressions, récits,
 * repères culturels (axe 6, l'Irlande, et objets d'étude des autres axes). Faits : voir ecoute-4e-faits.ts. Chaque
 * question d'écoute existe aussi à lire (appareil sans voix anglaise).
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 4e';
const source = (detail: string) => `${PROGRAMME} — ${detail}.`;
const PROG = 'anglais-college-2025';

// ——— 1. Comprendre un document audio ———

const WHO = 'Demande-toi qui parle, à qui, et pourquoi.';
const heardDoc = (d: AudioDoc, lines: readonly string[], rng: Rng, task: string) =>
  heard(rng, lines, `${d.listener} découvre un document.`, task);

/** Autres genres sans confusion possible avec la réponse. */
const otherGenres = (d: AudioDoc) => DOCS.filter((o) => o !== d && !(d.notGenres ?? []).includes(o.id));

function genre(rng: Rng): QuestionDraft {
  const d = rng.pick(DOCS);
  const wrong: AudioDoc[] = [];
  for (const o of rng.shuffle(otherGenres(d)))
    if (wrong.length < 2 && o.family !== d.family && wrong.every((w) => w.family !== o.family)) wrong.push(o);
  const { answer, traps } = choice(
    rng,
    d.genre,
    wrong.map((o) => ({
      label: o.genre,
      why: `Pour ${o.genre}, tu entendrais plutôt « ${o.clue} ». Reprends le début et la fin.`,
    })),
  );
  return {
    ...heardDoc(d, d.lines, rng, 'Trouve la nature du document.'),
    answer,
    traps,
    hint: 'Remarque le ton : y a-t-il un conseil, un score, un horaire ?',
    steps: [WHO, `Repère ces mots : « ${d.clue} » (${d.clueFr}).`, `Retiens la réponse : **${d.genre}**`],
  };
}

function theme(rng: Rng): QuestionDraft {
  const d = rng.pick(DOCS);
  const { answer, traps } = choice(
    rng,
    d.theme,
    d.lures.map(([label, why]) => ({ label, why })),
  );
  return {
    ...heardDoc(d, d.lines, rng, 'Choisis le sujet principal.'),
    answer,
    traps,
    hint: 'Un détail entendu une seule fois n’est pas le sujet : cherche l’idée qui revient.',
    steps: [
      'Repère les mots qui reviennent plusieurs fois.',
      `Remarque que « ${d.keyword} » est répété dans le document.`,
      'Écarte les détails dits une seule fois.',
      `Retiens la réponse : **${d.theme}**`,
    ],
  };
}

function keyword(rng: Rng): QuestionDraft {
  const d = rng.pick(DOCS);
  const accepted = dotted(d.keywordForms);
  return {
    ...heardDoc(d, d.lines, rng, 'Écris en anglais le mot important répété au moins trois fois.'),
    answer: { kind: 'text', accepted },
    traps: typedTraps(accepted, [
      { text: d.once, why: `« ${d.once} » est dit une seule fois : cherche un mot répété.` },
      { text: 'the', why: '« the » est un petit mot outil, il ne dit pas le sujet.' },
    ]),
    hint: 'Ignore « the », « a » ou « is » : compte les noms et les verbes.',
    steps: [
      'Compte les mots de sens qui reviennent, sans les petits mots.',
      `Retrouve ce passage : ${cited(d.lines.find((l) => l.toLowerCase().includes(d.keyword)) ?? d.extract)}`,
      `Écris la réponse : **${d.keyword}**`,
    ],
  };
}

function natures(rng: Rng): QuestionDraft {
  const picked: AudioDoc[] = [];
  for (const d of rng.shuffle(DOCS))
    if (picked.length < 5 && picked.every((p) => !(p.notGenres ?? []).includes(d.id))) picked.push(d);
  const rows = picked.map((d) => [d.extract, d.genre] as const);
  const [first, second] = picked as [AudioDoc, AudioDoc];
  return {
    prompt: 'Associe chaque extrait de document audio à sa nature.',
    figure: document(
      'Cinq extraits',
      rows.map(([en]) => en),
    ),
    answer: pairs(rng, rows),
    hint: 'Dans chaque extrait, repère le mot qui montre la situation : lieu, appel, quai, ingrédient.',
    steps: [
      'Cherche pour chaque extrait qui parle et à qui.',
      `Relie « ${first.clue} » à : ${first.genre}.`,
      `Relie « ${second.clue} » à : ${second.genre}.`,
      `Vérifie la réponse : **${picked.map((d) => d.genre).join(' ; ')}**`,
    ],
  };
}

function sheet(rng: Rng): QuestionDraft {
  const d = rng.pick(DOCS);
  const genres = rng.shuffle([d.genre, ...some(rng, otherGenres(d), 5).map((o) => o.genre)]);
  const forbidden: readonly Intent[] = [d.intent, ...d.notIntents];
  const wrongIntents = some(
    rng,
    (Object.keys(INTENTS) as Intent[]).filter((i) => !forbidden.includes(i)),
    3,
  );
  const intents = rng.shuffle([INTENTS[d.intent], ...wrongIntents.map((i) => INTENTS[i])]);
  const accepted = dotted(d.keywordForms);
  return {
    ...heardDoc(d, [...d.lines, ...d.more], rng, 'Complète la fiche du document.'),
    answer: cloze(
      ['Nature : ', ' · Mot répété (en anglais) : ', ' · Intention : ', ''],
      [
        { mode: 'list', options: genres, correct: genres.indexOf(d.genre) },
        { mode: 'text', accepted },
        { mode: 'list', options: intents, correct: intents.indexOf(INTENTS[d.intent]) },
      ],
    ),
    hint: 'La fin du document ajoute des détails : garde l’idée répétée et le but principal.',
    steps: [
      `Repère « ${d.clue} » pour trouver la nature.`,
      'Compte le mot de sens répété au moins trois fois.',
      'Demande-toi ce que la personne qui parle veut obtenir.',
      `Écris la réponse : **${d.genre}, ${d.keyword}, ${INTENTS[d.intent]}**`,
    ],
  };
}

const audioDocument: Skill = {
  id: 'a4-document-audio',
  title: 'Comprendre un document audio',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'En 4e, on t’encourage à écouter ou regarder en autonomie de vrais documents en anglais.',
      PROG,
      'l’élève est encouragé à écouter ou visionner des supports authentiques en autonomie',
    ),
  ],
  lesson: {
    memo: [
      'Pour comprendre un **document audio**, cherche d’abord qui parle et à qui.',
      'Un mot répété, comme « bus » dit trois fois, annonce souvent le thème.',
      'Demande-toi enfin son **intention** : que veut obtenir la personne qui parle ?',
    ],
    source: source('compréhension de l’oral : nature, thème et mots répétés d’un document audio'),
    sources: [PROG],
  },
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return genre(rng);
    if (level === 2) return theme(rng);
    if (level === 3) return keyword(rng);
    if (level === 4) return natures(rng);
    return sheet(rng);
  },
};

// ——— 2. Repérer les informations essentielles ———

const opening = (e: EventNews) => `Hello! Here is some news about ${e.name}.`;
const memoryLine = (e: EventNews) => `Last year, it was on ${e.lastDay.en}, and ${e.memory.en}.`;
const dayLine = (e: EventNews) => `This year, it is on ${e.day.en}.`;
const spotLine = (e: EventNews) => `Come ${e.spot.en}.`;
const ticketLine = (e: EventNews) => `There are ${e.tickets} tickets.`;
const simpleLines = (e: EventNews) => [opening(e), dayLine(e), spotLine(e), ticketLine(e)];
const fullLines = (e: EventNews) => [opening(e), memoryLine(e), dayLine(e), e.aside.en, spotLine(e), ticketLine(e)];
const changedLines = (e: EventNews) => [
  opening(e),
  memoryLine(e),
  `It was on ${e.oldDay.en}, but now it is on ${e.day.en}.`,
  e.aside.en,
  `Do not go ${e.oldSpot.en}. Come ${e.spot.en}.`,
  ticketLine(e),
];
const context = (e: EventNews) => `${e.listener} reçoit des nouvelles d’un événement.`;

function simpleFact(rng: Rng): QuestionDraft {
  const e = rng.pick(EVENTS);
  const askDay = rng.int(0, 1) === 0;
  const good = askDay ? e.day.fr : e.spot.fr[0];
  const wrong = askDay
    ? others(rng, DAYS, e.day, 2).map((d) => ({
        label: d.fr,
        why: `« ${d.en} » veut dire ${d.fr}. Ce jour n’est pas dit.`,
      }))
    : some(
        rng,
        [...new Set(EVENTS.map((o) => o.spot))].filter((s) => s !== e.spot),
        2,
      ).map((s) => ({ label: s.fr[0], why: `Ce lieu se dirait « ${s.en.slice(3)} ». Il n’est pas cité.` }));
  const { answer, traps } = choice(rng, good, wrong);
  const line = askDay ? dayLine(e) : spotLine(e);
  return {
    ...heard(rng, simpleLines(e), context(e), askDay ? 'Choisis le jour annoncé.' : 'Choisis le lieu annoncé.'),
    answer,
    traps,
    hint: askDay ? 'Les jours anglais finissent par « day ».' : 'Le lieu vient après « Come to ».',
    steps: [
      'Cherche une seule information et laisse le reste.',
      `Retrouve la phrase : ${cited(line)}`,
      `Retiens la réponse : **${good}**`,
    ],
  };
}

function mainIdea(rng: Rng): QuestionDraft {
  const e = rng.pick(EVENTS);
  const sentence = (day: string) => `${e.fr} a lieu ${day} ${e.spot.fr[0]}.`;
  const { answer, traps } = choice(rng, sentence(e.day.fr), [
    { label: e.memory.fr, why: 'C’est un souvenir de l’an dernier : une digression.' },
    { label: e.aside.fr, why: 'C’est une remarque personnelle : une digression.' },
    { label: sentence(e.lastDay.fr), why: `« ${e.lastDay.en} » était le jour de l’an dernier.` },
  ]);
  return {
    ...heard(rng, fullLines(e), context(e), 'Choisis l’information principale.'),
    answer,
    traps,
    hint: 'Cherche ce qui sert à venir cette année, et écarte les souvenirs.',
    steps: [
      'Écarte les phrases sur l’an dernier et les goûts personnels.',
      `Retrouve la phrase utile : ${cited(dayLine(e))}`,
      `Ajoute le lieu : ${cited(spotLine(e))}.`,
      `Retiens la réponse : **${sentence(e.day.fr)}**`,
    ],
  };
}

type Field = 'day' | 'spot' | 'tickets';
const FIELDS: readonly Field[] = ['day', 'spot', 'tickets'];
const forms: Readonly<Record<Field, (e: EventNews) => readonly string[]>> = {
  day: (e) => french([e.day.fr, `le ${e.day.fr}`]),
  spot: (e) => french(e.spot.fr),
  tickets: (e) => dotted([`${e.tickets}`, `${e.tickets} billets`, `${e.tickets} places`, `${e.tickets} tickets`]),
};
const shown: Readonly<Record<Field, (e: EventNews) => string>> = {
  day: (e) => e.day.fr,
  spot: (e) => e.spot.fr[0],
  tickets: (e) => `${e.tickets}`,
};
const keyLine: Readonly<Record<Field, (e: EventNews) => string>> = {
  day: dayLine,
  spot: spotLine,
  tickets: ticketLine,
};

function writeFact(rng: Rng): QuestionDraft {
  const e = rng.pick(EVENTS);
  const field = rng.pick(FIELDS);
  const task = {
    day: 'Écris en français le jour de cette année.',
    spot: 'Écris en français le lieu où aller.',
    tickets: 'Écris en chiffres le nombre de billets.',
  }[field];
  const accepted = forms[field](e);
  const wrong: Readonly<Record<Field, readonly (readonly [string, string])[]>> = {
    day: [
      [e.lastDay.fr, 'C’est le jour de l’an dernier : une digression.'],
      [e.day.en, 'Tu as reconnu le jour : écris-le en français.'],
    ],
    spot: [
      [e.spot.en, 'Tu as reconnu le lieu : écris-le en français.'],
      [e.spot.en.slice(3), 'Tu as reconnu le lieu : écris-le en français.'],
      [e.day.fr, 'C’est un jour. On demande un lieu.'],
    ],
    tickets: [
      [`${e.tickets + 10}`, 'Vérifie le nombre : il est plus petit.'],
      [`${e.tickets - 5}`, 'Vérifie le nombre : il est plus grand.'],
    ],
  };
  return {
    ...heard(rng, fullLines(e), context(e), task),
    answer: { kind: 'text', accepted: [...accepted] },
    traps: typedTraps(
      accepted,
      wrong[field].map(([text, why]) => ({ text, why })),
    ),
    hint: {
      day: 'Deux jours sont cités : lequel concerne cette année ?',
      spot: 'Le lieu vient après « Come to ».',
      tickets: 'Cherche « tickets » : le nombre vient juste avant.',
    }[field],
    steps: [
      'Écarte le souvenir de l’an dernier.',
      `Retrouve la phrase utile : ${cited(keyLine[field](e))}`,
      `Écris la réponse : **${shown[field](e)}**`,
    ],
  };
}

function updated(rng: Rng): QuestionDraft {
  const e = rng.pick(EVENTS);
  return {
    ...heard(rng, changedLines(e), context(e), 'Complète la fiche avec les informations valables maintenant.'),
    answer: cloze(
      ['Jour (en français) : ', ' · Lieu (en français) : ', ' · Nombre de billets : ', ''],
      FIELDS.map((f) => ({ mode: 'text' as const, accepted: [...forms[f](e)] })),
    ),
    hint: 'Une information annoncée peut avoir changé : repère « now » et « Do not go ».',
    steps: [
      'Écarte l’ancien jour et l’ancien lieu.',
      `Relève le jour : ${cited(`but now it is on ${e.day.en}`)}.`,
      `Relève le lieu : ${cited(spotLine(e))}. Note ensuite le nombre de billets.`,
      `Écris la réponse : **${FIELDS.map((f) => shown[f](e)).join(', ')}**`,
    ],
  };
}

function timeline(rng: Rng): QuestionDraft {
  const s = rng.pick(STORIES);
  const items = shuffledOther(rng, s.actions);
  return {
    ...heard(
      rng,
      s.lines,
      `${s.listener} découvre le récit ${de(s.teller)}.`,
      'Range les actions dans l’ordre où elles se sont passées.',
    ),
    answer: { kind: 'order', items, correct: s.actions.map((a) => items.indexOf(a)) },
    hint: 'L’ordre des phrases n’est pas toujours celui des faits : repère « before » et « after ».',
    steps: [
      'Repère les mots de temps : « first », « then », « before », « after ».',
      s.how,
      `Vérifie la réponse : **${s.actions.join(', ')}**`,
    ],
  };
}

const essentials: Skill = {
  id: 'a4-informations-essentielles',
  title: 'Repérer les informations essentielles',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'usage',
      'Relever les bonnes informations t’aide à préparer un court exposé, à l’oral ou à l’écrit.',
      PROG,
      'recueillir des informations pertinentes pour réaliser une courte présentation orale ou écrite',
    ),
  ],
  lesson: {
    memo: [
      'L’**information principale** dit l’essentiel : quoi, quand et où.',
      'Une **digression** parle d’autre chose, comme un souvenir : laisse-la de côté.',
      'Les mots « but now » signalent un changement : garde la nouvelle information.',
    ],
    source: source('compréhension de l’oral : informations principales, digressions, trame d’un récit'),
    sources: [PROG],
  },
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return simpleFact(rng);
    if (level === 2) return mainIdea(rng);
    if (level === 3) return writeFact(rng);
    if (level === 4) return updated(rng);
    return timeline(rng);
  },
};

const landmarks: Skill = {
  id: 'a4-ecoute-reperes',
  title: 'Écouter des repères culturels de 4e',
  levels: 5,
  version: 1,
  sens: [
    sens(
      'savais-tu',
      'L’île d’Irlande est la troisième plus grande île d’Europe.',
      'bc-teens-ireland-facts',
      'Ireland is the third largest island in Europe',
    ),
  ],
  lesson: {
    memo: [
      'Un **repère culturel** est un nom, un lieu ou une date qui fait connaître un pays.',
      'En 4e, un axe du programme est consacré à l’Irlande.',
      'À l’écoute, attrape le nom propre, puis le mot qui l’explique, comme « town » ou « sport ».',
    ],
    source: source('compréhension de l’oral ; repères culturels de 4e, dont l’axe 6, l’Irlande'),
    sources: [PROG, 'ue-irlande', 'bc-teens-ireland-facts', 'bc-teens-saint-patrick'],
  },
  generate: (rng, level): QuestionDraft => landmarkQuestion(rng, level, LANDMARKS, PLANS),
};

export const ENGLISH_LISTENING_4E_CHAPTER: Chapter = {
  id: 'a4-ecouter-comprendre',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Écouter et comprendre',
  skills: [audioDocument, essentials, landmarks],
};
