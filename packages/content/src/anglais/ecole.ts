import type { Chapter, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import {
  BODY_PARTS,
  BUGS,
  COUNTABLE,
  DRINKS,
  FAITS,
  FOOD,
  FRUIT,
  OTHER_ANIMALS,
  SCHOOL_RIDDLES,
  SCHOOL_SUBJECTS,
  SCHOOL_THINGS,
  UNCOUNTABLE,
  VEGETABLES,
  type Counted,
} from './ecole-faits.ts';
import { DAYS, type Word } from './temps-faits.ts';
import { at, de, others, pairs, pickEnglish, shuffledOther, some, understand, write, type Say } from './temps.ts';

/**
 * Anglais CM2 — « École, nourriture, animaux » (lot an-cm2-04, repris par rp-an-cm2-04, docs/adr/0034). Programme : cycle 3, langues
 * vivantes (école, besoins quotidiens, environnement ; quantifieurs ; accepter ou refuser une proposition). Le
 * programme de 2026 ne s'applique au CM2 qu'à la rentrée 2027. Règles et mots : British Council (voir
 * ecole-faits.ts : chaque fait y porte sa source et sa citation).
 */
const PROGRAMME = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), langues vivantes';
const source = (detail: string) => `${PROGRAMME} — ${detail}`;

/** Réponses avec ou sans point final. */
const full = (forms: readonly string[]) => forms.flatMap((f) => [f, `${f}.`]);
const KIDS = ['Emir', 'Ana', 'Yuna', 'Paul'];
const WRITTEN = 'Écrit pour l’exercice.';
const startsWithVowel = (s: string) => /^[aeiou]/i.test(s);
const aOrAn = (s: string) => (startsWithVowel(s) ? 'an' : 'a');
const bare = (list: readonly Word[]) => list.filter((x) => !x.en.includes('.'));

/** Phrase « sens » appuyée sur la citation d’un fait déjà vérifié. */
const sens = (type: Sens['type'], text: string, factId: string): Sens => {
  const fact = FAITS.find((x) => x.id === factId);
  if (!fact) throw new Error(`fait inconnu : ${factId}`);
  return { type, text, source: fact.sourceId, citation: fact.quote };
};

/** Sens français sans la précision entre parenthèses, pour une bulle courte. */
const short = (fr: string) => fr.replace(/ \(.*\)/, '');
/** Mots écrits comme en français (« orange », « melon ») : la question donnerait la réponse. */
const hidden = (list: readonly Word[]) => list.filter((w) => !w.fr.endsWith(w.en));

/** Explications guidées du vocabulaire : une action par bulle, la réponse à la fin. */
const SAY: Say = {
  choose: (w) => [
    `Lis le mot français : « ${w.fr} ».`,
    `Retiens la paire : « ${w.en} », c’est « ${short(w.fr)} ».`,
    `Choisis **${w.en}**.`,
  ],
  understand: (w) => [
    `Lis le mot anglais : « ${w.en} ».`,
    `Retiens la paire : « ${w.en} », c’est « ${short(w.fr)} ».`,
    `Choisis **${w.fr}**.`,
  ],
  match: (rows) => [
    'Commence par le mot anglais que tu connais le mieux.',
    'Relie ensuite les autres mots, un par un.',
    `Réponds : **${rows.map((w) => `${w.en} = ${short(w.fr)}`).join(' ; ')}**.`,
  ],
  write: (w) => [
    `Lis le mot français : « ${w.fr} ».`,
    `Cherche son nom anglais : il commence par « ${w.en.slice(0, 1)} ».`,
    'Vérifie chaque lettre avant de valider.',
    `Écris **${w.en}**.`,
  ],
  hint: 'Lis le mot tout bas. Écarte d’abord les sens des autres mots.',
};

/** Noms qu'on peut ne pas compter : « some » est accepté devant. */
const MASS = [
  'bread',
  'cheese',
  'rice',
  'fish',
  'meat',
  'chicken',
  'cake',
  'pasta',
  'ice cream',
  'ice-cream',
  'jam',
  'yoghurt',
  'yogurt',
  'melon',
  'pineapple',
  'lettuce',
  'cabbage',
];
const LIQUIDS = ['water', 'milk', 'orange juice', 'tea', 'hot chocolate', 'lemonade', 'glue'];
/** Mots qu'on peut aussi compter un par un : « a cake », « a tea ». */
const ALSO_ONE = [
  'fish',
  'chicken',
  'cake',
  'ice cream',
  'ice-cream',
  'yoghurt',
  'yogurt',
  'melon',
  'pineapple',
  'lettuce',
  'cabbage',
  'tea',
  'glue',
];

/** Petits mots acceptés devant un nom écrit seul : jamais « a » devant un pluriel. */
function determiners(name: string): string[] {
  const one = startsWithVowel(name) ? 'an' : 'a';
  if (name.startsWith('pair of ')) return ['a', 'the'];
  if (name.endsWith('s')) return ['the', 'some'];
  if (MASS.includes(name) || LIQUIDS.includes(name)) return ['the', 'some', ...(ALSO_ONE.includes(name) ? [one] : [])];
  return ['the', one];
}

/** Écritures acceptées d'un nom : seul ou précédé d'un petit mot correct. */
const withDeterminer = (list: readonly Word[]): Word[] =>
  list.map((w) => {
    const names = [w.en, ...(w.alt ?? [])];
    return { ...w, alt: [...(w.alt ?? []), ...names.flatMap((n) => determiners(n).map((d) => `${d} ${n}`))] };
  });
const spellings = (w: Word): string[] => [w.en, ...(withDeterminer([w])[0]?.alt ?? [])];

/** Écrire un mot, avec un indice qui compte les mots (et non les lettres). */
function writeName(rng: Rng, list: readonly Word[], kind: string): QuestionDraft {
  const q = write(rng, list, kind, SAY);
  const good = q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '';
  const count = good.split(' ').length;
  // « les chips » : le mot français est un faux ami, expliqué à part.
  const falseFriend = { text: 'chips', why: 'Faux ami ! « chips » veut dire « frites ».' };
  const traps =
    good === 'crisps' ? [...(q.traps ?? []).filter((t) => !('text' in t) || t.text !== 'chips'), falseFriend] : q.traps;
  return {
    ...q,
    traps,
    hint: `La réponse commence par « ${good.slice(0, 1)} » et s’écrit en ${count} mot${count > 1 ? 's' : ''}.`,
  };
}

// ——— 1. L'école ———
function schoolRiddle(rng: Rng): QuestionDraft {
  const r = rng.pick(SCHOOL_RIDDLES);
  const good = SCHOOL_THINGS.find((w) => w.en === r.en) ?? at(SCHOOL_THINGS, 0);
  const [x, y] = others(rng, SCHOOL_RIDDLES, r, 2).map((o) => SCHOOL_THINGS.find((w) => w.en === o.en)) as [Word, Word];
  return {
    prompt: `Devine l’objet de classe et écris son nom en anglais. « ${r.clue} »`,
    answer: { kind: 'text', accepted: spellings(good) },
    traps: [
      { text: good.typo, why: `Tu as la bonne idée ! Le mot s’écrit « ${good.en} ».` },
      { text: x.en, why: `« ${x.en} » veut dire « ${x.fr} ».` },
      { text: y.en, why: `« ${y.en} » veut dire « ${y.fr} ».` },
    ],
    hint: 'Trouve d’abord l’objet en français. Puis cherche son nom anglais.',
    steps: [
      'Relis la devinette et cherche à quoi sert cet objet.',
      `Trouve son nom français : « ${good.fr} ».`,
      `Retiens son nom anglais : « ${good.en} ».`,
      `Écris **${good.en}**.`,
    ],
  };
}

function timetable(rng: Rng): QuestionDraft {
  const [a, b, c, d] = some(rng, SCHOOL_SUBJECTS, 4) as [Word, Word, Word, Word];
  const days = some(rng, DAYS.slice(0, 5), 4);
  const [target, onlyA, onlyB, neither] = days as [Word, Word, Word, Word];
  const content: ReadonlyMap<Word, readonly Word[]> = new Map([
    [target, [a, b]],
    [onlyA, [a, c]],
    [onlyB, [d, b]],
    [neither, [c, d]],
  ]);
  const lines = DAYS.filter((day) => content.has(day)).map(
    (day) =>
      `${day.en}: ${rng
        .shuffle(content.get(day) ?? [])
        .map((s) => s.en)
        .join(', ')}`,
  );
  const kid = rng.pick(KIDS);
  return {
    prompt: `Lis l’emploi du temps ${de(kid)}. Quel jour y a-t-il ces deux matières : « ${a.fr} » et « ${b.fr} » ? Écris le jour en anglais.`,
    figure: { kind: 'document', title: 'My timetable', lines, credit: WRITTEN },
    answer: { kind: 'text', accepted: full([target.en]) },
    traps: [
      { text: onlyA.en, why: `Ce jour-là, il y a « ${a.en} » mais pas « ${b.en} ». Il faut les deux.` },
      { text: onlyB.en, why: `Ce jour-là, il y a « ${b.en} » mais pas « ${a.en} ». Il faut les deux.` },
      { text: neither.en, why: 'Ce jour-là, il n’y a aucune des deux matières.' },
    ],
    hint: 'Traduis d’abord les deux matières en anglais. Puis cherche la ligne qui a les deux.',
    steps: [
      `Traduis les deux matières : « ${a.en} » et « ${b.en} ».`,
      'Cherche la seule ligne qui contient ces deux mots.',
      'Lis le jour écrit au début de cette ligne.',
      `Écris **${target.en}**.`,
    ],
  };
}

const school: Skill = {
  id: 'acm2-ecole',
  title: 'L’école',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Dans ton cartable : pen (stylo), pencil (crayon à papier), ruler (règle) ; eraser (gomme), glue (colle), scissors (ciseaux).',
      'Aussi : bag (sac), pencil case (trousse), desk (bureau) ; pencil sharpener (taille-crayon), calculator (calculatrice) ; felt tips (feutres), notebook (cahier), folder (classeur).',
      'Les **matières** : English, maths, science, history ; geography, music, art et le sport (P.E.).',
    ],
    source: source('l’école. Mots : British Council, fiches « Classroom objects » et « School subjects ».'),
    sources: ['cycle3-2020', 'bck-flashcards-classroom-objects', 'bck-flashcards-school-subjects'],
  },
  sens: [sens('usage', 'Ces mots t’aident à dialoguer sur un sujet que tu connais bien : l’école.', 'programme-ecole')],
  generate: (rng, level): QuestionDraft => {
    if (level === 1)
      return pickEnglish(
        rng,
        SCHOOL_THINGS.slice(0, 7),
        'un objet de classe',
        'Regarde tes affaires. Quel nom anglais as-tu entendu en classe ?',
        SAY,
      );
    if (level === 2)
      return rng.int(0, 1) === 0
        ? understand(rng, SCHOOL_THINGS, 'un objet de classe', SAY)
        : understand(rng, hidden(SCHOOL_SUBJECTS), 'une matière', SAY);
    if (level === 3)
      return rng.int(0, 2) === 0
        ? writeName(rng, bare(hidden(SCHOOL_SUBJECTS)), 'une matière')
        : writeName(rng, withDeterminer(SCHOOL_THINGS.slice(0, 11)), 'un objet de classe');
    if (level === 4)
      return rng.int(0, 2) === 0
        ? pairs(rng, hidden(rng.pick([SCHOOL_THINGS, SCHOOL_SUBJECTS])), 5, SAY)
        : schoolRiddle(rng);
    return timetable(rng);
  },
};

// ——— 2. La nourriture ———
const EDIBLE = [...FOOD, ...FRUIT, ...VEGETABLES, ...DRINKS];
const FOOD_LISTS: readonly (readonly [readonly Word[], string])[] = [
  [FOOD, 'un aliment'],
  [FRUIT, 'un fruit'],
  [VEGETABLES, 'un légume'],
  [DRINKS, 'une boisson'],
];
const COMMON_FOOD = EDIBLE.filter((w) =>
  ['bread', 'cheese', 'rice', 'cake', 'apple', 'banana', 'milk', 'water'].includes(w.en),
);

/** Noms comptés un par un : au pluriel dans « I like … ». Les autres (indénombrables) restent tels quels. */
const SAID_PLURAL: Readonly<Record<string, string>> = {
  apple: 'apples',
  banana: 'bananas',
  orange: 'oranges',
  strawberry: 'strawberries',
  pear: 'pears',
  peach: 'peaches',
  cherry: 'cherries',
  pineapple: 'pineapples',
  melon: 'melons',
  potato: 'potatoes',
  carrot: 'carrots',
  onion: 'onions',
  cucumber: 'cucumbers',
  sausage: 'sausages',
};

function heardFood(rng: Rng): QuestionDraft {
  const w = rng.pick(EDIBLE);
  const { answer, traps } = choice(
    rng,
    w.fr,
    others(rng, EDIBLE, w, 3).map((o) => ({ label: o.fr, why: `« ${o.fr} » se dit « ${o.en} » en anglais.` })),
  );
  const said = `I like ${SAID_PLURAL[w.en] ?? w.en}.`;
  return {
    prompt: 'Écoute. De quel aliment ou de quelle boisson parle-t-on ?',
    audio: { text: said, lang: 'en-GB' },
    answer,
    traps,
    hint: 'Écoute bien la fin de la phrase, après « I like ».',
    steps: [
      'Écoute encore ce qui vient après « I like ».',
      `Retiens la paire : « ${w.en} », c’est « ${short(w.fr)} ».`,
      `Choisis **${w.fr}**.`,
    ],
  };
}

const LIKED: readonly (readonly [string, string])[] = [
  ['apples', 'les pommes'],
  ['bananas', 'les bananes'],
  ['carrots', 'les carottes'],
  ['grapes', 'le raisin'],
  ['peas', 'les petits pois'],
  ['cheese', 'le fromage'],
  ['rice', 'le riz'],
  ['milk', 'le lait'],
];

function likeFood(rng: Rng): QuestionDraft {
  const [en, fr] = rng.pick(LIKED);
  const good = `I like ${en}`;
  return {
    prompt: `Écris en anglais, avec « like » : « J’aime ${fr}. »`,
    answer: { kind: 'text', accepted: full([good]) },
    traps: [
      { text: `I likes ${en}.`, why: 'Avec « I », « like » ne prend pas de s.' },
      { text: `I like the ${en}.`, why: 'On parle de cet aliment en général : pas de « the » en anglais.' },
      { text: `I’d like ${en}.`, why: '« I’d like » veut dire « je voudrais ». « J’aime » se dit « I like ».' },
    ],
    hint: 'Trois mots : qui, le verbe « aimer », puis l’aliment sans petit mot devant.',
    steps: [
      'Commence par « I like » : cela veut dire « j’aime ».',
      `Ajoute ensuite l’aliment : « ${en} ».`,
      'Vérifie qu’il n’y a pas « the » devant l’aliment.',
      `Écris **${good}.**`,
    ],
  };
}

function lunchRead(rng: Rng): QuestionDraft {
  const [kid, mate] = some(rng, KIDS, 2) as [string, string];
  const [loved, other] = some(rng, FRUIT.slice(0, 7), 2) as [Word, Word];
  const [mine, theirs] = some(rng, DRINKS.slice(0, 5), 2) as [Word, Word];
  const plural = (w: Word) => w.alt?.[0] ?? w.en;
  const lines = rng.shuffle([
    `${kid}: I like ${plural(loved)} and ${mine.en}. I don’t like ${plural(other)}.`,
    `${mate}: I like ${plural(other)} and ${theirs.en}. I don’t like ${plural(loved)}.`,
  ]);
  const fruit = rng.int(0, 1) === 0;
  const good = fruit ? loved : mine;
  const wrong = fruit ? other : theirs;
  return {
    prompt: `Lis les messages. ${fruit ? 'Quel fruit' : 'Quelle boisson'} ${kid} aime-t-${kid === 'Ana' || kid === 'Yuna' ? 'elle' : 'il'} ? Écris le mot en anglais.`,
    figure: { kind: 'document', title: 'Lunch time', lines, credit: WRITTEN },
    answer: { kind: 'text', accepted: full(spellings(good)) },
    traps: [
      {
        text: wrong.en,
        why: fruit ? `Regarde bien : ${kid} écrit « I don’t like ${plural(wrong)} ».` : `C’est la boisson ${de(mate)}.`,
      },
      ...(fruit ? [{ text: plural(wrong), why: `${kid} écrit « I don’t like ${plural(wrong)} ».` }] : []),
      {
        text: fruit ? mine.en : loved.en,
        why: `${kid} l’aime, mais ce n’est pas ${fruit ? 'un fruit' : 'une boisson'}.`,
      },
    ],
    hint: `Trouve la ligne ${de(kid)}. Lis ce qui vient après « I like », pas après « I don’t like ».`,
    steps: [
      `Trouve la ligne qui commence par « ${kid} ».`,
      `Lis après « I like » : « ${plural(loved)} and ${mine.en} ».`,
      `Choisis ${fruit ? 'le fruit' : 'la boisson'} : c’est « ${good.fr} ».`,
      `Écris **${good.en}**.`,
    ],
  };
}

const food: Skill = {
  id: 'acm2-nourriture',
  title: 'La nourriture',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'À manger : bread (pain), cheese (fromage), rice (riz) ; meat (viande), fish (poisson), cake (gâteau).',
      'Fruits et boissons : apple (pomme), strawberry (fraise), water (eau), milk (lait) ; légumes : carrot (carotte), potato (pomme de terre).',
      'Attention au **faux ami** : en anglais d’Angleterre, chips veut dire « frites » ; les chips sont des crisps.',
    ],
    source: source(
      'les besoins quotidiens : la nourriture. Mots : British Council, fiches « Food », « Fruit », « Vegetables » et « Drinks ».',
    ),
    sources: [
      'cycle3-2020',
      'bck-flashcards-food-1',
      'bck-flashcards-food-2',
      'bck-flashcards-fruit',
      'bck-flashcards-vegetables',
      'bck-flashcards-drinks',
      'bck-like',
      'bc-articles-general',
    ],
  },
  sens: [sens('usage', 'Avec « like » et « don’t like », tu dis si les choses sont bonnes ou mauvaises.', 'like-dire')],
  generate: (rng, level): QuestionDraft => {
    if (level === 1)
      return pickEnglish(
        rng,
        COMMON_FOOD,
        'à table',
        'Pense à ton repas. Quel mot anglais as-tu entendu en classe ?',
        SAY,
      );
    if (level === 2) {
      if (rng.int(0, 2) === 0) return heardFood(rng);
      const [list, kind] = rng.pick(FOOD_LISTS);
      return understand(rng, hidden(list), kind, SAY);
    }
    if (level === 3) {
      const [list, kind] = rng.pick(FOOD_LISTS);
      return writeName(rng, withDeterminer(hidden(list)), kind);
    }
    if (level === 4)
      return rng.int(0, 1) === 0 ? pairs(rng, hidden(rng.pick([FOOD, FRUIT, VEGETABLES])), 5, SAY) : likeFood(rng);
    return lunchRead(rng);
  },
};

// ——— 3. some / any ———
const SOME_WHY = 'Phrase qui dit « oui », devant un pluriel ou un nom qu’on ne compte pas : « some ».';
const ANY_WHY = 'Phrase avec « not » (n’t) : on prend « any ».';
const A_WHY = '« a » ou « an » vont avec une seule chose qu’on peut compter.';
const ONE_WHY = 'Une seule chose qu’on compte : « a » ou « an », pas « some ».';
const article = (c: Counted) =>
  c.article === 'an'
    ? `« ${c.one} » commence par un son de voyelle : « an ».`
    : `« ${c.one} » commence par un son de consonne : « a ».`;

/** Un groupe qui appelle « some » : un pluriel ou un nom indénombrable. */
const drawMany = (rng: Rng) => {
  if (rng.int(0, 1) === 0) return { noun: rng.pick(UNCOUNTABLE).en, be: 'is' };
  return { noun: rng.pick(COUNTABLE).many, be: 'are' };
};

function someLevel1(rng: Rng): QuestionDraft {
  const one = rng.int(0, 2) === 0;
  const item = rng.pick(COUNTABLE);
  const many = drawMany(rng);
  const good = one ? item.article : 'some';
  const sentence = one ? `There is … ${item.one} on the table.` : `There ${many.be} … ${many.noun} on the table.`;
  const wrong = ['a', 'an', 'some']
    .filter((x) => x !== good)
    .map((label) => ({ label, why: one ? (label === 'some' ? ONE_WHY : article(item)) : A_WHY }));
  const { answer, traps } = choice(rng, good, wrong);
  const how = one
    ? [
        `Compte : il y a une seule chose, « ${item.one} ».`,
        item.article === 'an'
          ? 'Écoute le début du mot : un son de voyelle appelle « an ».'
          : 'Écoute le début du mot : un son de consonne appelle « a ».',
      ]
    : [
        `Regarde le mot après le trou : « ${many.noun} ».`,
        'Prends « some » pour plusieurs choses ou ce qu’on ne compte pas.',
      ];
  return {
    prompt: `Complète : « ${sentence} »`,
    answer,
    traps,
    hint: 'Regarde le mot après le trou. Y a-t-il une seule chose à compter ?',
    steps: [...how, `Choisis **${good}** : « ${sentence.replace('…', good)} »`],
  };
}

/** « de » élidé devant une voyelle : d’eau, d’oranges, d’œufs. */
const ofFr = (noun: string) => (/^[aeiouœ]/.test(noun) ? `d’${noun}` : `de ${noun}`);
const UNCOUNTABLE_FR: Readonly<Record<string, string>> = { milk: 'lait', water: 'eau', bread: 'pain', rice: 'riz' };

/** Phrase à trou avec « some » ou « any », et sa traduction (qui impose le sens du trou). */
function someOrAny(rng: Rng): { sentence: string; good: 'some' | 'any'; fr: string } {
  const no = rng.int(0, 1) === 0;
  const mass = rng.int(0, 1) === 0 ? rng.pick(UNCOUNTABLE) : undefined;
  const counted = rng.pick(COUNTABLE);
  const noun = mass?.en ?? counted.many;
  const be = mass ? 'is' : 'are';
  const things = no ? ofFr(mass ? (UNCOUNTABLE_FR[mass.en] ?? '') : counted.fr) : (mass?.some ?? `des ${counted.fr}`);
  const [sentence, fr] = rng.pick([
    [
      `There ${no ? (be === 'is' ? 'isn’t' : 'aren’t') : be} … ${noun} in the kitchen.`,
      `Il ${no ? 'n’y a pas' : 'y a'} ${things} dans la cuisine.`,
    ],
    [`I ${no ? 'haven’t got' : 'have got'} … ${noun}.`, `${no ? 'Je n’ai pas' : 'J’ai'} ${things}.`],
  ] as const);
  return { sentence, good: no ? 'any' : 'some', fr };
}

const someSteps = (good: 'some' | 'any', verb: 'Choisis' | 'Écris', sentence: string) => [
  'Cherche « n’t » dans la phrase anglaise.',
  good === 'any'
    ? 'Tu le vois : la phrase dit non, prends « any ».'
    : 'Tu ne le vois pas : la phrase dit oui, prends « some ».',
  `${verb} **${good}** : « ${sentence.replace('…', good)} »`,
];

function someLevel2(rng: Rng): QuestionDraft {
  const { sentence, good } = someOrAny(rng);
  const why = good === 'any' ? ANY_WHY : SOME_WHY;
  const { answer, traps } = choice(rng, good, [
    { label: good === 'any' ? 'some' : 'any', why },
    { label: 'a', why: A_WHY },
  ]);
  return {
    prompt: `Choisis le bon petit mot : « ${sentence} »`,
    answer,
    traps,
    hint: 'La phrase dit-elle « oui », ou contient-elle « n’t » ?',
    steps: someSteps(good, 'Choisis', sentence),
  };
}

function someLevel3(rng: Rng): QuestionDraft {
  const { sentence, good, fr } = someOrAny(rng);
  const why = good === 'any' ? ANY_WHY : SOME_WHY;
  return {
    prompt: `Écris le petit mot anglais qui manque : « ${sentence} » Cela veut dire : « ${fr} »`,
    answer: { kind: 'text', accepted: [good] },
    traps: [
      { text: good === 'any' ? 'some' : 'any', why },
      { text: 'a', why: A_WHY },
    ],
    hint: 'La phrase dit-elle « oui » ou « non » ? Regarde bien le verbe.',
    steps: someSteps(good, 'Écris', sentence),
  };
}

const SMALL_WORDS = ['a', 'an', 'some', 'any'];
const listBlank = (good: string) => ({
  mode: 'list' as const,
  options: SMALL_WORDS,
  correct: SMALL_WORDS.indexOf(good),
});

/** Noms demandés au niveau 4, avec le français qui impose « des » ou « du » (pas des choses précises). */
const ASKED: readonly { readonly en: string; readonly fr: string; readonly small: string }[] = [
  { en: 'bread', fr: 'du pain', small: 'du' },
  { en: 'rice', fr: 'du riz', small: 'du' },
  { en: 'bananas', fr: 'des bananes', small: 'des' },
  { en: 'pears', fr: 'des poires', small: 'des' },
  { en: 'sandwiches', fr: 'des sandwichs', small: 'des' },
  { en: 'biscuits', fr: 'des biscuits', small: 'des' },
  { en: 'apples', fr: 'des pommes', small: 'des' },
  { en: 'oranges', fr: 'des oranges', small: 'des' },
  { en: 'eggs', fr: 'des œufs', small: 'des' },
];

function someAsk(rng: Rng): QuestionDraft {
  const asked = rng.pick(ASKED);
  const sentence = `Can I have … ${asked.en}, please?`;
  const why = 'Pour demander quelque chose, on prend d’habitude « some », même dans une question.';
  return {
    prompt: `Tu demandes poliment ${asked.fr} (rien de précis). Écris le petit mot qui veut dire « ${asked.small} » : « ${sentence} »`,
    answer: { kind: 'text', accepted: ['some'] },
    traps: [
      { text: 'any', why },
      { text: 'a', why: A_WHY },
    ],
    hint: 'Ce n’est pas une question pour savoir : tu demandes qu’on te donne quelque chose.',
    steps: [
      'Lis le début : « Can I have » sert à demander quelque chose.',
      'Garde « some » pour demander, même dans une question.',
      `Écris **some** : « ${sentence.replace('…', 'some')} »`,
    ],
  };
}

function someThree(rng: Rng): QuestionDraft {
  const [one, many] = some(rng, COUNTABLE, 2) as [Counted, Counted];
  const [liquid, none] = some(rng, UNCOUNTABLE, 2) as [(typeof UNCOUNTABLE)[number], (typeof UNCOUNTABLE)[number]];
  return {
    prompt: `Complète avec a, an, some ou any (${one.one}, ${many.many}, ${liquid.en}, ${none.en}).`,
    answer: {
      kind: 'cloze',
      parts: ['I have got ', ` ${one.one}, `, ` ${many.many} and `, ` ${liquid.en}. I haven’t got `, ` ${none.en}.`],
      blanks: [listBlank(one.article), listBlank('some'), listBlank('some'), listBlank('any')],
    },
    hint: 'Pour chaque trou : une seule chose ? plusieurs ou non comptable ? la phrase avec « n’t » ?',
    steps: [
      `Choisis « ${one.article} » devant « ${one.one} » : il y en a un seul.`,
      `Mets « some » devant « ${many.many} » et devant « ${liquid.en} ».`,
      `Mets « any » après « haven’t », devant « ${none.en} ».`,
      `Réponds : **${one.article}, some, some, any**.`,
    ],
  };
}

const BEGINNINGS = ['There is', 'There isn’t', 'There are', 'There aren’t'];

/** Niveau 5 : quantités et absences tirées au hasard ; le début de phrase et le petit mot se lisent sur la liste. */
function fridge(rng: Rng): QuestionDraft {
  const counted = some(rng, COUNTABLE, 4);
  const mass = some(rng, UNCOUNTABLE, 4);
  let countable = 0;
  let uncountable = 0;
  // Un singulier, un pluriel absent ou présent, un indénombrable présent ou absent : 4 lignes sur 5 cas.
  const cases = some(rng, ['one', 'many', 'noMany', 'mass', 'noMass'] as const, 4);
  const rows = cases.map((kind) => {
    if (kind === 'mass' || kind === 'noMass') {
      const noun = at(mass, uncountable++).en;
      const yes = kind === 'mass';
      return {
        line: `${noun}: ${yes ? 'yes' : 'no'}`,
        noun,
        begin: yes ? 'There is' : 'There isn’t',
        small: yes ? 'some' : 'any',
      };
    }
    const c = at(counted, countable++);
    if (kind === 'one')
      return {
        line: `${c.one}: 1`,
        noun: c.one,
        begin: 'There is',
        small: c.article,
      };
    const n = kind === 'many' ? rng.int(2, 6) : 0;
    return {
      line: `${c.many}: ${n}`,
      noun: c.many,
      begin: n > 0 ? 'There are' : 'There aren’t',
      small: n > 0 ? 'some' : 'any',
    };
  });
  const asked = rng.shuffle(rows);
  const kid = rng.pick(KIDS);
  const parts = asked.flatMap((r, i) => [i === 0 ? '' : ` ${at(asked, i - 1).noun}. `, ' ']);
  return {
    prompt: `Lis la liste ${de(kid)} (no ou 0 : il n’y en a pas). Choisis le début et le petit mot. Ordre des phrases : ${asked.map((r) => r.noun).join(', ')}.`,
    figure: { kind: 'document', title: 'In the kitchen', lines: rng.shuffle(rows.map((r) => r.line)), credit: WRITTEN },
    answer: {
      kind: 'cloze',
      parts: [...parts, ` ${at(asked, asked.length - 1).noun}.`],
      blanks: asked.flatMap((r) => [
        { mode: 'list' as const, options: BEGINNINGS, correct: BEGINNINGS.indexOf(r.begin) },
        listBlank(r.small),
      ]),
    },
    hint: 'Pour chaque mot, lis sa ligne : oui ou non ? une seule chose, plusieurs, ou on ne compte pas ?',
    steps: [
      'Regarde le mot : avec un « s » à la fin, prends « are ». Sinon, « is ».',
      'Ajoute « n’t » et « any » si la ligne dit no ou 0.',
      'Sinon, mets « a » ou « an » pour un seul, « some » pour le reste.',
      `Réponds : **${asked.map((r, i) => `${i === 0 ? r.begin : r.begin.toLowerCase()} ${r.small} ${r.noun}`).join(' ; ')}**.`,
    ],
  };
}

const someSkill: Skill = {
  id: 'acm2-some',
  title: 'some (et any)',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**some** veut dire « du, de la, des » : there is some milk, there are some pears.',
      'Avec n’t, dis any : there isn’t any milk ; pour demander poliment, garde some.',
      'Une seule chose : a pear ; an devant un son de voyelle (an apple) ; un **nom indénombrable** (milk) ne prend pas a.',
    ],
    source: source(
      'la grammaire : les quantifieurs. Règles : British Council, « Nouns - countable and uncountable », « Nouns: countable and uncountable » et « Articles ».',
    ),
    sources: ['cycle3-2020', 'bck-countable-uncountable', 'bc-nouns-countable', 'bck-articles'],
  },
  sens: [
    sens('usage', 'En anglais, pour proposer ou demander quelque chose, on dit d’habitude « some ».', 'some-demande'),
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return someLevel1(rng);
    if (level === 2) return someLevel2(rng);
    if (level === 3) return someLevel3(rng);
    if (level === 4) return rng.int(0, 1) === 0 ? someAsk(rng) : someThree(rng);
    return fridge(rng);
  },
};

// ——— 4. Les animaux ———
const CREATURES = [...BUGS, ...OTHER_ANIMALS];
const COMMON_CREATURES = CREATURES.filter((w) =>
  ['bee', 'spider', 'butterfly', 'duck', 'frog', 'owl', 'snail'].includes(w.en),
);
const GARDEN = CREATURES.filter((w) =>
  ['bee', 'ant', 'spider', 'butterfly', 'ladybird', 'caterpillar', 'duck', 'frog', 'owl', 'snail', 'squirrel'].includes(
    w.en,
  ),
);

function bodySentence(rng: Rng): QuestionDraft {
  const p = rng.pick(BODY_PARTS);
  const good = `It’s got ${p.got}`;
  const singular = p.got.startsWith('a ');
  return {
    prompt: `Tu décris un animal. Écris en anglais, en commençant par « It » et avec « got » : « Il a ${p.has}. »`,
    answer: {
      kind: 'text',
      accepted: full(
        [p.got, ...(singular ? [] : [`some ${p.got}`])].flatMap((g) => [`It’s got ${g}`, `It has got ${g}`]),
      ),
    },
    traps: [
      { text: `It got ${p.got}.`, why: 'Il manque « ’s » : on écrit « It’s got ».' },
      { text: `I’ve got ${p.got}.`, why: '« I’ve got » veut dire « j’ai ». Pour un animal : « It’s got ».' },
      singular
        ? { text: `It’s got ${p.en}.`, why: 'Il manque « a » : il y en a un seul.' }
        : { text: `It’s got a ${p.en}.`, why: 'Pas de « a » ici : le mot est au pluriel ou ne se compte pas.' },
    ],
    hint: 'Quelle forme prend « have » après « it » ? Un seul ou plusieurs ?',
    steps: [
      'Commence par « It’s got » : cela veut dire « il a ».',
      `Cherche le mot du corps : « ${p.en} ».`,
      singular ? 'Mets « a » devant, car il y en a un seul.' : 'Écris ce mot juste après, sans « a » devant.',
      `Écris **${good}.**`,
    ],
  };
}

function gardenRead(rng: Rng): QuestionDraft {
  const [a, b, c, d] = some(rng, GARDEN, 4) as [Word, Word, Word, Word];
  const one = (w: Word) => `${aOrAn(w.en)} ${w.en}`;
  const lines = rng.shuffle([
    `There is ${one(a)} under the tree.`,
    `There is ${one(b)} next to the ${a.en}.`,
    `There is ${one(c)} behind the house.`,
    `There is ${one(d)} next to the ${c.en}.`,
  ]);
  const tree = rng.int(0, 1) === 0;
  const [near, target] = tree ? [a, b] : [c, d];
  const [farNear, farTarget] = tree ? [c, d] : [a, b];
  const place = tree ? 'sous l’arbre' : 'derrière la maison';
  return {
    prompt: `Lis ce texte sur le jardin. Un animal est ${place}. Quel animal est à côté de lui ? Écris-le en anglais.`,
    figure: { kind: 'document', title: 'In the garden', lines, credit: WRITTEN },
    answer: { kind: 'text', accepted: full(spellings(target)) },
    traps: [
      { text: near.en, why: `C’est l’animal ${place}. Il reste une étape : cherche son voisin.` },
      { text: farTarget.en, why: `« ${farTarget.en} » est à côté d’un autre animal. Relis la première étape.` },
      { text: farNear.en, why: `« ${farNear.en} » n’est pas à côté de « ${near.en} ».` },
    ],
    hint: `Deux étapes. Cherche d’abord la phrase avec « ${tree ? 'under' : 'behind'} ». Puis la phrase « next to » qui parle de cet animal.`,
    steps: [
      `Cherche « ${tree ? 'under the tree' : 'behind the house'} » : tu trouves « ${near.en} ».`,
      `Cherche ensuite la phrase avec « next to the ${near.en} ».`,
      'Retiens : « next to » veut dire « à côté de ».',
      `Écris **${target.en}**.`,
    ],
  };
}

const animals: Skill = {
  id: 'acm2-animaux',
  title: 'Les animaux',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Petites bêtes : bee (abeille), ant (fourmi), spider (araignée) ; butterfly (papillon), duck (canard), frog (grenouille), owl (hibou).',
      'Le corps : tail (queue), wings (ailes), beak (bec), fur (fourrure) ; feathers (plumes), claws (griffes), shell (coquille).',
      'Pour décrire un animal, utilise **have got** : It’s got wings (il a des ailes).',
    ],
    source: source(
      'l’environnement : les animaux. Mots : British Council, fiches « Bugs », « Birds », « Wild animals » (série 2) et « Animal body parts ».',
    ),
    sources: [
      'cycle3-2020',
      'bck-flashcards-bugs',
      'bck-flashcards-birds',
      'bck-flashcards-wild-2',
      'bck-flashcards-animal-body',
      'bck-have-got',
    ],
  },
  sens: [
    sens(
      'usage',
      '« have got » sert à parler de tes affaires, de ta famille et des parties du corps.',
      'have-got-corps',
    ),
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1)
      return pickEnglish(
        rng,
        COMMON_CREATURES,
        'une petite bête ou un animal',
        'Imagine cet animal. Quel mot anglais as-tu entendu en classe ou en chanson ?',
        SAY,
      );
    if (level === 2) {
      const [list, kind] = rng.pick([
        [BUGS, 'une petite bête'],
        [OTHER_ANIMALS, 'un animal'],
        [BODY_PARTS, 'le corps d’un animal'],
      ] as const);
      return understand(rng, list, kind, SAY);
    }
    if (level === 3) return writeName(rng, withDeterminer(CREATURES), 'un animal');
    if (level === 4) return rng.int(0, 1) === 0 ? pairs(rng, BODY_PARTS, 5, SAY) : bodySentence(rng);
    return gardenRead(rng);
  },
};

// ——— 5. I'd like ———
interface Dish {
  readonly en: string;
  /** « du riz » */
  readonly fr: string;
  /** « le riz » */
  readonly the: string;
}
const DISHES: readonly Dish[] = [
  { en: 'rice', fr: 'du riz', the: 'le riz' },
  { en: 'bread', fr: 'du pain', the: 'le pain' },
  { en: 'cake', fr: 'du gâteau', the: 'le gâteau' },
  { en: 'pasta', fr: 'des pâtes', the: 'les pâtes' },
  { en: 'water', fr: 'de l’eau', the: 'l’eau' },
  { en: 'milk', fr: 'du lait', the: 'le lait' },
  { en: 'cheese', fr: 'du fromage', the: 'le fromage' },
];

const LIKE_WHY = '« I like » veut dire « j’aime ». Pour demander, on dit « I’d like ».';
const OFFER_WHY = '« Would you like…? » propose quelque chose à quelqu’un.';

function likeLevel1(rng: Rng): QuestionDraft {
  const d = rng.pick(DISHES);
  const good = `I’d like some ${d.en}.`;
  const { answer, traps } = choice(rng, good, [
    { label: `I like ${d.en}.`, why: LIKE_WHY },
    { label: `I’ve got some ${d.en}.`, why: '« I’ve got » veut dire « j’ai ».' },
  ]);
  return {
    prompt: `Choisis la phrase qui dit « Je voudrais ${d.fr} ».`,
    answer,
    traps,
    hint: 'Tu ne dis pas ce que tu aimes ni ce que tu as. Tu demandes.',
    steps: [
      'Lis la phrase française : tu demandes quelque chose.',
      'Retiens : « I’d like » veut dire « je voudrais ».',
      `Choisis **${good}**`,
    ],
  };
}

function likeLevel2(rng: Rng): QuestionDraft {
  const d = rng.pick(DISHES);
  const forms = [
    { en: `I’d like some ${d.en}.`, fr: `Je voudrais ${d.fr}.`, start: 'I’d like', mean: 'je voudrais' },
    { en: `I like ${d.en}.`, fr: `J’aime ${d.the}.`, start: 'I like', mean: 'j’aime' },
    { en: `Would you like some ${d.en}?`, fr: `Veux-tu ${d.fr} ?`, start: 'Would you like', mean: 'veux-tu' },
    { en: `I’ve got some ${d.en}.`, fr: `J’ai ${d.fr}.`, start: 'I’ve got', mean: 'j’ai' },
  ];
  const good = rng.pick(forms.slice(0, 3));
  const { answer, traps } = choice(
    rng,
    good.fr,
    forms.filter((f) => f !== good).map((f) => ({ label: f.fr, why: `Cette phrase se dit « ${f.en} ».` })),
  );
  return {
    prompt: `Que veut dire « ${good.en} » ?`,
    answer,
    traps,
    hint: 'Regarde les premiers mots. Parlent-ils d’aimer, d’avoir, de demander ou de proposer ?',
    steps: [
      `Regarde les premiers mots : « ${good.start} ».`,
      `Retiens : « ${good.start} » veut dire « ${good.mean} ».`,
      `Choisis **${good.fr}**`,
    ],
  };
}

function likeLevel3(rng: Rng): QuestionDraft {
  const d = rng.pick(DISHES);
  if (rng.int(0, 2) === 0) {
    const right = ['Would', 'you', 'like', 'some', d.en];
    const items = shuffledOther(rng, right);
    return {
      prompt: `Remets les mots dans l’ordre pour demander à un ami s’il veut ${d.fr}.`,
      answer: { kind: 'order', items, correct: right.map((x) => items.indexOf(x)) },
      hint: 'Dans cette question, le mot pour proposer vient avant la personne.',
      steps: [
        'Commence par « Would » : tu proposes quelque chose.',
        'Place ensuite « you like », puis la fin de la phrase.',
        `Réponds : **${right.join(' ')}?**`,
      ],
    };
  }
  if (rng.int(0, 1) === 0) {
    const good = 'I’d like';
    return {
      prompt: `Écris « Je voudrais » en anglais : « … some ${d.en}, please. »`,
      answer: { kind: 'text', accepted: [good, 'I would like'] },
      traps: [
        { text: 'I like', why: LIKE_WHY },
        { text: 'I’d likes', why: 'Après « I’d », le verbe ne prend pas de s.' },
        { text: 'Would you like', why: OFFER_WHY },
      ],
      hint: 'La forme courte de « I would », puis le verbe « like ».',
      steps: [
        'Lis la phrase : tu demandes quelque chose poliment.',
        'Retiens : « I’d like » veut dire « je voudrais ».',
        `Écris **I’d like** : « I’d like some ${d.en}, please. »`,
      ],
    };
  }
  return {
    prompt: `Propose ${d.fr} à un ami. Écris le premier mot : « … you like some ${d.en}? »`,
    answer: { kind: 'text', accepted: ['Would'] },
    traps: [
      { text: 'Do', why: '« Do you like…? » demande si on aime. Pour proposer : « Would you like…? ».' },
      { text: 'Are', why: '« Are » est le verbe être : il ne va pas avec « like » ici.' },
    ],
    hint: 'Le mot qui, avec « I », se raccourcit en « ’d ».',
    steps: [
      'Lis la consigne : tu proposes quelque chose à un ami.',
      'Retiens la formule qui propose : « Would you like ».',
      `Écris **Would** : « Would you like some ${d.en}? »`,
    ],
  };
}

function likeLevel4(rng: Rng): QuestionDraft {
  const d = rng.pick(DISHES);
  const good = `I’d like some ${d.en}, please`;
  const starts = ['I’d like', 'I would like'];
  return {
    prompt: `Tu es à table. Écris en anglais, avec « like » : « Je voudrais ${d.fr}, s’il te plaît. »`,
    answer: {
      kind: 'text',
      accepted: full(
        // « some » d’abord (la forme enseignée) ; sans « some », la phrase reste juste.
        ['some ', ''].flatMap((small) =>
          starts.flatMap((s) => [
            `${s} ${small}${d.en}, please`,
            `${s} ${small}${d.en} please`,
            `Please, ${s} ${small}${d.en}`,
            `Please ${s} ${small}${d.en}`,
          ]),
        ),
      ),
    },
    traps: [
      { text: `I like some ${d.en}, please.`, why: LIKE_WHY },
      { text: `I’d some ${d.en}, please.`, why: 'Il manque « like » après « I’d ».' },
      { text: `I’d like any ${d.en}, please.`, why: 'Quand on demande, on prend « some ».' },
    ],
    hint: 'Dis « je voudrais », la quantité, l’aliment, puis le mot poli.',
    steps: [
      'Commence par « I’d like » : « je voudrais ».',
      `Ajoute « some ${d.en} » : « ${d.fr} ».`,
      'Termine par « please » : « s’il te plaît ».',
      `Écris **${good}.**`,
    ],
  };
}

/** Niveau 5 : lire une liste (oui / non) puis écrire en entier la proposition et la commande. */
function cafe(rng: Rng): QuestionDraft {
  const [wanted, refused, offered] = some(rng, DISHES, 3) as [Dish, Dish, Dish];
  const lines = rng.shuffle([`${wanted.en}: yes`, `${refused.en}: no`, `${offered.en}: ask your friend`]);
  const starts = ['I’d like', 'I would like'];
  const order = {
    parts: ['Worker: Next, please! — You: ', ', please.'],
    blank: {
      mode: 'text' as const,
      accepted: starts.flatMap((s) =>
        ['some ', '', ...(wanted.en === 'cake' ? ['a '] : [])].map((small) => `${s} ${small}${wanted.en}`),
      ),
    },
    step: `Cherche « yes » : commande « ${wanted.en} » avec « I’d like some ».`,
  };
  const offer = {
    parts: ['You, to your friend: ', ` some ${offered.en}?`],
    blank: { mode: 'text' as const, accepted: ['Would you like'] },
    step: `Cherche « ask your friend » : propose « ${offered.en} » avec « Would you like ».`,
  };
  const [a, b] = rng.shuffle([order, offer]) as [typeof order | typeof offer, typeof order | typeof offer];
  return {
    prompt: `Au café avec un ami, lis ta liste (yes : tu en veux ; no : non ; ask your friend : propose). Écris en anglais, avec « like » : ${a === order ? 'ta commande avec le nom de l’aliment, puis ta proposition' : 'ta proposition, puis ta commande avec le nom de l’aliment'}.`,
    figure: { kind: 'document', title: 'My list', lines, credit: WRITTEN },
    answer: {
      kind: 'cloze',
      parts: [at(a.parts, 0), `${at(a.parts, 1)} ${at(b.parts, 0)}`, at(b.parts, 1)],
      blanks: [a.blank, b.blank],
    },
    hint: 'Pour demander : « je voudrais ». Pour proposer à ton ami : la question avec « you ». Lis bien yes, no et ask.',
    steps: [a.step, b.step, `Écris **${[a, b].map((x) => at(x.blank.accepted, 0)).join(' / ')}**.`],
  };
}

const idLike: Skill = {
  id: 'acm2-id-like',
  title: 'I’d like',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**I’d like** (= I would like) veut dire « je voudrais » : I’d like some cake, please.',
      'Pour proposer, demande : Would you like a drink?',
      'Attention : I like cake = j’aime le gâteau ; I’d like some cake = je voudrais du gâteau.',
    ],
    source: source(
      'accepter ou refuser une proposition, dire ce qu’on veut. Formules : British Council, « will and would », « Ordering food in a café », « Like and don’t like » et « Have got ».',
    ),
    sources: ['cycle3-2020', 'bc-will-would', 'bc-teens-cafe', 'bck-like', 'bck-have-got'],
  },
  sens: [sens('usage', '« I’d like » sert à dire ce que tu veux, ou ce que tu veux faire.', 'would-like-vouloir')],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) return likeLevel1(rng);
    if (level === 2) return likeLevel2(rng);
    if (level === 3) return likeLevel3(rng);
    if (level === 4) return likeLevel4(rng);
    return cafe(rng);
  },
};

export const ENGLISH_SCHOOL_CHAPTER: Chapter = {
  id: 'acm2-ecole-nourriture-animaux',
  subject: 'anglais',
  grade: 'cm2',
  domain: 'langue',
  title: 'École, nourriture, animaux',
  skills: [school, food, someSkill, animals, idLike],
};
