/**
 * Espagnol 4e, « Gérondif, futur proche, impératif » (lot es-4e-02) : données citées. Chaque fait porte l'identifiant de
 * sa source (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025, classe de
 * quatrième, consulté via la copie d'archive web.archive.org), le Diccionario panhispánico de dudas (appendice « Modelos de
 * conjugación verbal », cellules « gerundio » et « imperativo » de chaque modèle ; article « tilde », § 5.3) ou la ligne du
 * tableau « Presente » de l'article du verbe (« estar », « ir »). Les formes de `GERONDIO_IRREGULIER` et de `TU_IRREGULIER`
 * sont celles des cellules des modèles ; les formes régulières suivent la règle des modèles « amar », « temer », « partir »
 * (vérifiée par le test du lot).
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const MODELES = 'rae-dpd-modelos-conjugacion';
const TILDE = 'rae-dpd-tilde';

/** Verbes réguliers au gérondif : infinitif, sens, compléments de phrase (sans sujet). */
export const GERONDIO_REGULIER = [
  { v: 'hablar', fr: 'parler', rests: ['con su amigo', 'español'] },
  { v: 'cantar', fr: 'chanter', rests: ['una canción', 'en el coro'] },
  { v: 'estudiar', fr: 'étudier', rests: ['la lección', 'en casa'] },
  { v: 'escuchar', fr: 'écouter', rests: ['música', 'la canción'] },
  { v: 'bailar', fr: 'danser', rests: ['en la fiesta', 'en el patio'] },
  { v: 'trabajar', fr: 'travailler', rests: ['en clase', 'en el jardín'] },
  { v: 'jugar', fr: 'jouer', rests: ['al fútbol', 'en el patio'] },
  { v: 'comer', fr: 'manger', rests: ['una naranja', 'un bocadillo'] },
  { v: 'beber', fr: 'boire', rests: ['agua', 'un zumo'] },
  { v: 'aprender', fr: 'apprendre', rests: ['español', 'una canción'] },
  { v: 'escribir', fr: 'écrire', rests: ['un mensaje', 'una carta'] },
  { v: 'abrir', fr: 'ouvrir', rests: ['la ventana', 'el libro'] },
  { v: 'hacer', fr: 'faire', rests: ['los deberes', 'un dibujo'] },
  { v: 'poner', fr: 'mettre', rests: ['la mesa', 'la mochila'] },
  { v: 'salir', fr: 'sortir', rests: ['de casa', 'del colegio'] },
] as const;

/** Gérondifs à part, relevés dans les cellules « gerundio » des modèles (leer, decir, pedir, dormir, venir). */
export const GERONDIO_IRREGULIER = [
  {
    v: 'leer',
    g: 'leyendo',
    fr: 'lire',
    rests: ['un libro', 'un mensaje'],
    note: 'Entre deux voyelles, le « i » devient « y ».',
  },
  {
    v: 'decir',
    g: 'diciendo',
    fr: 'dire',
    rests: ['la verdad', '«buenos días»'],
    note: 'Le « e » du radical devient « i » : « dic- ».',
  },
  {
    v: 'pedir',
    g: 'pidiendo',
    fr: 'demander',
    rests: ['un helado', 'agua'],
    note: 'Le « e » du radical devient « i » : « pid- ».',
  },
  {
    v: 'dormir',
    g: 'durmiendo',
    fr: 'dormir',
    rests: ['en el sofá', 'en la cama'],
    note: 'Le « o » du radical devient « u » : « durm- ».',
  },
  {
    v: 'venir',
    g: 'viniendo',
    fr: 'venir',
    rests: ['a mi casa', 'al colegio'],
    note: 'Le « e » du radical devient « i » : « vin- ».',
  },
] as const;

/** Impératif de « tú » à part (cellules « imperativo » des modèles) : infinitif, forme, sens. */
export const TU_IRREGULIER = [
  { v: 'decir', tu: 'di', vos: 'decid', fr: 'dire', rests: ['la verdad', 'tu nombre'] },
  { v: 'hacer', tu: 'haz', vos: 'haced', fr: 'faire', rests: ['los deberes', 'el ejercicio'] },
  { v: 'poner', tu: 'pon', vos: 'poned', fr: 'mettre', rests: ['la mesa', 'el libro en la mesa'] },
  { v: 'salir', tu: 'sal', vos: 'salid', fr: 'sortir', rests: ['de clase', 'al patio'] },
  { v: 'tener', tu: 'ten', vos: 'tened', fr: 'avoir', rests: ['cuidado', 'paciencia'] },
  { v: 'venir', tu: 'ven', vos: 'venid', fr: 'venir', rests: ['aquí', 'a mi casa'] },
] as const;

/** Impératif régulier (consignes de classe) : « tú » = forme de « él » du présent, « vosotros » = infinitif en -d. */
export const IMPERATIF_REGULIER = [
  { v: 'hablar', tu: 'habla', vos: 'hablad', fr: 'parler', rests: ['más alto', 'con tu compañero'] },
  { v: 'escuchar', tu: 'escucha', vos: 'escuchad', fr: 'écouter', rests: ['la canción', 'atentamente'] },
  { v: 'abrir', tu: 'abre', vos: 'abrid', fr: 'ouvrir', rests: ['el libro', 'el cuaderno'] },
  { v: 'escribir', tu: 'escribe', vos: 'escribid', fr: 'écrire', rests: ['tu nombre', 'la frase'] },
  { v: 'leer', tu: 'lee', vos: 'leed', fr: 'lire', rests: ['el texto', 'la frase'] },
  { v: 'repetir', tu: 'repite', vos: 'repetid', fr: 'répéter', rests: ['la frase', 'el número'] },
  { v: 'cantar', tu: 'canta', vos: 'cantad', fr: 'chanter', rests: ['la canción', 'con la clase'] },
  { v: 'estudiar', tu: 'estudia', vos: 'estudiad', fr: 'étudier', rests: ['la lección', 'el vocabulario'] },
] as const;

/** Verbes de l'« ir a + infinitif » : sens et compléments. */
export const FUTUR_PROCHE = [
  { v: 'cantar', fr: 'chanter', rests: ['una canción', 'en el coro'] },
  { v: 'jugar', fr: 'jouer', rests: ['al fútbol', 'en el patio'] },
  { v: 'estudiar', fr: 'étudier', rests: ['la lección', 'en casa'] },
  { v: 'bailar', fr: 'danser', rests: ['en la fiesta', 'en el patio'] },
  { v: 'comer', fr: 'manger', rests: ['una naranja', 'un bocadillo'] },
  { v: 'beber', fr: 'boire', rests: ['agua', 'un zumo'] },
  { v: 'escribir', fr: 'écrire', rests: ['un mensaje', 'una carta'] },
  { v: 'abrir', fr: 'ouvrir', rests: ['la ventana', 'el regalo'] },
  { v: 'hacer', fr: 'faire', rests: ['los deberes', 'un dibujo'] },
  { v: 'leer', fr: 'lire', rests: ['un libro', 'un cómic'] },
  { v: 'salir', fr: 'sortir', rests: ['de casa', 'del colegio'] },
  { v: 'ver', fr: 'regarder', rests: ['una película', 'un partido'] },
] as const;

/** Verbe et pronom collés (enclise) : type, forme de base, pronom, résultat attendu, sens. */
export interface Enclise {
  readonly kind: 'imperatif' | 'infinitif' | 'gerondif';
  readonly base: string;
  readonly pron: string;
  readonly result: string;
  /** Verbe à l'infinitif. */
  readonly v: string;
  /** Sens de la forme avec le pronom. */
  readonly fr: string;
}

export const ENCLISE: readonly Enclise[] = [
  // Impératif d'une syllabe : pas de tilde (mot llano terminé par une voyelle).
  { kind: 'imperatif', base: 'di', pron: 'me', result: 'dime', v: 'decir', fr: 'dis-moi' },
  { kind: 'imperatif', base: 'di', pron: 'le', result: 'dile', v: 'decir', fr: 'dis-lui' },
  { kind: 'imperatif', base: 'da', pron: 'me', result: 'dame', v: 'dar', fr: 'donne-moi' },
  { kind: 'imperatif', base: 'haz', pron: 'lo', result: 'hazlo', v: 'hacer', fr: 'fais-le' },
  { kind: 'imperatif', base: 'pon', pron: 'lo', result: 'ponlo', v: 'poner', fr: 'mets-le' },
  { kind: 'imperatif', base: 'da', pron: 'le', result: 'dale', v: 'dar', fr: 'donne-lui' },
  { kind: 'imperatif', base: 'di', pron: 'lo', result: 'dilo', v: 'decir', fr: 'dis-le' },
  { kind: 'imperatif', base: 'pon', pron: 'la', result: 'ponla', v: 'poner', fr: 'mets-la' },
  // Impératif de deux syllabes : le mot devient esdrújula, donc tilde.
  { kind: 'imperatif', base: 'abre', pron: 'lo', result: 'ábrelo', v: 'abrir', fr: 'ouvre-le' },
  { kind: 'imperatif', base: 'abre', pron: 'la', result: 'ábrela', v: 'abrir', fr: 'ouvre-la' },
  { kind: 'imperatif', base: 'lee', pron: 'lo', result: 'léelo', v: 'leer', fr: 'lis-le' },
  { kind: 'imperatif', base: 'escucha', pron: 'la', result: 'escúchala', v: 'escuchar', fr: 'écoute-la' },
  { kind: 'imperatif', base: 'escucha', pron: 'me', result: 'escúchame', v: 'escuchar', fr: 'écoute-moi' },
  { kind: 'imperatif', base: 'repite', pron: 'lo', result: 'repítelo', v: 'repetir', fr: 'répète-le' },
  { kind: 'imperatif', base: 'escribe', pron: 'lo', result: 'escríbelo', v: 'escribir', fr: 'écris-le' },
  { kind: 'imperatif', base: 'estudia', pron: 'la', result: 'estúdiala', v: 'estudiar', fr: 'étudie-la' },
  // Infinitif : mot agudo + pronom = mot llano terminé par une voyelle, pas de tilde.
  { kind: 'infinitif', base: 'comer', pron: 'lo', result: 'comerlo', v: 'comer', fr: 'le manger' },
  { kind: 'infinitif', base: 'abrir', pron: 'la', result: 'abrirla', v: 'abrir', fr: 'l’ouvrir' },
  { kind: 'infinitif', base: 'leer', pron: 'lo', result: 'leerlo', v: 'leer', fr: 'le lire' },
  { kind: 'infinitif', base: 'escuchar', pron: 'te', result: 'escucharte', v: 'escuchar', fr: 't’écouter' },
  { kind: 'infinitif', base: 'escribir', pron: 'le', result: 'escribirle', v: 'escribir', fr: 'lui écrire' },
  { kind: 'infinitif', base: 'hacer', pron: 'lo', result: 'hacerlo', v: 'hacer', fr: 'le faire' },
  { kind: 'infinitif', base: 'beber', pron: 'la', result: 'beberla', v: 'beber', fr: 'la boire' },
  // Gérondif : mot llano + pronom = esdrújula, donc tilde.
  { kind: 'gerondif', base: 'comiendo', pron: 'lo', result: 'comiéndolo', v: 'comer', fr: 'en le mangeant' },
  { kind: 'gerondif', base: 'abriendo', pron: 'la', result: 'abriéndola', v: 'abrir', fr: 'en l’ouvrant' },
  { kind: 'gerondif', base: 'leyendo', pron: 'lo', result: 'leyéndolo', v: 'leer', fr: 'en le lisant' },
  { kind: 'gerondif', base: 'escuchando', pron: 'te', result: 'escuchándote', v: 'escuchar', fr: 'en t’écoutant' },
  { kind: 'gerondif', base: 'haciendo', pron: 'lo', result: 'haciéndolo', v: 'hacer', fr: 'en le faisant' },
  { kind: 'gerondif', base: 'escribiendo', pron: 'le', result: 'escribiéndole', v: 'escribir', fr: 'en lui écrivant' },
];

const gerondFacts: Fait[] = GERONDIO_IRREGULIER.map((g) =>
  fait(`gerundio-${g.v}`, MODELES, `gérondif de « ${g.v} » : « ${g.g} »`, g.g),
);
const tuFacts: Fait[] = TU_IRREGULIER.flatMap((t) => [
  fait(`imp-${t.v}-tu`, MODELES, `impératif de « ${t.v} » à « tú » : « ${t.tu} »`, t.tu),
  fait(`imp-${t.v}-vos`, MODELES, `impératif de « ${t.v} » à « vosotros » : « ${t.vos} »`, t.vos),
]);

export const FAITS_GERONDIF_FUTUR_IMPERATIF: readonly Fait[] = [
  // Programme
  fait(
    'programme-gerondif',
    PROGRAMME,
    'le gérondif et « estar + gérondif » au programme de 4e',
    'Le gérondif : expression de la manière, estar + gérondif, (A2+) seguir + gérondif, ir + gérondif.',
  ),
  fait(
    'programme-futur-proche',
    PROGRAMME,
    'le futur proche au programme de 4e',
    'Le futur proche : Vamos a cantar una canción.',
  ),
  fait(
    'programme-a-futur',
    PROGRAMME,
    'la préposition « a » dans l’expression du futur proche',
    'dans l’expression du futur proche (Vamos a cantar)',
  ),
  fait(
    'programme-imperatif',
    PROGRAMME,
    'l’impératif à la 2e personne du singulier et du pluriel au programme de 4e',
    'L’impératif : reconnaitre quelques formes courantes (¡Venga! / ¡Vamos!), en particulier à la 2e personne du singulier et du pluriel (à l’aide notamment des consignes de classe) : Dime cómo te llamas. / Repite la frase. / Abrid los libros. / Escuchad atentamente.',
  ),
  fait(
    'programme-enclise-pronoms',
    PROGRAMME,
    'pronoms compléments en position d’enclise au programme de 4e',
    'Pronoms personnels compléments en position d’enclise (dame, dime, dile, bórralo)',
  ),
  fait(
    'programme-enclise',
    PROGRAMME,
    'l’enclise avec l’infinitif, le gérondif et l’impératif au programme de 4e (A2+)',
    '(A2+) L’enclise : infinitif / gérondif / impératif.',
  ),
  // Gérondif : formes
  fait('gerundio-ar', MODELES, 'verbes en -ar : gérondif en -ando', 'amando'),
  fait('gerundio-er', MODELES, 'verbes en -er : gérondif en -iendo', 'temiendo'),
  fait('gerundio-ir', MODELES, 'verbes en -ir : gérondif en -iendo', 'partiendo'),
  fait('gerundio-jugar', MODELES, 'jugar : « jugando »', 'jugando'),
  ...gerondFacts,
  // Impératif : formes
  fait(
    'imp-deux-formes',
    MODELES,
    'le DPD donne l’impératif propre à « tú » et à « vosotros »',
    'En el imperativo, solo se registran las formas propias, esto es, las correspondientes a la segunda persona del singular y del plural.',
  ),
  fait('imp-amar', MODELES, 'verbes en -ar : « tú » = « ama », « vosotros » = « amad »', 'ama (amá), amad'),
  fait('imp-temer', MODELES, 'verbes en -er : « tú » = « teme », « vosotros » = « temed »', 'teme (temé), temed'),
  fait('imp-partir', MODELES, 'verbes en -ir : « tú » = « parte », « vosotros » = « partid »', 'parte (partí), partid'),
  fait('imp-leer', MODELES, 'leer : « lee », « leed »', 'lee (leé), leed'),
  fait('imp-pedir', MODELES, 'verbes comme « pedir » : « pide », « pedid »', 'pide (pedí), pedid'),
  ...tuFacts,
  // Enclise : accent écrit
  fait(
    'tilde-enclitiques',
    TILDE,
    'un verbe suivi d’un pronom enclitique s’accentue selon les règles générales',
    'Estas palabras se acentúan gráficamente siguiendo las reglas de acentuación (→ 1 y 2)',
  ),
  fait(
    'tilde-esdrujulas',
    TILDE,
    'cuéntame, déselo : tilde car esdrújulas',
    'déselo, cuéntame, entiéndannos llevan tilde por ser esdrújulas',
  ),
  fait(
    'tilde-llanas',
    TILDE,
    'formes avec enclitique sans tilde quand le mot est llano terminé en voyelle',
    'formas como estate, suponlo, deles se escriben ahora sin tilde por ser palabras llanas terminadas en vocal o en -s',
  ),
  fait(
    'tilde-gerundio',
    TILDE,
    'gérondif + pronom : « pensándolo » porte une tilde',
    'mirarla; pensándolo; déjeme; llévaselo; levántese',
  ),
];
