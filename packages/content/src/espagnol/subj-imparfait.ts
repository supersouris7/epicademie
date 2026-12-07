import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { SUBJ_IMPARFAIT } from './conjugaisons-subj.generated.ts';
import { SUBJECTS, distractors } from './passe-simple.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, noAccent, options } from './present-reguliers.ts';
import { FR, SUBJ_IRREGULIERS, SUBJ_REGULIERS, type SubjVerb } from './subj-imparfait-faits.ts';

/**
 * Espagnol 3e — « Le subjonctif imparfait » (lot es-3e-05, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai
 * 2025, classe de 3e (B1 : quelques verbes réguliers et irréguliers courants). Données citées :
 * subj-imparfait-faits.ts. Les deux séries (-ra, -se) sont toujours acceptées en saisie.
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 3e';
type Wrong = readonly [string, string];

const ALL: readonly SubjVerb[] = [...SUBJ_REGULIERS, ...SUBJ_IRREGULIERS];
const ra = (v: SubjVerb, p: Person): string => SUBJ_IMPARFAIT[v][p][0];
const se = (v: SubjVerb, p: Person): string => SUBJ_IMPARFAIT[v][p][1];
const both = (v: SubjVerb, p: Person) => dotted(ra(v, p), se(v, p));
const pres = (v: SubjVerb, p: Person): string => CONJUGAISONS[v].present[p];
const past = (v: SubjVerb, p: Person): string => CONJUGAISONS[v].passeSimple[p];
const fut = (v: SubjVerb, p: Person): string => CONJUGAISONS[v].futur[p];

const COND_END: Readonly<Record<Person, string>> = {
  yo: 'ía',
  tu: 'ías',
  el: 'ía',
  nosotros: 'íamos',
  vosotros: 'íais',
  ellos: 'ían',
};
const cond = (v: SubjVerb, p: Person) => `${v === 'tener' ? 'tendr' : v === 'hacer' ? 'har' : v}${COND_END[p]}`;
const END: Readonly<Record<Person, string>> = {
  yo: 'ra',
  tu: 'ras',
  el: 'ra',
  nosotros: 'ramos',
  vosotros: 'rais',
  ellos: 'ran',
};

const presentWrong = (f: string): Wrong => [f, `« ${f} » est au présent, pas au subjonctif imparfait.`];
const pastWrong = (f: string): Wrong => [f, `« ${f} » est au passé simple : pars de « ellos » et remplace « -ron ».`];
const futureWrong = (f: string): Wrong => [f, `« ${f} » est au futur, pas au subjonctif imparfait.`];
const infinitiveWrong = (v: string): Wrong => [v, 'C’est l’infinitif : le verbe n’est pas encore conjugué.'];
const condWrong = (f: string): Wrong => [f, `« ${f} » est au conditionnel, pas au subjonctif imparfait.`];

/** Trois bulles de méthode : passé simple « ellos », radical, terminaison. */
const method = (v: SubjVerb, p: Person): string[] => [
  `Pars du passé simple avec « ellos » : « ${past(v, 'ellos')} ».`,
  `Enlève « -ron » et garde « ${past(v, 'ellos').slice(0, -3)}- ».`,
  p === 'nosotros'
    ? 'Ajoute « -ramos » et mets un accent sur la voyelle juste avant.'
    : `Ajoute « -${END[p]} » pour « ${PRONOUN[p]} » (la série en « -se » est juste aussi).`,
];
const written = (v: SubjVerb, p: Person) => [...method(v, p), `Écris : **${ra(v, p)}**`];

const unaccentedTraps = (v: SubjVerb, p: Person): Wrong[] =>
  [ra(v, p), se(v, p)]
    .filter((f) => noAccent(f) !== f)
    .map((f) => [noAccent(f), `Il manque l’accent écrit : on écrit « ${f} ».`]);

const typedTraps = (v: SubjVerb, p: Person) =>
  distractors(
    ra(v, p),
    [
      ...unaccentedTraps(v, p),
      condWrong(cond(v, p)),
      presentWrong(pres(v, p)),
      pastWrong(past(v, p)),
      futureWrong(fut(v, p)),
    ],
    99,
  )
    .filter(([text]) => text !== se(v, p))
    .map(([text, why]) => ({ text, why }));

// ——— 1. Formation ———

interface Sentence {
  readonly verb: SubjVerb;
  readonly person: Person;
  readonly subject: string;
  readonly rest: string;
  readonly main: string;
}
const s = (verb: SubjVerb, person: Person, subject: string, rest: string, main: string): Sentence => ({
  verb,
  person,
  subject,
  rest,
  main,
});

export const HYPOTHESES: readonly Sentence[] = [
  s('tener', 'yo', 'yo', 'tiempo', 'iría al cine'),
  s('estar', 'yo', 'yo', 'de vacaciones', 'visitaría Granada'),
  s('hablar', 'nosotros', 'nosotros', 'mejor español', 'haríamos amigos en Madrid'),
  s('vivir', 'tu', 'tú', 'cerca del mar', 'nadarías todos los días'),
  s('estudiar', 'el', 'mi hermano', 'más', 'sacaría buenas notas'),
  s('hacer', 'ellos', 'mis padres', 'una pausa', 'irían a la playa'),
  s('ser', 'yo', 'yo', 'periodista', 'contaría la verdad'),
  s('ir', 'vosotros', 'vosotros', 'a México', 'veríais pirámides'),
  s('tener', 'ellos', 'mis amigos', 'una bici', 'vendrían al parque'),
  s('comer', 'tu', 'tú', 'menos dulces', 'dormirías mejor'),
  s('aprender', 'nosotros', 'nosotros', 'a cocinar', 'haríamos una paella'),
  s('cantar', 'el', 'mi abuela', 'en el coro', 'estaría muy feliz'),
  s('hacer', 'yo', 'yo', 'deporte', 'estaría en forma'),
  s('estar', 'el', 'mi tía', 'aquí', 'nos ayudaría'),
  s('escribir', 'yo', 'yo', 'un blog', 'hablaría de viajes'),
  s('abrir', 'ellos', 'tus primos', 'una tienda', 'venderían ropa'),
  s('beber', 'tu', 'tú', 'más agua', 'estarías mejor'),
  s('ser', 'el', 'mi hermano', 'médico', 'cuidaría a la gente'),
  s('ir', 'ellos', 'mis primos', 'a Perú', 'verían Machu Picchu'),
  s('ser', 'ellos', 'tus primos', 'famosos', 'tendrían muchos admiradores'),
  s('ir', 'el', 'mi madre', 'en bici', 'no gastaría gasolina'),
  s('hacer', 'el', 'usted', 'una tarta', 'todos estarían contentos'),
  s('tener', 'el', 'mi hermana', 'un perro', 'saldría cada día'),
];

const isRegular = (v: SubjVerb) => (SUBJ_REGULIERS as readonly SubjVerb[]).includes(v);

/** Trois phrases de verbes différents. */
function three(rng: Rng, list: readonly Sentence[]): Sentence[] {
  const out: Sentence[] = [];
  for (const x of rng.shuffle(list)) {
    if (
      out.length < 3 &&
      !out.some((y) => ra(y.verb, y.person) === ra(x.verb, x.person) || y.verb === x.verb || y.subject === x.subject)
    )
      out.push(x);
  }
  return out;
}

/** Texte à trous : `lead[i]` précède le trou i, `tail[i]` le suit. */
const gaps = (lead: readonly string[], tail: readonly string[]) =>
  lead.reduce<string[]>(
    (parts, start, i) => [...parts.slice(0, -1), `${parts.at(-1) ?? ''}${start}`, tail[i] ?? ''],
    [''],
  );

const doc = (title: string, lines: readonly string[]) => ({
  kind: 'document' as const,
  title,
  lines: [...lines],
  credit: 'Texte écrit pour l’exercice.',
});

const DREAMS = [
  'Hoy sueño con otra vida.',
  'Imagino un año muy diferente.',
  'Cierro los ojos y pienso en mis sueños.',
] as const;

function formation(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) {
    const v = rng.pick(level === 1 ? SUBJ_REGULIERS : ALL);
    const p = rng.pick(level === 1 ? (['yo', 'tu', 'el'] as const) : PERSONS);
    const right = ra(v, p);
    const others = rng
      .shuffle(PERSONS.filter((q) => q !== p && ra(v, q) !== right))
      .map((q): Wrong => [ra(v, q), `« ${ra(v, q)} » va avec « ${PRONOUN[q]} », pas avec « ${PRONOUN[p]} ».`]);
    const pool =
      level === 1
        ? [presentWrong(pres(v, p)), infinitiveWrong(v), pastWrong(past(v, p))]
        : [futureWrong(fut(v, p)), ...others.slice(0, 1), pastWrong(past(v, p)), presentWrong(pres(v, p))];
    const { answer, traps } = options(rng, right, distractors(right, pool, level === 1 ? 2 : 3));
    return {
      prompt: `Choisis le subjonctif imparfait de « ${v} » (${FR[v]}) avec « ${PRONOUN[p]} ».`,
      answer,
      traps,
      hint: 'Pense à la forme « ellos » du passé simple : le début est le même.',
      steps: [...method(v, p), `Choisis : **${right}**`],
    };
  }
  if (level === 3) {
    const v = rng.pick(SUBJ_REGULIERS);
    const p = rng.pick(PERSONS);
    return {
      prompt: `Écris « ${v} » (${FR[v]}) au subjonctif imparfait avec « ${PRONOUN[p]} », accents compris.`,
      answer: { kind: 'text', accepted: both(v, p) },
      traps: typedTraps(v, p),
      hint: 'Cherche d’abord la forme « ellos » du passé simple, puis change sa fin.',
      steps: written(v, p),
    };
  }
  if (level === 4) {
    const v = rng.pick(SUBJ_IRREGULIERS);
    const sub = rng.pick(SUBJECTS);
    const p = sub.person;
    return {
      prompt: `Écris le subjonctif imparfait de « ${v} » qui va avec « ${sub.text} », accents compris.`,
      answer: { kind: 'text', accepted: both(v, p) },
      traps: typedTraps(v, p),
      hint: 'Ce verbe est irrégulier : son passé simple donne le bon début.',
      steps: [
        `Remplace le sujet par un pronom : ${sub.why}`,
        `Pars du passé simple « ${past(v, 'ellos')} » et enlève « -ron ».`,
        ...written(v, p).slice(2),
      ],
    };
  }
  const items = three(rng, HYPOTHESES);
  return {
    prompt: 'Lis le texte, puis complète les trois phrases au subjonctif imparfait, accents compris.',
    figure: doc('Mis sueños', [
      rng.pick(DREAMS),
      ...items.map((x) => `Si ${x.subject} … (${x.verb}) ${x.rest}, ${x.main}.`),
    ]),
    answer: {
      kind: 'cloze',
      parts: gaps(
        items.map((x, i) => `${i === 0 ? '' : ' '}Si ${x.subject} `),
        items.map((x) => ` (${x.verb}) ${x.rest}, ${x.main}.`),
      ),
      blanks: items.map((x) => ({ mode: 'text' as const, accepted: both(x.verb, x.person) })),
    },
    hint: 'Pour chaque verbe, pense à sa forme « ellos » au passé simple.',
    steps: [
      'Repère le sujet et le verbe entre parenthèses de chaque phrase.',
      'Cherche pour chaque verbe la forme « ellos » du passé simple.',
      'Remplace « -ron » par la fin en « -ra » qui va avec le sujet.',
      `Écris : **${items.map((x) => ra(x.verb, x.person)).join(' ; ')}**`,
    ],
  };
}

// ——— 2. L'hypothèse ———

interface Idea {
  readonly dream: string;
  readonly possible: string;
  readonly duty: string;
}
const idea = (dream: string, possible: string, duty: string): Idea => ({ dream, possible, duty });
export const IDEAS: readonly Idea[] = [
  idea('Si tuviera un perro, jugaría con él.', 'Si tengo tiempo, jugaré con el perro.', 'Tengo que sacar al perro.'),
  idea('Si viviera en Sevilla, iría al río.', 'Si voy a Sevilla, veré el río.', 'Tengo que visitar Sevilla.'),
  idea('Si fuera alcalde, abriría un parque.', 'Si hay sol, iremos al parque.', 'Hay que cuidar el parque.'),
  idea('Si hablara chino, viajaría a China.', 'Si estudio chino, hablaré mejor.', 'Tengo que estudiar chino.'),
  idea('Si estuviera de vacaciones, dormiría mucho.', 'Si estoy de vacaciones, dormiré mucho.', 'Hay que dormir bien.'),
  idea('Si hiciera calor, nadaríamos.', 'Si hace calor, nadaremos.', 'Tenemos que aprender a nadar.'),
  idea('Si tuviéramos dinero, compraríamos un barco.', 'Si tenemos dinero, compraremos pan.', 'Hay que comprar pan.'),
  idea('Si cantara bien, entraría en un coro.', 'Si canto hoy, vendrás a verme.', 'Tengo que cantar esta tarde.'),
];

function hypothese(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const x = rng.pick(IDEAS);
    const { answer, traps } = options(rng, x.dream, [
      [x.possible, 'Ici, « si » est suivi du présent : la condition est possible.'],
      [x.duty, 'Cette phrase dit une obligation : elle ne contient pas « si ».'],
    ]);
    return {
      prompt: 'Choisis la phrase qui imagine une situation peu probable (une hypothèse).',
      answer,
      traps,
      hint: 'Cherche « si », puis regarde la fin des deux verbes.',
      steps: [
        'Cherche les phrases qui commencent par « Si ».',
        'Garde celle où le verbe après « si » finit en « -ra » (ou « -ramos »).',
        'Vérifie que la suite finit en « -ía » (ou « -íamos »).',
        `Choisis : **${x.dream}**`,
      ],
    };
  }
  if (level === 2) {
    const x = rng.pick(HYPOTHESES);
    const right = ra(x.verb, x.person);
    const { answer, traps } = options(
      rng,
      right,
      distractors(
        right,
        [condWrong(cond(x.verb, x.person)), presentWrong(pres(x.verb, x.person)), futureWrong(fut(x.verb, x.person))],
        3,
      ),
    );
    return {
      prompt: `Choisis la forme de « ${x.verb} » : « Si ${x.subject} … ${x.rest}, ${x.main}. »`,
      answer,
      traps,
      hint: 'Le verbe après la virgule est au conditionnel : quel temps lui répond après « si » ?',
      steps: [
        'Regarde la fin de la phrase : son verbe finit en « -ía… » (conditionnel).',
        'Mets alors le subjonctif imparfait juste après « si ».',
        `Prends la forme de « ${x.verb} » qui va avec « ${x.subject} ».`,
        `Choisis : **${right}**`,
      ],
    };
  }
  if (level === 3 || level === 4) {
    const x = rng.pick(
      HYPOTHESES.filter((h) =>
        level === 3 ? isRegular(h.verb) : !isRegular(h.verb) && h.person !== 'yo' && h.person !== 'vosotros',
      ),
    );
    return {
      prompt: `Complète l’hypothèse, accents compris : « Si ${x.subject} … (${x.verb}) ${x.rest}, ${x.main}. »`,
      answer: {
        kind: 'cloze',
        parts: [`Si ${x.subject} `, ` ${x.rest}, ${x.main}.`],
        blanks: [{ mode: 'text', accepted: both(x.verb, x.person) }],
      },
      traps: typedTraps(x.verb, x.person),
      hint:
        level === 3
          ? 'Après ce « si », il faut le même temps que dans « Si me tocara la lotería ».'
          : 'Ce verbe est irrégulier : pense à son passé simple.',
      steps: [
        'Repère « si » et le conditionnel après la virgule : c’est une hypothèse.',
        `Pars du passé simple « ${past(x.verb, 'ellos')} » et enlève « -ron ».`,
        ...method(x.verb, x.person).slice(2),
        `Écris : **${ra(x.verb, x.person)}**`,
      ],
    };
  }
  return realOrDream(rng);
}

interface Plan {
  readonly verb: SubjVerb;
  readonly person: Person;
  readonly subject: string;
  readonly rest: string;
  readonly future: string;
  readonly conditional: string;
}
const plan = (verb: SubjVerb, person: Person, subject: string, rest: string, then: string): Plan => {
  const [future = '', conditional = ''] = then.split(' | ');
  return { verb, person, subject, rest, future, conditional };
};
export const PLANS: readonly Plan[] = [
  plan('tener', 'yo', 'yo', 'tiempo', 'iré al cine | iría al cine'),
  plan('estudiar', 'tu', 'tú', 'mucho', 'aprobarás | aprobarías'),
  plan('hacer', 'el', 'mi padre', 'una tarta', 'comeremos todos | comeríamos todos'),
  plan('estar', 'nosotros', 'nosotros', 'libres', 'saldremos | saldríamos'),
  plan('ir', 'ellos', 'mis amigos', 'al parque', 'jugaremos juntos | jugaríamos juntos'),
  plan('vivir', 'yo', 'yo', 'cerca del instituto', 'iré a pie | iría a pie'),
  plan('comer', 'el', 'mi hermana', 'pronto', 'verá la película | vería la película'),
  plan('aprender', 'tu', 'tú', 'la canción', 'cantarás con nosotros | cantarías con nosotros'),
];

function realOrDream(rng: Rng): QuestionDraft {
  const items: Plan[] = [];
  for (const x of rng.shuffle(PLANS)) {
    if (items.length < 3 && !items.some((y) => y.subject === x.subject)) items.push(x);
  }
  const dreams = rng.shuffle([true, false, rng.int(0, 1) === 0]);
  const right = items.map((x, i) => (dreams[i] ? ra(x.verb, x.person) : pres(x.verb, x.person)));
  return {
    prompt: 'Lis, puis complète : plan possible au présent, rêve au subjonctif imparfait. Écris les accents.',
    figure: doc(
      'Planes y sueños',
      items.map((x, i) => `Si ${x.subject} … (${x.verb}) ${x.rest}, ${dreams[i] ? x.conditional : x.future}.`),
    ),
    answer: {
      kind: 'cloze',
      parts: gaps(
        items.map((x, i) => `${i === 0 ? '' : ' '}Si ${x.subject} `),
        items.map((x, i) => ` (${x.verb}) ${x.rest}, ${dreams[i] ? x.conditional : x.future}.`),
      ),
      blanks: items.map((x, i) => ({
        mode: 'text' as const,
        accepted: dreams[i] ? both(x.verb, x.person) : dotted(pres(x.verb, x.person)),
      })),
    },
    hint: 'Regarde le verbe après la virgule : est-il au futur ou au conditionnel ?',
    steps: [
      'Lis d’abord le verbe placé après la virgule.',
      'S’il est au futur, mets le présent après « si ».',
      'S’il est au conditionnel (-ía), mets le subjonctif imparfait après « si ».',
      `Écris : **${right.join(' ; ')}**`,
    ],
  };
}

// ——— 3. Reconnaître ———

const FUERA = ['ser', 'ir'] as const;
const infinitives = (v: SubjVerb) =>
  v === 'ser' || v === 'ir'
    ? dotted(
        ...FUERA,
        'ser o ir',
        'ir o ser',
        'ser ou ir',
        'ir ou ser',
        'ser (ou ir)',
        'ser / ir',
        'ir / ser',
        'ser, ir',
        'ir, ser',
      )
    : dotted(v);
const infinitiveLabel = (v: SubjVerb) => (v === 'ser' || v === 'ir' ? 'ser (ou ir)' : v);

/** Infinitifs fautifs fréquents : mauvaise famille de verbe, ou radical du passé gardé. */
function fakeInfinitives(v: SubjVerb): Wrong[] {
  const group = v.slice(-2);
  const swapped = `${v.slice(0, -2)}${group === 'er' ? 'ir' : 'er'}`;
  const stems: Partial<Record<SubjVerb, string>> = { tener: 'tuver', estar: 'estuver', hacer: 'hicer' };
  const stem = stems[v];
  if (v === 'ser' || v === 'ir') {
    return [['fuer', '« fu- » n’est pas un infinitif : cherche le verbe du passé simple « fueron ».']];
  }
  return [
    [swapped, `« ${swapped} » n’est pas le bon infinitif : vérifie la fin en « -ar », « -er » ou « -ir ».`],
    ...(stem ? [[stem, 'Tu as gardé le radical du passé : reviens à l’infinitif du dictionnaire.'] as const] : []),
  ];
}

const SHAPES = ['ra', 'se'] as const;

function reconnaitre(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) {
    const v = rng.pick(level === 1 ? SUBJ_REGULIERS : ALL);
    const p = rng.pick(level === 1 ? (['yo', 'el'] as const) : PERSONS);
    const shape = level === 1 ? 'ra' : rng.pick(SHAPES);
    const right = shape === 'ra' ? ra(v, p) : se(v, p);
    const pool =
      level === 1
        ? [presentWrong(pres(v, p)), infinitiveWrong(v)]
        : [futureWrong(fut(v, p)), pastWrong(past(v, p)), presentWrong(pres(v, p)), infinitiveWrong(v)];
    const { answer, traps } = options(rng, right, distractors(right, pool, level === 1 ? 2 : 3));
    return {
      prompt: `Choisis la forme au subjonctif imparfait du verbe « ${v} » (${FR[v]}).`,
      answer,
      traps,
      hint: 'Ce temps a deux séries de terminaisons : l’une avec « r », l’autre avec « s ».',
      steps: [
        'Cherche une fin en « -ra » ou « -se » (« -ras », « -semos »…).',
        'Écarte le futur : il porte un accent sur la fin (« -ré », « -rá »).',
        'Vérifie que le début ressemble au passé simple de « ellos ».',
        `Choisis : **${right}**`,
      ],
    };
  }
  if (level === 3 || level === 4) {
    const v = rng.pick(level === 3 ? SUBJ_REGULIERS : SUBJ_IRREGULIERS);
    const p = rng.pick(PERSONS);
    const shape = rng.pick(SHAPES);
    const form = shape === 'ra' ? ra(v, p) : se(v, p);
    return {
      prompt: `Écris l’infinitif du verbe conjugué « ${form} ».`,
      answer: { kind: 'text', accepted: infinitives(v) },
      traps: distractors(
        v,
        [[form, 'C’est la forme conjuguée : cherche le verbe du dictionnaire.'], ...fakeInfinitives(v)],
        9,
      )
        .filter(([text]) => !infinitives(v).includes(text))
        .map(([text, why]) => ({ text, why })),
      hint:
        level === 3
          ? 'Enlève la terminaison, puis demande-toi : « -ar », « -er » ou « -ir » ?'
          : 'Pense aux passés simples irréguliers : « ellos » finit par « -ron ».',
      steps: [
        `Enlève la terminaison de « ${form} » pour garder le début.`,
        `Compare avec le passé simple « ${past(v, 'ellos')} » (« ellos »).`,
        'Retrouve le verbe du dictionnaire qui donne ce passé simple.',
        `Écris : **${infinitiveLabel(v)}**`,
      ],
    };
  }
  const items = three(rng, HYPOTHESES);
  // Les phrases pièges commencent aussi par « Si » : seule la forme du verbe permet de trier.
  const decoys = rng
    .shuffle(PLANS.filter((x) => !items.some((y) => y.verb === x.verb)))
    .slice(0, 2)
    .map((x) => `Si ${x.subject} ${pres(x.verb, x.person)} ${x.rest}, ${x.future}.`);
  const dreams = items.map((x) => `Si ${x.subject} ${ra(x.verb, x.person)} ${x.rest}, ${x.main}.`);
  const lines = rng.shuffle([...dreams, ...decoys]);
  const forms = [...items]
    .map((x, i) => ({ form: ra(x.verb, x.person), line: lines.indexOf(dreams[i] ?? '') }))
    .sort((a, b) => a.line - b.line)
    .map((x) => x.form);
  return {
    prompt: 'Lis le texte. Recopie ses trois verbes au subjonctif imparfait, dans l’ordre du texte.',
    figure: doc('Un mensaje', lines),
    answer: {
      kind: 'cloze',
      parts: ['1er verbe : ', ' ; 2e verbe : ', ' ; 3e verbe : ', '.'],
      blanks: forms.map((f) => ({ mode: 'text' as const, accepted: [f] })),
    },
    hint: 'Toutes les phrases ont « si » : regarde bien la fin du premier verbe.',
    steps: [
      'Dans chaque phrase, regarde le verbe placé avant la virgule.',
      'Garde les trois qui finissent en « -ra », « -ras », « -ramos » ou « -ran ».',
      'Recopie-le avec ses accents, de haut en bas.',
      `Écris : **${forms.join(' ; ')}**`,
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
  lesson: { memo, source: `${PROGRAMME} — ${detail}`, sources: ['espagnol-college-2025', ...sources] },
  sens,
  generate,
});

const DLE_SOURCES = ALL.map((v) => `rae-dle-subj-${v}`);

export const SUBJ_IMPARFAIT_SKILLS: readonly Skill[] = [
  skill({
    id: 'e3-subj-imparfait-formation',
    title: 'Former le subjonctif imparfait',
    memo: [
      'Pars du **passé simple** avec « ellos » et remplace « -ron » : « comieron » donne « comiera, comieras, comiera… ».',
      'La série en « -se » (« comiese ») est juste aussi, et « nosotros » porte un accent : « comiéramos ».',
      'Les verbes irréguliers au passé simple le restent ici : « tuvieron » donne « tuviera ».',
    ],
    detail: 'Le subjonctif imparfait de verbes réguliers et irréguliers courants (B1).',
    sources: DLE_SOURCES,
    sens: [
      {
        type: 'savais-tu',
        text: 'Ce temps a deux formes qui sont dans le dictionnaire : « hablara » et « hablase ».',
        source: 'rae-dle-subj-hablar',
        citation: 'yo | hablara o hablase',
      },
    ],
    generate: formation,
  }),
  skill({
    id: 'e3-subj-imparfait-hypothese',
    title: 'Le subjonctif imparfait dans l’hypothèse',
    memo: [
      'Pour une **hypothèse** peu probable : « si » + subjonctif imparfait, puis **conditionnel** : « Si tuviera tiempo, iría ».',
      'Pour une condition possible, garde le présent après « si » : « Si tengo tiempo, iré ».',
      'Ne mets pas le conditionnel juste après ce « si ».',
    ],
    detail: 'Le subjonctif imparfait (B1) dans la subordonnée de condition.',
    sources: ['rae-dpd-si', ...DLE_SOURCES],
    sens: [
      {
        type: 'usage',
        text: 'Avec ce temps, tu peux dire ce que tu ferais si tu gagnais à la loterie.',
        source: 'rae-dpd-si',
        citation: 'Si me tocara/tocase la lotería, me compraría un coche',
      },
    ],
    generate: hypothese,
  }),
  skill({
    id: 'e3-subj-imparfait-reconnaitre',
    title: 'Reconnaître le subjonctif imparfait',
    memo: [
      'Repère les terminaisons « -ra » ou « -se » : « cantara », « cantase ».',
      'Ne confonds pas avec le **futur**, accentué à la fin : « cantará » n’est pas « cantara ».',
      '« fuera » peut venir de « ser » ou de « ir » : le sens de la phrase décide.',
    ],
    detail: 'Reconnaître le subjonctif imparfait de verbes courants (B1).',
    sources: ['rae-dpd-si', ...DLE_SOURCES],
    sens: [
      {
        type: 'usage',
        text: 'Ce temps t’aide à comprendre qu’une personne imagine une chose qui n’est pas réalisée.',
        source: 'rae-dpd-si',
        citation:
          'la condición expresada se considera no realizada en el pasado, e irrealizable o improbable en el presente o en el futuro',
      },
    ],
    generate: reconnaitre,
  }),
];

export const SUBJ_IMPARFAIT_CHAPTER: Chapter = {
  id: 'e3-subjonctif-imparfait',
  subject: 'espagnol',
  grade: '3e',
  domain: 'langue',
  title: 'Le subjonctif imparfait',
  skills: SUBJ_IMPARFAIT_SKILLS,
};
