import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { dotted, matching, options } from './present-reguliers.ts';
import { EPOQUES, FETES, REPERES, type Repere } from './comprendre-4e-faits.ts';

/**
 * Espagnol 4e — « Écouter et comprendre » (lot es-4e-06, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai
 * 2025, classe de 4e (informations d'une invitation, chronologie, formules d'interaction, axes culturels). Faits :
 * voir comprendre-4e-faits.ts. Aucune question n'est lue à voix haute (ADR 0061) : les messages et les dialogues sont
 * écrits pour l'exercice et donnés par leur texte.
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 4e';
const CREDIT = 'Texte écrit pour l’exercice.';
const answerStep = (value: string) => `Retiens la réponse : **${value}**`;
const at = <T>(list: readonly T[], i: number): T => {
  const x = list[i];
  if (x === undefined) throw new Error(`indice ${i} hors liste`);
  return x;
};
const unique = <T>(list: readonly T[]): T[] => [...new Set(list)];
const bare = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');
/** Premiers mots d'une réplique, sans ponctuation : de quoi la reconnaître dans une bulle courte. */
const opening = (s: string) =>
  s
    .replace(/[¿?¡!.,:…]/g, '')
    .split(' ')
    .slice(0, 2)
    .join(' ');
const de = (name: string) => (/^[AEIOUYH]/.test(name) ? `d’${name}` : `de ${name}`);
const written = (...forms: readonly string[]) => dotted(...unique(forms.flatMap((f) => [f, bare(f)])));
const others = <T>(rng: Rng, list: readonly T[], right: T, n: number): T[] =>
  rng.shuffle(list.filter((x) => x !== right)).slice(0, n);
const doc = (title: string, lines: readonly string[]) => ({
  kind: 'document' as const,
  title,
  lines: [...lines],
  credit: CREDIT,
});

type Blank =
  | { readonly mode: 'text'; readonly accepted: string[] }
  | { readonly mode: 'list'; readonly options: string[]; readonly correct: number };
const listBlank = (rng: Rng, right: string, wrong: readonly string[]): Blank => {
  const opts = rng.shuffle([right, ...wrong]);
  return { mode: 'list', options: opts, correct: opts.indexOf(right) };
};

/** Mise dans l'ordre : `sorted` est l'ordre juste, présenté mélangé. */
function ordering(rng: Rng, sorted: readonly string[]) {
  let items = rng.shuffle(sorted);
  while (items.every((x, i) => x === sorted[i])) items = rng.shuffle(sorted);
  return { kind: 'order' as const, items, correct: sorted.map((x) => items.indexOf(x)) };
}

// ——— Données communes aux messages et aux dialogues ———

const NAMES = ['Inés', 'Pablo', 'Lucía', 'Hugo', 'Clara', 'Javier', 'Sofía', 'Mateo'] as const;

interface Word {
  readonly es: string;
  readonly fr: string;
}
interface Event extends Word {
  /** Même événement avec l'article défini. */
  readonly def: string;
  /** Titre du sujet du message, en français. */
  readonly theme: string;
}
const EVENTS: readonly Event[] = [
  { es: 'un concierto', def: 'el concierto', fr: 'un concert', theme: 'Une invitation à un concert' },
  { es: 'una fiesta', def: 'la fiesta', fr: 'une fête', theme: 'Une invitation à une fête' },
  { es: 'un partido de baloncesto', def: 'el partido', fr: 'un match de basket', theme: 'Un match de basket' },
  { es: 'una excursión', def: 'la excursión', fr: 'une excursion', theme: 'Une excursion' },
  { es: 'una visita al museo', def: 'la visita al museo', fr: 'une visite au musée', theme: 'Une visite au musée' },
  { es: 'una película en el cine', def: 'la película', fr: 'un film au cinéma', theme: 'Une séance de cinéma' },
];
const DAYS: readonly Word[] = [
  { es: 'miércoles', fr: 'mercredi' },
  { es: 'jueves', fr: 'jeudi' },
  { es: 'viernes', fr: 'vendredi' },
  { es: 'sábado', fr: 'samedi' },
  { es: 'domingo', fr: 'dimanche' },
];
const PLACES: readonly Word[] = [
  { es: 'en la plaza', fr: 'sur la place' },
  { es: 'en la estación', fr: 'à la gare' },
  { es: 'en mi casa', fr: 'chez la personne qui écrit' },
  { es: 'en el parque', fr: 'au parc' },
  { es: 'en el instituto', fr: 'au collège' },
  { es: 'en la biblioteca', fr: 'à la bibliothèque' },
];
const THINGS: readonly Word[] = [
  { es: 'una chaqueta', fr: 'une veste' },
  { es: 'una gorra', fr: 'une casquette' },
  { es: 'un bocadillo', fr: 'un sandwich' },
  { es: 'una botella de agua', fr: 'une bouteille d’eau' },
  { es: 'una cámara', fr: 'un appareil photo' },
  { es: 'un paraguas', fr: 'un parapluie' },
];
/** Heures de l'après-midi : le nombre en lettres et en chiffres. */
const HOURS = [
  { es: 'tres', n: 3 },
  { es: 'cuatro', n: 4 },
  { es: 'cinco', n: 5 },
  { es: 'seis', n: 6 },
  { es: 'siete', n: 7 },
  { es: 'ocho', n: 8 },
] as const;
type Hour = (typeof HOURS)[number];

const hourForms = (h: Hour) =>
  [h.n, h.n + 12].flatMap((n) => [`${n}`, `${n} h`, `${n}h`, `${n}:00`, `${n} h 00`, `${n} heures`]);
const hourAccepted = (h: Hour) => dotted(...hourForms(h));
const wordAccepted = (w: Word) => {
  const noun = w.es.replace(/^(un|una) /, '');
  return written(w.es, noun, `${w.es.startsWith('una ') ? 'la' : 'el'} ${noun}`);
};
const dayAccepted = (d: Word) => written(d.es, `el ${d.es}`, d.fr);

// ——— 1. Message court ———

interface Message {
  readonly to: string;
  readonly from: string;
  readonly event: Event;
  readonly day: Word;
  readonly place: Word;
  readonly thing: Word;
  readonly hour: Hour;
}

function message(rng: Rng): Message {
  const [to, from] = rng.shuffle(NAMES);
  return {
    to: to as string,
    from: from as string,
    event: rng.pick(EVENTS),
    day: rng.pick(DAYS),
    place: rng.pick(PLACES),
    thing: rng.pick(THINGS),
    hour: rng.pick(HOURS),
  };
}

const invitation = (m: Message) => [
  `¡Hola, ${m.to}!`,
  `El ${m.day.es} hay ${m.event.es}.`,
  `Nos vemos ${m.place.es} a las ${m.hour.es} de la tarde.`,
  `Tienes que traer ${m.thing.es}.`,
  `Un abrazo, ${m.from}`,
];

const READ = 'Lis le message.';

function messageQuestion(rng: Rng, level: Level): QuestionDraft {
  const m = message(rng);
  const figure = doc(`Mensaje de ${m.from}`, invitation(m));
  if (level === 1) {
    const { answer, traps } = options(
      rng,
      m.event.theme,
      others(rng, EVENTS, m.event, 2).map(
        (e) => [e.theme, `Cherche « ${e.es} » dans le message : ces mots n’y sont pas.`] as const,
      ),
    );
    return {
      prompt: `${READ} Choisis son sujet.`,
      figure,
      answer,
      traps,
      hint: 'Cherche à la ligne 2 ce qui a lieu ce jour-là, après « hay ».',
      steps: [
        'Regarde la ligne 2 : elle annonce l’activité.',
        `Repère les mots « ${m.event.es} » : ils veulent dire « ${m.event.fr} ».`,
        answerStep(m.event.theme),
      ],
    };
  }
  if (level === 2) {
    const asked = rng.pick([
      {
        question: 'Choisis le lieu du rendez-vous.',
        right: m.place,
        list: PLACES,
        line: 3,
        clue: 'Cherche les mots qui suivent « Nos vemos ».',
      },
      {
        question: 'Choisis ce qu’il faut apporter.',
        right: m.thing,
        list: THINGS,
        line: 4,
        clue: 'Cherche les mots qui suivent « traer » (apporter).',
      },
      {
        question: 'Choisis le jour annoncé.',
        right: m.day,
        list: DAYS,
        line: 2,
        clue: 'Cherche le nom du jour après « El ».',
      },
    ]);
    const { answer, traps } = options(
      rng,
      asked.right.fr,
      others(rng, asked.list, asked.right, 3).map(
        (w) => [w.fr, `« ${w.fr} » se dirait « ${w.es} » : relis la ligne ${asked.line}.`] as const,
      ),
    );
    return {
      prompt: `${READ} ${asked.question}`,
      figure,
      answer,
      traps,
      hint: asked.clue,
      steps: [
        `Regarde la ligne ${asked.line}.`,
        `Repère « ${asked.right.es} » et traduis ces mots.`,
        answerStep(asked.right.fr),
      ],
    };
  }
  if (level === 3) {
    if (rng.int(0, 1) === 0) {
      const wrong = others(rng, HOURS, m.hour, 2);
      return {
        prompt: `${READ} Écris en chiffres l’heure du rendez-vous.`,
        figure,
        answer: { kind: 'text', accepted: hourAccepted(m.hour) },
        traps: wrong.map((h) => ({ text: `${h.n}`, why: `${h.n} se dit « ${h.es} » : relis la ligne 3.` })),
        hint: 'Cherche le mot placé après « a las », puis compte en espagnol.',
        steps: [
          'Regarde la ligne 3 : cherche « a las ».',
          `Traduis le mot qui suit : « ${m.hour.es} » vaut ${m.hour.n}.`,
          answerStep(`${m.hour.n}`),
        ],
      };
    }
    return {
      prompt: `${READ} Écris en espagnol ce qu’il faut apporter.`,
      figure,
      answer: { kind: 'text', accepted: wordAccepted(m.thing) },
      traps: others(rng, THINGS, m.thing, 2).map((w) => ({
        text: w.es,
        why: `« ${w.es} » veut dire « ${w.fr} » : ce n’est pas écrit dans le message.`,
      })),
      hint: 'Cherche la phrase qui commence par « Tienes que » (tu dois).',
      steps: [
        'Cherche « Tienes que traer » : « tu dois apporter ».',
        'Recopie les mots qui suivent, sans en changer.',
        answerStep(m.thing.es),
      ],
    };
  }
  if (level === 5) return messageSynthesis(rng, m);
  const oldDay = at(others(rng, DAYS, m.day, 1), 0);
  const oldHour = at(others(rng, HOURS, m.hour, 1), 0);
  const lines = [
    `¡Hola, ${m.to}! Tengo noticias sobre ${m.event.def}.`,
    `Antes, la cita era el ${oldDay.es} a las ${oldHour.es}.`,
    `Ahora es el ${m.day.es} a las ${m.hour.es} de la tarde.`,
    `Nos vemos ${m.place.es}. Un abrazo, ${m.from}`,
  ];
  const askHour = rng.int(0, 1) === 0;
  return {
    prompt: askHour
      ? `${READ} Écris en chiffres l’heure du nouveau rendez-vous.`
      : `${READ} Écris le jour du nouveau rendez-vous.`,
    figure: doc(`Mensaje de ${m.from}`, lines),
    answer: { kind: 'text', accepted: askHour ? hourAccepted(m.hour) : dayAccepted(m.day) },
    traps: [
      askHour
        ? { text: `${oldHour.n}`, why: `${oldHour.n} est l’ancienne heure : la phrase commence par « Antes ».` }
        : { text: oldDay.es, why: `« ${oldDay.es} » est l’ancien jour : la phrase commence par « Antes ».` },
    ],
    hint: 'Le message donne deux rendez-vous : un seul est encore valable.',
    steps: [
      'Sépare les deux phrases : « Antes » (avant) et « Ahora » (maintenant).',
      'Garde seulement la phrase qui commence par « Ahora ».',
      answerStep(askHour ? `${m.hour.n}` : m.day.es),
    ],
  };
}

/** Niveau 5 : le message dans son contexte (chronologie ou résumé). */
function messageSynthesis(rng: Rng, m: Message): QuestionDraft {
  const oldDay = at(others(rng, DAYS, m.day, 1), 0);
  if (rng.int(0, 1) === 0) {
    const task = rng.pick([
      { es: 'hacer los deberes', fr: 'faire les devoirs' },
      { es: 'ordenar tu habitación', fr: 'ranger sa chambre' },
      { es: 'comprar el pan', fr: 'acheter le pain' },
    ]);
    const activity = rng.pick([
      { es: 'jugar al baloncesto', fr: 'jouer au basket' },
      { es: 'visitar el museo', fr: 'visiter le musée' },
      { es: 'pasear por el parque', fr: 'se promener au parc' },
    ]);
    const night = rng.pick([
      { es: 'cenar en mi casa', fr: 'dîner chez la personne qui écrit' },
      { es: 'ver una película', fr: 'regarder un film' },
      { es: 'ir a un concierto', fr: 'aller à un concert' },
    ]);
    const lines = rng.shuffle([
      `Por la noche, vamos a ${night.es}.`,
      `Después de comer, vamos a ${activity.es}.`,
      `Antes de comer, tienes que ${task.es}.`,
      'Vamos a comer a las dos.',
    ]);
    const sorted = [task.fr, 'déjeuner', activity.fr, night.fr].map((s) => s.charAt(0).toUpperCase() + s.slice(1));
    return {
      prompt: 'Lis le programme de demain. Range les actions dans l’ordre de la journée.',
      figure: doc(`Mañana, con ${m.from}`, lines),
      answer: ordering(rng, sorted),
      hint: 'L’ordre des lignes n’est pas celui de la journée : cherche les mots qui situent dans le temps.',
      steps: [
        'Cherche d’abord le repas de midi : « comer ».',
        'Place avant lui « Antes de comer », après lui « Después de comer ».',
        'Mets « Por la noche » (le soir) à la fin.',
        answerStep(sorted.join(' → ')),
      ],
    };
  }
  const lines = [
    `¡Hola, ${m.to}! Ayer no pude llamarte.`,
    `La cita para ${m.event.def} era el ${oldDay.es}, pero no es posible.`,
    `Vamos a ir el ${m.day.es}. Nos vemos a las ${m.hour.es} de la tarde.`,
    `Además, tienes que traer ${m.thing.es}. ${m.from}`,
  ];
  return {
    prompt: 'Lis le message. Complète le résumé pour un ami qui ne lit pas l’espagnol.',
    figure: doc(`Mensaje de ${m.from}`, lines),
    answer: {
      kind: 'cloze',
      parts: ['Jour choisi : ', '. Heure (en chiffres) : ', '. À apporter : ', '.'],
      blanks: [
        listBlank(rng, m.day.fr, [
          oldDay.fr,
          ...others(rng, DAYS, m.day, 4)
            .filter((d) => d !== oldDay)
            .slice(0, 2)
            .map((d) => d.fr),
        ]),
        { mode: 'text', accepted: hourAccepted(m.hour) },
        listBlank(
          rng,
          m.thing.fr,
          others(rng, THINGS, m.thing, 3).map((t) => t.fr),
        ),
      ],
    },
    hint: 'Un jour est abandonné après « pero » : ne le garde pas.',
    steps: [
      `Cherche « Vamos a ir » : le jour gardé est « ${m.day.es} ».`,
      `Traduis l’heure placée après « a las » : « ${m.hour.es} ».`,
      `Cherche l’objet après « traer » : « ${m.thing.es} ».`,
      answerStep(`${m.day.fr} ; ${m.hour.n} ; ${m.thing.fr}`),
    ],
  };
}

// ——— 2. Dialogue ———

type Intent = 'accepter' | 'refuser' | 'repeter' | 'autorisation' | 'remercier' | 'partir' | 'desaccord';
/** Réplique espagnole et sa traduction. */
type Formula = readonly [es: string, fr: string];
const INTENTS: Readonly<Record<Intent, { readonly fr: string; readonly formulas: readonly Formula[] }>> = {
  accepter: {
    fr: 'Accepter',
    formulas: [
      ['¡Genial! Sin problema.', 'génial, pas de problème'],
      ['¡Estupendo!', 'formidable'],
      ['Sin problema.', 'pas de problème'],
    ],
  },
  refuser: {
    fr: 'Refuser',
    formulas: [
      ['Lo siento, no puedo.', 'désolé, je ne peux pas'],
      ['¡Ni hablar!', 'pas question'],
      ['No puedo.', 'je ne peux pas'],
    ],
  },
  repeter: {
    fr: 'Demander de redire ou de ralentir',
    formulas: [
      ['¿Puedes repetir, por favor?', 'peux-tu répéter, s’il te plaît'],
      ['¿Puedes hablar más despacio, por favor?', 'peux-tu parler plus lentement'],
    ],
  },
  autorisation: { fr: 'Demander une autorisation', formulas: [['¿Se puede pasar?', 'peut-on entrer']] },
  remercier: {
    fr: 'Remercier',
    formulas: [
      ['Muchas gracias.', 'merci beaucoup'],
      ['Te lo agradezco.', 'je t’en remercie'],
    ],
  },
  partir: {
    fr: 'Dire qu’on doit partir',
    formulas: [['Lo siento, pero tengo que irme.', 'désolé, mais je dois m’en aller']],
  },
  desaccord: {
    fr: 'Dire qu’on n’est pas du même avis',
    formulas: [['No estoy de acuerdo contigo.', 'je ne suis pas d’accord avec toi']],
  },
};
const INTENT_IDS = Object.keys(INTENTS) as Intent[];
const sample = (i: Intent) => at(INTENTS[i].formulas, 0)[0];
/** « Refuser » et « ne pas être du même avis » se recoupent : jamais proposés ensemble. */
const rivals = (a: Intent, b: Intent) =>
  (a === 'refuser' && b === 'desaccord') || (a === 'desaccord' && b === 'refuser');
const translate = (es: string, fr: string) => `Traduis « ${opening(es)}… » : cela veut dire « ${fr} ».`;

const INVITES = [
  '¿Vienes al cine el sábado?',
  '¿Quieres jugar al fútbol esta tarde?',
  '¿Vamos a la piscina mañana?',
  '¿Vienes a mi casa después de clase?',
  '¿Quieres ir al concierto conmigo?',
  '¿Hacemos los deberes juntos hoy?',
] as const;

const SCRIPTS: readonly { readonly about: string; readonly lines: readonly string[] }[] = [
  {
    about: 'une sortie au cinéma',
    lines: [
      '¡Hola! ¿Qué tal?',
      'Muy bien, gracias. ¿Vienes al cine el sábado?',
      'Lo siento, el sábado no puedo. ¿Y el domingo?',
      'El domingo, sin problema.',
    ],
  },
  {
    about: 'le chemin vers la place',
    lines: [
      'Por favor, ¿dónde está la Plaza Mayor?',
      'Está al final de esta calle, a la derecha.',
      '¿Puede repetir, por favor?',
      'Claro: primero sigue la calle y luego gira a la derecha.',
    ],
  },
  {
    about: 'une arrivée en retard',
    lines: [
      '¿Se puede pasar?',
      'Sí, pasa. ¡Llegas muy tarde!',
      'Lo siento, perdí el autobús.',
      'Vale, no pasa nada. Siéntate.',
    ],
  },
  {
    about: 'un appel au téléphone',
    lines: [
      '¿Diga?',
      'Hola, soy Marta. ¿Está Luis?',
      'Sí, soy yo. ¿Qué pasa?',
      'Mañana hay un concierto. ¿Quieres venir?',
    ],
  },
  {
    about: 'les vacances',
    lines: [
      '¿Adónde vas a ir de vacaciones?',
      'Voy a ir a Andalucía. ¿Y tú?',
      'Yo me quedo aquí, en mi pueblo.',
      '¡Qué pena! Te voy a mandar una foto.',
    ],
  },
  {
    about: 'un exercice difficile',
    lines: [
      'No comprendo este ejercicio.',
      '¿Necesitas ayuda?',
      'Sí, por favor. ¿Me lo puedes explicar?',
      'Vale, te lo explico después de clase.',
    ],
  },
  {
    about: 'un avis sur un tableau',
    lines: [
      '¿Te gusta este cuadro?',
      'No mucho. Prefiero las fotos.',
      'No estoy de acuerdo: el cuadro es más original.',
      'Bueno, cada uno tiene sus gustos.',
    ],
  },
];

const EXCUSES = [
  'tengo que cuidar a mi hermano',
  'tengo que estudiar',
  'tengo que visitar a mi abuela',
  'tengo que ayudar a mi padre',
  'tengo entrenamiento',
] as const;

function dialogueQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const three: Intent[] = ['accepter', 'refuser', 'repeter'];
    const intent = rng.pick(three);
    const [reply, meaning] = rng.pick(INTENTS[intent].formulas);
    const [a, b] = rng.shuffle(NAMES) as [string, string];
    const { answer, traps } = options(
      rng,
      INTENTS[intent].fr,
      three
        .filter((i) => i !== intent)
        .map((i) => [INTENTS[i].fr, `Pour cela, on dirait plutôt « ${sample(i)} »`] as const),
    );
    return {
      prompt: `Lis le dialogue. Choisis ce que fait ${b}.`,
      figure: doc('Diálogo', [`${a} : ${rng.pick(INVITES)}`, `${b} : ${reply}`]),
      answer,
      traps,
      hint: 'Lis seulement la réplique de la ligne 2 : cherche un « non », une demande ou un « oui ».',
      steps: [`Regarde la réponse ${de(b)} à la ligne 2.`, translate(reply, meaning), answerStep(INTENTS[intent].fr)],
    };
  }
  if (level === 2) {
    if (rng.int(0, 1) === 0) {
      const picked = rng.shuffle(INTENT_IDS);
      const three = picked.filter((i) => !picked.slice(0, picked.indexOf(i)).some((j) => rivals(i, j))).slice(0, 3);
      const pairs = three.map((i) => [rng.pick(INTENTS[i].formulas)[0], INTENTS[i].fr] as const);
      return {
        prompt: `Associe chaque réplique à son intention : ${pairs.map(([f]) => `« ${f} »`).join(', ')}.`,
        answer: matching(rng, pairs),
        hint: 'Commence par la réplique dont tu reconnais un mot.',
        steps: [
          'Lis chaque réplique et repère son mot principal.',
          'Associe d’abord la réplique dont tu es sûr, puis les autres.',
          answerStep(pairs.map(([f, fr]) => `${opening(f)} = ${fr}`).join(' ; ')),
        ],
      };
    }
    const intent = rng.pick(INTENT_IDS);
    const [formula, meaning] = rng.pick(INTENTS[intent].formulas);
    const { answer, traps } = options(
      rng,
      INTENTS[intent].fr,
      others(
        rng,
        INTENT_IDS.filter((i) => !rivals(i, intent)),
        intent,
        3,
      ).map((i) => [INTENTS[i].fr, `Pour cela, on dirait plutôt « ${sample(i)} »`] as const),
    );
    return {
      prompt: `Pendant une conversation, un camarade dit : « ${formula} » Choisis son intention.`,
      answer,
      traps,
      hint: 'Cherche le verbe ou le mot qui porte le sens, puis imagine la situation.',
      steps: [
        translate(formula, meaning),
        'Demande-toi à quoi sert cette phrase dans la conversation.',
        answerStep(INTENTS[intent].fr),
      ],
    };
  }
  if (level === 3) {
    const { about, lines: script } = rng.pick(SCRIPTS);
    return {
      prompt: `Range les répliques pour reconstruire le dialogue sur ${about}.`,
      answer: ordering(rng, script),
      hint: 'Cherche la réplique qui peut ouvrir la conversation, puis celle qui lui répond.',
      steps: [
        `Commence par la réplique « ${opening(at(script, 0))}… ».`,
        'Après chaque question, cherche la phrase qui y répond.',
        'Relis tout le dialogue pour vérifier qu’il se suit.',
        answerStep(script.map(opening).join(' → ')),
      ],
    };
  }
  const [a, b, c] = rng.shuffle(NAMES) as [string, string, string];
  const activity = rng.pick(['al cine', 'a la piscina', 'al parque', 'al museo', 'al partido']);
  const day = rng.pick(DAYS);
  if (level === 4) {
    const excuse = rng.pick(EXCUSES);
    const [first, second] = rng.shuffle([b, c]) as [string, string];
    const changes = rng.pick(['¡Genial!', '¡Estupendo!', 'Sin problema.']);
    const question = `${a} : ¿Vais a venir ${activity} el ${day.es}?`;
    const yes = `${first} : ${changes}`;
    const no = `${first} : Ay, no: ${excuse}. No puedo.`;
    const doubt = `${second} : No sé… Tengo mucho trabajo.`;
    const finally_ = `${second} : Pues yo termino hoy. ¡Voy contigo, ${a}!`;
    const lines = rng.pick([
      [question, yes, doubt, no, finally_],
      [question, doubt, yes, finally_, no],
    ]);
    return {
      prompt: `Lis le dialogue. Écris le prénom de la personne invitée qui vient avec ${a}.`,
      figure: doc('Diálogo', lines),
      answer: { kind: 'text', accepted: written(second) },
      traps: [
        { text: first, why: `${first} dit d’abord oui, puis « No puedo » : lis jusqu’au bout.` },
        { text: a, why: `${a} est la personne qui invite : cherche une personne invitée.` },
      ],
      hint: 'Un avis peut changer au fil de la conversation : lis chaque personne jusqu’au bout.',
      steps: [
        `Suis toutes les répliques ${de(first)}, puis celles ${de(second)}.`,
        'Garde le dernier avis de chaque personne, pas le premier.',
        answerStep(second),
      ],
    };
  }
  const refused = at(others(rng, DAYS, day, 1), 0);
  const hour = rng.pick(HOURS);
  const thing = rng.pick(THINGS);
  const lines = [
    `${a} : ¿Quieres ir ${activity} el ${refused.es}?`,
    `${b} : Lo siento, el ${refused.es} no puedo. ¿Y el ${day.es}?`,
    `${a} : Vale. ¿Quedamos a las ${hour.es} de la tarde?`,
    `${b} : Sin problema. ¿Qué tengo que llevar?`,
    `${a} : Yo llevo la merienda. Tú tienes que llevar ${thing.es}.`,
  ];
  return {
    prompt: 'Lis le dialogue. Complète le résumé de ce qui est décidé.',
    figure: doc('Diálogo', lines),
    answer: {
      kind: 'cloze',
      parts: [`${a} et ${b} se retrouvent. Jour choisi : `, '. Heure (en chiffres) : ', `. ${b} apporte : `, '.'],
      blanks: [
        listBlank(rng, day.fr, [
          refused.fr,
          ...others(rng, DAYS, day, 4)
            .filter((d) => d !== refused)
            .slice(0, 2)
            .map((d) => d.fr),
        ]),
        { mode: 'text', accepted: hourAccepted(hour) },
        listBlank(rng, thing.fr, ['le goûter', ...others(rng, THINGS, thing, 2).map((t) => t.fr)]),
      ],
    },
    hint: 'Distingue ce qui est proposé de ce qui est accepté, et qui apporte quoi.',
    steps: [
      `Écarte le jour refusé : ${b} dit « no puedo ».`,
      `Cherche « Quedamos a las ${hour.es} » : c’est l’heure.`,
      `Lis la fin : « Tú » désigne ${b}.`,
      answerStep(`${day.fr} ; ${hour.n} ; ${thing.fr}`),
    ],
  };
}

// ——— 3. Repères culturels ———

const VILLES = REPERES.filter((r) => r.kind === 'ville');
const ARTISTES = unique([...REPERES.filter((r) => r.kind === 'artiste').map((r) => r.answer), 'Dalí', 'Gaudí']);
const poolFor = (r: Repere) => (r.kind === 'ville' ? VILLES.map((v) => v.answer) : ARTISTES);
const wrongWhy = (label: string) => {
  const owner = REPERES.find((r) => r.answer === label);
  return owner ? `« ${label} » va avec ${owner.name}.` : `« ${label} » ne va pas avec ce repère.`;
};
const accepted = (r: Repere) => written(r.answer, ...r.alt);
const family = (r: Repere) =>
  r.kind === 'ville' ? 'un lieu ou une fête, donc une ville' : 'une œuvre, donc un artiste';

function repereChoice(rng: Rng, r: Repere, count: number): QuestionDraft {
  const { answer, traps } = options(
    rng,
    r.answer,
    others(rng, poolFor(r), r.answer, count - 1).map((x) => [x, wrongWhy(x)] as const),
  );
  return {
    prompt: `Choisis la réponse. ${r.ask}`,
    answer,
    traps,
    hint: 'Élimine d’abord les propositions que tu relies à un autre repère.',
    steps: [
      `Repère de quoi on parle : ${r.name}.`,
      `Retiens le lien : ce repère va avec « ${r.answer} ».`,
      answerStep(r.answer),
    ],
  };
}

const ERAS = {
  musulmane: 'al-Ándalus, l’Espagne musulmane',
  prehispanique: 'les cultures préhispaniques d’Amérique',
} as const;

function cultureQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const kind = rng.int(0, 2);
    if (kind === 0) {
      const e = rng.pick(EPOQUES);
      const other = e.era === 'musulmane' ? 'prehispanique' : 'musulmane';
      const { answer, traps } = options(rng, ERAS[e.era], [
        [ERAS[other], `Ce repère-là appartient à une autre histoire : ${e.name} n’en fait pas partie.`],
        ['l’Empire romain', `Les Romains sont une autre histoire : ${e.name} n’est pas un repère romain.`],
      ]);
      return {
        prompt: `Choisis à quelle histoire appartient ${e.name}.`,
        answer,
        traps,
        hint: 'Demande-toi si ce monument se trouve en Espagne ou en Amérique.',
        steps: [
          `Repère le monument : ${e.name}.`,
          e.era === 'musulmane'
            ? 'Retiens qu’il rappelle la période musulmane en Espagne.'
            : 'Retiens qu’il date d’avant l’arrivée des Espagnols en Amérique.',
          answerStep(ERAS[e.era]),
        ],
      };
    }
    if (kind === 1) {
      const { answer, traps } = options(rng, 'tout au sud de l’Espagne', [
        ['tout au nord de l’Espagne', 'Le nord est de l’autre côté : l’Andalousie est au sud.'],
        ['en Amérique du Sud', 'L’Andalousie est une région d’Espagne, pas d’Amérique.'],
      ]);
      return {
        prompt: rng.pick([
          'Choisis où se trouve l’Andalousie (Andalucía).',
          'Un ami part en Andalucía. Choisis où il va.',
          'Sur ta carte, tu cherches l’Andalousie. Choisis où regarder.',
        ]),
        answer,
        traps,
        hint: 'C’est une région de la péninsule ibérique : pense au climat chaud.',
        steps: [
          'Rappelle-toi que l’Andalousie est une région d’Espagne.',
          'Place-la à l’extrême sud de la péninsule ibérique.',
          answerStep('tout au sud de l’Espagne'),
        ],
      };
    }
    return repereChoice(rng, rng.pick(REPERES), 3);
  }
  if (level === 2) {
    const kind = rng.int(0, 2);
    if (kind === 0) {
      const f = rng.pick(FETES);
      const { answer, traps } = options(
        rng,
        f.country,
        ['España', 'México', 'Colombia', 'Argentina', 'Perú']
          .filter((c) => c !== f.country)
          .slice(0, 3)
          .map(
            (c) => [c, `${f.name.charAt(0).toUpperCase()}${f.name.slice(1)} n’est pas le repère de ce pays.`] as const,
          ),
      );
      return {
        prompt: `Choisis le pays où l’on célèbre ${f.name}.`,
        answer,
        traps,
        hint: 'Rapproche le nom de la fête d’un pays que tu associes à elle.',
        steps: [
          `Lis le nom de la fête : ${f.name}.`,
          'Élimine les pays que tu ne relies pas à elle.',
          answerStep(f.country),
        ],
      };
    }
    if (kind === 1) {
      const three = rng.shuffle(REPERES.filter((r) => r.kind === 'ville')).slice(0, 3);
      return {
        prompt: `Associe chaque repère à sa ville : ${three.map((r) => r.name).join(' ; ')}.`,
        answer: matching(
          rng,
          three.map((r) => [r.name, r.answer] as const),
        ),
        hint: 'Commence par la paire dont tu es le plus sûr.',
        steps: [
          'Lis les trois repères puis les trois villes.',
          'Associe la paire sûre, puis déduis les deux autres.',
          answerStep(three.map((r) => `${r.name} = ${r.answer}`).join(' ; ')),
        ],
      };
    }
    return repereChoice(rng, rng.pick(REPERES), 4);
  }
  if (level === 3) {
    const r = rng.pick(REPERES.filter((x) => x.typed));
    return {
      prompt: r.kind === 'ville' ? `Écris le nom de la ville. ${r.ask}` : `Écris le nom de l’artiste. ${r.ask}`,
      answer: { kind: 'text', accepted: accepted(r) },
      traps: others(rng, poolFor(r), r.answer, 2).map((x) => ({ text: x, why: wrongWhy(x) })),
      hint:
        r.kind === 'ville'
          ? 'Pense aux grandes villes d’Espagne et de Colombie.'
          : 'Pense aux peintres du monde hispanique.',
      steps: [
        `Repère le sujet : ${r.name}.`,
        `Classe-le : c’est ${family(r)}. Retiens qu’il va avec « ${r.answer} ».`,
        answerStep(r.answer),
      ],
    };
  }
  if (level === 4) {
    const artists = rng.shuffle(REPERES.filter((r) => r.kind === 'artiste')).slice(0, 2);
    const towns = rng.shuffle(VILLES).slice(0, 3);
    const five = rng.shuffle([...artists, ...towns]);
    return {
      prompt: `Associe chaque repère à sa ville ou à son artiste : ${five.map((r) => r.name).join(' ; ')}.`,
      answer: matching(
        rng,
        five.map((r) => [r.name, r.answer] as const),
      ),
      hint: 'Sépare d’abord les œuvres des lieux et des fêtes.',
      steps: [
        'Trie les cinq repères : les œuvres d’un côté, les lieux de l’autre.',
        'Relie les œuvres aux artistes, puis les lieux aux villes.',
        'Vérifie que chaque réponse sert une seule fois.',
        answerStep(five.map((r) => `${r.name} = ${r.answer}`).join(' ; ')),
      ],
    };
  }
  const three = rng.shuffle(REPERES.filter((r) => r.typed)).slice(0, 3);
  const who = rng.pick(NAMES);
  const starts = ['Primero', 'Luego', 'Por último'];
  const lines = [
    `El año pasado, ${who} hizo un viaje cultural.`,
    ...three.map((r, i) => `${at(starts, i)}, ${r.story}.`),
  ];
  const label = (r: Repere, i: number) => `Ligne ${i + 2}, ${r.kind === 'ville' ? 'la ville' : 'l’artiste'} : `;
  return {
    prompt: `Lis le récit. Écris la ville ou l’artiste qui va avec chaque étape.`,
    figure: doc(`El viaje de ${who}`, lines),
    answer: {
      kind: 'cloze',
      parts: [...three.map((r, i) => `${i === 0 ? '' : ' ; '}${label(r, i)}`), '.'],
      blanks: three.map((r) => ({ mode: 'text' as const, accepted: accepted(r) })),
    },
    hint: 'Repère dans chaque ligne le nom propre ou le monument, puis pense à ce qui l’accompagne.',
    steps: [
      ...three.map((r, i) => `Ligne ${i + 2} : repère ${r.name}, puis écris « ${r.answer} ».`),
      answerStep(three.map((r) => r.answer).join(' ; ')),
    ],
  };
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

const messageCourt = skill({
  id: 'e4-message-court',
  title: 'Comprendre un message court',
  memo: [
    'Cherche qui écrit, quoi, quel jour, à quelle heure et où : « Nos vemos en la plaza ».',
    'Si le message change d’avis, garde la dernière information : « antes » annonce l’ancien, « ahora » le nouveau.',
    'Les mots « antes de » et « después de » donnent la **chronologie**, pas l’ordre des lignes.',
  ],
  detail: 'Compréhension : relever les informations d’une invitation et distinguer l’information principale.',
  sources: [],
  sens: [
    {
      type: 'usage',
      text: 'Avec une invitation en espagnol, tu peux dire à un proche le lieu, l’horaire et le prix.',
      source: 'espagnol-college-2025',
      citation:
        'Transmettre les informations factuelles principales d’un prospectus, d’une invitation (lieu, horaire, prix), etc.',
    },
  ],
  generate: messageQuestion,
});

const dialogue = skill({
  id: 'e4-dialogue',
  title: 'Comprendre un dialogue',
  memo: [
    'Repère à qui est chaque **réplique**, puis son intention : « genial » accepte, « no puedo » refuse.',
    'Une question appelle une réponse : à « qué tal », on répond « muy bien ».',
    'Lis jusqu’au bout, car un interlocuteur peut changer d’avis.',
  ],
  detail: 'Compréhension et interaction : suivre une conversation courante et ses formules.',
  sources: [],
  sens: [
    {
      type: 'usage',
      text: 'Quand tu n’as pas compris, « ¿Puedes repetir? » te permet de demander de l’aide.',
      source: 'espagnol-college-2025',
      citation: 'Donner et demander de l’aide (répéter, clarifier, traduire) y compris par des formules toutes faites.',
    },
  ],
  generate: dialogueQuestion,
});

const reperesCulturels = skill({
  id: 'e4-reperes-culturels',
  title: 'Repères culturels : monuments, fêtes et artistes',
  memo: [
    'Classe chaque repère : un monument ou une fête va avec un lieu, un tableau avec son peintre.',
    '**Al-Ándalus** désigne l’Espagne musulmane ; un repère **préhispanique** vient d’Amérique, avant les Espagnols.',
    'L’Andalousie est la région située à l’extrême sud de l’Espagne.',
  ],
  detail: 'Repères culturels de 4e : l’Andalousie, les villes, les monuments, les fêtes et les artistes.',
  sources: ['cervantes-pcic-referentes-culturales', 'rae-dle-andalusi'],
  sens: [
    {
      type: 'savais-tu',
      text: 'En 1492, Christophe Colomb et son équipage ont atteint l’Amérique après deux mois de navigation.',
      source: 'espagnol-college-2025',
      citation:
        'Fue en 1492 cuando Cristóbal Colón y su tripulación llegaron a América después de dos meses de navegación.',
    },
  ],
  generate: cultureQuestion,
});

export const COMPRENDRE_4E_SKILLS: readonly Skill[] = [messageCourt, dialogue, reperesCulturels];

export const COMPRENDRE_4E_CHAPTER: Chapter = {
  id: 'e4-ecouter-comprendre',
  subject: 'espagnol',
  grade: '4e',
  domain: 'langue',
  title: 'Écouter et comprendre',
  skills: COMPRENDRE_4E_SKILLS,
};
