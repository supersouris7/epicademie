import type { Source } from '../sources-outils.ts';

/** Date de consultation des textes du lot es-5e-01 (copies d’archive web.archive.org des pages officielles). */
const CONSULTED_ES = '2026-11-26';
/** Date de consultation des textes du lot es-5e-05 (copies d’archive web.archive.org). */
const CONSULTED_ES_05 = '2026-12-06';
/** Date de consultation des textes du lot es-5e-06 (copies d’archive web.archive.org). */
const CONSULTED_ES_06 = '2026-12-06';
/** Date de consultation des textes du lot es-4e-01 (copies d’archive web.archive.org du dictionnaire). */
const CONSULTED_ES_4E_01 = '2026-12-06';
/** Date de consultation des textes du lot es-4e-03 (copies d’archive web.archive.org des pages du dictionnaire et du Plan curricular). */
const CONSULTED_ES_4E_03 = '2026-12-07';

/** Date de consultation des textes du lot es-4e-04 (copies d’archive web.archive.org). */
const CONSULTED_ES_4E_04 = '2026-12-07';

/** Date de consultation des textes du lot es-4e-05 (copies d’archive web.archive.org). */
const CONSULTED_ES_4E_05 = '2026-12-07';

/** Date de consultation des textes du lot es-3e-03 (copies d’archive web.archive.org). */
const CONSULTED_ES_3E_03 = '2026-12-07';

/** Article du Diccionario panhispánico de dudas (Real Academia Española). */
const dpd = (id: string, word: string, path: string = word): Source => ({
  id: `rae-dpd-${id}`,
  title: `Diccionario panhispánico de dudas, article « ${word} »`,
  publisher: 'Real Academia Española et Asociación de Academias de la Lengua Española',
  url: `https://www.rae.es/dpd/${encodeURIComponent(path)}`,
  textDate: '2026',
  consultedOn: CONSULTED_ES,
});

/** Article du Diccionario de la lengua española (Real Academia Española). */
const dle = (id: string, word: string): Source => ({
  id: `rae-dle-${id}`,
  title: `Diccionario de la lengua española, article « ${word} »`,
  publisher: 'Real Academia Española et Asociación de Academias de la Lengua Española',
  url: `https://dle.rae.es/${encodeURIComponent(word)}`,
  textDate: '2025',
  consultedOn: CONSULTED_ES,
});

/** Sources d’espagnol (registre : `sources.ts` à la racine du paquet). */
export const SOURCES: readonly Source[] = [
  // Lot es-4e-06 (écouter et comprendre) : copies d’archive web.archive.org.
  {
    id: 'cervantes-pcic-referentes-culturales',
    title: 'Plan curricular del Instituto Cervantes, « 10. Referentes culturales. Inventario »',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/10_referentes_culturales_inventario.htm',
    textDate: '2026',
    consultedOn: '2026-12-07',
  },
  {
    id: 'espagnol-college-2025',
    title: 'Programme d’espagnol pour les classes de collège (annexe 9 de l’arrêté du 5 mai 2025)',
    publisher: 'Ministère de l’Éducation nationale',
    url: 'https://www.education.gouv.fr/sites/default/files/ensel621_annexe9.pdf',
    textDate: '2025-05-05',
    consultedOn: CONSULTED_ES,
  },
  dle('hola', 'hola'),
  dle('adios', 'adiós'),
  dle('dia', 'día'),
  dle('tarde', 'tarde'),
  dle('noche', 'noche'),
  dle('luego', 'luego'),
  dle('gracia', 'gracia'),
  dle('perdon', 'perdón'),
  dle('llamar', 'llamar'),
  dle('tener', 'tener'),
  // Lot es-5e-02 (présent des réguliers)
  ...[
    'hablar',
    'trabajar',
    'estudiar',
    'cantar',
    'bailar',
    'escuchar',
    'comer',
    'beber',
    'aprender',
    'leer',
    'vivir',
    'escribir',
    'abrir',
  ].map((v) => dle(v, v)),
  dpd('pronombres-tonicos', 'pronombres personales tónicos'),
  dpd('usted', 'usted'),
  dpd('vosotros', 'vosotros'),
  {
    id: 'rae-dpd-apendice-1',
    title: 'Diccionario panhispánico de dudas, apéndice 1 « Modelos de conjugación verbal » (1re édition)',
    publisher: 'Real Academia Española et Asociación de Academias de la Lengua Española',
    url: 'https://www.rae.es/dpd/apendices/apendice1.html',
    textDate: '2005',
    consultedOn: CONSULTED_ES,
  },
  dpd('abecedario', 'abecedario'),
  dpd('acento', 'acento'),
  dpd('tilde', 'tilde'),
  dpd('cardinales', 'cardinales'),
  dpd('pronombres-atonos', 'pronombres personales átonos'),
  dpd('letra-b', 'b'),
  dpd('letra-g', 'g'),
  dpd('letra-h', 'h'),
  dpd('letra-j', 'j'),
  dpd('letra-enye', 'ñ'),
  dpd('letra-q', 'q'),
  dpd('letra-v', 'v'),
  dpd('letra-w', 'w'),
  dpd('letra-x', 'x'),
  dpd('letra-y', 'y'),
  dpd('letra-z', 'z'),
  // Lot es-5e-03 (ser, estar, hay) : copies d’archive de 2023 et 2024 (dictionnaires) et de 2026 (Cervantes).
  ...['ser', 'estar', 'haber'].map((v) => ({ ...dle(v, v), textDate: '2023' })),
  ...['ser', 'estar', 'haber'].map((v) => ({ ...dpd(v, v), textDate: '2024' })),
  {
    id: 'cervantes-pcic-gramatica-a1-a2',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario A1-A2 »',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm',
    textDate: '2026',
    consultedOn: CONSULTED_ES,
  },
  // Lot es-5e-05 (goûts et quantités) : DPD (copie de 2026) et DLE (version 23.8, 2025).
  { ...dpd('mucho', 'mucho'), consultedOn: CONSULTED_ES_05 },
  { ...dpd('ordinales', 'ordinales'), consultedOn: CONSULTED_ES_05 },
  { ...dle('poco', 'poco'), consultedOn: CONSULTED_ES_05 },
  // Lot es-5e-06 (écouter et comprendre) : DPD, copies d’archive du 28/08/2025 et du 23/08/2025.
  {
    id: 'rae-dpd-modelos-conjugacion',
    title: 'Diccionario panhispánico de dudas, apéndice « Modelos de conjugación verbal »',
    publisher: 'Real Academia Española et Asociación de Academias de la Lengua Española',
    url: 'https://www.rae.es/dpd/ayuda/modelos-de-conjugacion-verbal',
    textDate: '2025',
    consultedOn: CONSULTED_ES_06,
  },
  {
    id: 'rae-dpd-paises-capitales',
    title: 'Diccionario panhispánico de dudas, apéndice « Países y capitales, con sus gentilicios »',
    publisher: 'Real Academia Española et Asociación de Academias de la Lengua Española',
    url: 'https://www.rae.es/dpd/ayuda/paises-y-capitales-con-sus-gentilicios',
    textDate: '2025',
    consultedOn: CONSULTED_ES_06,
  },
  // Lot es-4e-01 (présent irrégulier) : tableaux « Presente » du Diccionario de la lengua española. Onze verbes lus dans
  // une copie d’archive (année de la copie en `textDate`), les six autres dans le relevé en ligne du 20/11/2026.
  ...(
    [
      ['volver', '2024'],
      ['empezar', '2025'],
      ['repetir', '2024'],
      ['saber', '2025'],
      ['salir', '2024'],
      ['poner', '2025'],
      ['reconocer', '2022'],
      ['conocer', '2025'],
      ['ofrecer', '2023'],
      ['agradecer', '2022'],
      ['coger', '2022'],
    ] as const
  ).map(([v, textDate]) => ({ ...dle(v, v), textDate, consultedOn: CONSULTED_ES_4E_01 })),
  ...['poder', 'decir', 'ir', 'hacer', 'venir', 'querer'].map((v) => ({
    ...dle(v, v),
    textDate: '2026',
    consultedOn: '2026-11-20',
  })),
  // Lot es-4e-03 (imparfait) : tableaux « Pretérito imperfecto / Copretérito » du Diccionario de la lengua española,
  // lus dans une copie d’archive de l’article de chaque verbe (année de la copie en `textDate`).
  ...(
    [
      ['hablar', '2023'],
      ['trabajar', '2023'],
      ['estudiar', '2024'],
      ['cantar', '2023'],
      ['bailar', '2022'],
      ['escuchar', '2024'],
      ['comer', '2024'],
      ['beber', '2023'],
      ['aprender', '2023'],
      ['vivir', '2023'],
      ['escribir', '2023'],
      ['abrir', '2023'],
      ['ser', '2022'],
      ['ir', '2023'],
      ['ver', '2022'],
    ] as const
  ).map(([v, textDate]) => ({ ...dle(`imparfait-${v}`, v), textDate, consultedOn: CONSULTED_ES_4E_03 })),
  {
    id: 'cervantes-pcic-imperfecto',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario A1-A2 », 9.1.2. Pretérito imperfecto',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm',
    textDate: '2025',
    consultedOn: CONSULTED_ES_4E_03,
  },
  // Lot es-4e-04 (passé simple) : tableaux « Pretérito perfecto simple / Pretérito » du Diccionario de la lengua
  // española, lus dans une copie d’archive de l’article de chaque verbe (année de la copie en `textDate`).
  ...(
    [
      ['hablar', '2023'],
      ['trabajar', '2023'],
      ['estudiar', '2024'],
      ['cantar', '2024'],
      ['bailar', '2024'],
      ['escuchar', '2024'],
      ['comer', '2023'],
      ['beber', '2023'],
      ['aprender', '2023'],
      ['vivir', '2023'],
      ['escribir', '2023'],
      ['abrir', '2023'],
      ['tener', '2023'],
      ['estar', '2023'],
      ['hacer', '2023'],
      ['ir', '2024'],
      ['ser', '2023'],
    ] as const
  ).map(([v, textDate]) => ({ ...dle(`passe-simple-${v}`, v), textDate, consultedOn: CONSULTED_ES_4E_04 })),
  {
    id: 'cervantes-pcic-indefinido',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario A1-A2 », 9.1.3. Pretérito indefinido',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm',
    textDate: '2025',
    consultedOn: CONSULTED_ES_4E_04,
  },
  // Lot es-4e-05 (comparer et obliger) : articles du DPD lus dans une copie d’archive (année de la copie en `textDate`).
  ...(
    [
      ['mas', 'más', '2026'],
      ['menos', 'menos', '2024'],
      ['mayor', 'mayor', '2024'],
      ['menor', 'menor', '2024'],
      ['grande', 'grande', '2025'],
      ['bueno', 'bueno', '2024'],
      ['malo', 'malo', '2023'],
      ['primero', 'primero', '2025'],
      ['tercero', 'tercero', '2024'],
      ['alguno', 'alguno', '2024'],
      ['ninguno', 'ninguno', '2024'],
      ['tener', 'tener', '2024'],
    ] as const
  ).map(([id, word, textDate]) => ({ ...dpd(id, word), textDate, consultedOn: CONSULTED_ES_4E_05 })),
  // Lot es-3e-01 (futur et passé composé) : inventaires de grammaire du Plan curricular, copies d’archive.
  {
    id: 'cervantes-pcic-futuro',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario B1-B2 », 9.1.4. Futuro imperfecto',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm',
    textDate: '2025',
    consultedOn: '2026-12-07',
  },
  {
    id: 'cervantes-pcic-perfecto',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario A1-A2 », 9.1.6. Pretérito perfecto',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm',
    textDate: '2025',
    consultedOn: '2026-12-07',
  },
  // Lot es-3e-03 (subjonctif présent, groupe nominal) : copies d’archive web.archive.org (année de la copie en `textDate`).
  ...(
    [
      ['hablar', '2023'],
      ['cantar', '2024'],
      ['bailar', '2024'],
      ['trabajar', '2023'],
      ['escuchar', '2024'],
      ['estudiar', '2024'],
      ['comer', '2023'],
      ['beber', '2023'],
      ['aprender', '2023'],
      ['escribir', '2023'],
      ['abrir', '2023'],
      ['vivir', '2023'],
      ['proteger', '2023'],
      ['coger', '2022'],
      ['poder', '2024'],
      ['volver', '2023'],
      ['empezar', '2023'],
      ['querer', '2022'],
      ['pedir', '2023'],
      ['repetir', '2024'],
      ['tener', '2023'],
      ['saber', '2023'],
      ['hacer', '2023'],
      ['ser', '2023'],
      ['ir', '2024'],
      ['poner', '2024'],
      ['salir', '2024'],
      ['venir', '2023'],
      ['decir', '2023'],
    ] as const
  ).map(([v, textDate]) => ({ ...dle(`subj3e-${v}`, v), textDate, consultedOn: CONSULTED_ES_3E_03 })),
  ...(
    [
      ['suf-ito', '-ito', '2024'],
      ['suf-illo', '-illo', '2022'],
      ['art-el', 'el', '2022'],
      ['muneco', 'muñeco', '2023'],
      ['sierra', 'sierra', '2024'],
      ['piso', 'piso', '2024'],
      ['cuarto', 'cuarto', '2023'],
      ['banco', 'banco', '2024'],
      ['carta', 'carta', '2024'],
      ['estacion', 'estación', '2024'],
      ['ilusion', 'ilusión', '2024'],
      ['exito', 'éxito', '2023'],
      ['constipado', 'constipado', '2023'],
      ['largo', 'largo', '2024'],
      ['carpeta', 'carpeta', '2023'],
      ['subir', 'subir', '2024'],
      ['sens-salir', 'salir', '2024'],
    ] as const
  ).map(([id, word, textDate]) => ({ ...dle(id, word), textDate, consultedOn: CONSULTED_ES_3E_03 })),
  {
    id: 'cervantes-pcic-subjuntivo',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario B1-B2 », 9.2.1. Presente de subjuntivo',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm',
    textDate: '2026',
    consultedOn: CONSULTED_ES_3E_03,
  },
  {
    id: 'cervantes-pcic-neutro-lo',
    title: 'Plan curricular del Instituto Cervantes, « Gramática. Inventario B1-B2 », 3. El artículo',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm',
    textDate: '2026',
    consultedOn: CONSULTED_ES_3E_03,
  },
  // Lot es-3e-05 (subjonctif imparfait) : tableaux « Subjuntivo » du Diccionario de la lengua española et article « si »
  // du Diccionario panhispánico de dudas, copies d’archive (année de la copie en `textDate`).
  ...(
    [
      ['hablar', '2023'],
      ['cantar', '2023'],
      ['estudiar', '2024'],
      ['comer', '2024'],
      ['beber', '2023'],
      ['aprender', '2023'],
      ['vivir', '2024'],
      ['escribir', '2023'],
      ['abrir', '2024'],
      ['tener', '2024'],
      ['estar', '2024'],
      ['hacer', '2023'],
      ['ser', '2023'],
      ['ir', '2023'],
    ] as const
  ).map(([v, textDate]) => ({ ...dle(`subj-${v}`, v), textDate, consultedOn: '2026-12-07' })),
  { ...dpd('si', 'si'), textDate: '2023', consultedOn: '2026-12-07' },
];
