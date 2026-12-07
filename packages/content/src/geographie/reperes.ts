import type { Level, QuestionDraft, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { zoneIds, zoneName, type MapId } from '../cartes.ts';
import { LIGNES_DEPARTEMENTS } from './departements-insee.ts';
import { notion, type Fait, type Libre, type Notion } from './kit.ts';

/**
 * CM2, « Repères : France et Europe » (lot ge-cm2-04) : compétence du cycle 3 « Nommer et localiser les grands repères
 * géographiques ». Sources du registre avec citation exacte : INSEE (fichier des départements), Union européenne (fiches
 * des États membres, faits et chiffres), Dictionnaire de l’Académie française. La position des zones vient du registre
 * des cartes. Les textes et récits du niveau 5 sont écrits pour l’exercice. Repasse (rp-ge-cm2-04) : bulles guidées,
 * sens, niveau 5 sans propositions.
 */

type Wrong = { readonly label: string; readonly why: string };

// ——— Outils de carte ———

const nom = (map: MapId, zone: string) => zoneName(map, zone) ?? zone;

interface Lieu {
  readonly zone: string;
  /** Texte qui désigne le lieu dans la consigne (nom, numéro, capitale…). */
  readonly cible: string;
}

/** Toucher une zone : les erreurs typiques nomment la zone touchée. */
export function toucher(
  rng: Rng,
  map: MapId,
  pool: readonly Lieu[],
  prompt: (l: Lieu) => string,
  hint: string,
): QuestionDraft {
  const l = rng.pick(pool);
  const traps: Trap[] = rng
    .shuffle(pool.filter((o) => o.zone !== l.zone))
    .slice(0, 2)
    .map((o) => ({ zone: o.zone, why: `Tu as touché : ${nom(map, o.zone)}. Cherche encore ${l.cible}.` }));
  return {
    prompt: prompt(l),
    figure: { kind: 'map', map },
    answer: { kind: 'zone', map, zone: l.zone },
    traps,
    hint,
    steps: [
      `On cherche ${l.cible} sur la carte.`,
      'On part d’un endroit connu, puis on avance : nord, sud, est ou ouest.',
      `La bonne zone est **${nom(map, l.zone)}**.`,
    ],
    targetSeconds: 35,
  };
}

/** Trois zones repérées A, B, C : quelle lettre montre la cible ? */
export function troisReperes(rng: Rng, map: MapId, pool: readonly Lieu[], hint: string): QuestionDraft {
  const lieux = rng.shuffle([...pool]).slice(0, 3);
  const reperes = lieux.map((l, i) => ({ ...l, label: 'ABC'.charAt(i) }));
  const target = rng.pick(reperes);
  const wrong = reperes
    .filter((r) => r !== target)
    .map((r) => ({ label: r.label, why: `Le repère ${r.label} montre : ${nom(map, r.zone)}.` }));
  return {
    prompt: `Observe les trois repères. Lequel montre ${target.cible} ?`,
    figure: {
      kind: 'map',
      map,
      highlight: reperes.map((r) => r.zone),
      marks: reperes.map((r) => ({ zone: r.zone, label: r.label })),
    },
    ...choice(rng, target.label, wrong, true),
    hint,
    steps: [
      `On cherche ${target.cible}.`,
      'On compare la place de chaque lettre sur la carte.',
      `C’est le repère **${target.label}** : ${nom(map, target.zone)}.`,
    ],
    targetSeconds: 45,
  };
}

/** Une zone repérée A : la nommer parmi `n` propositions. */
export function repereA(
  rng: Rng,
  map: MapId,
  { pool, n, quoi }: { readonly pool: readonly string[]; readonly n: number; readonly quoi: string },
  hint: string,
): QuestionDraft {
  const zone = rng.pick(pool);
  const wrong = rng
    .shuffle(pool.filter((z) => z !== zone))
    .slice(0, n - 1)
    .map((z) => ({ label: nom(map, z), why: `Ce n’est pas ici : « ${nom(map, z)} » est ailleurs sur la carte.` }));
  return {
    prompt: `Sur cette carte, ${quoi} porte le repère A ?`,
    figure: { kind: 'map', map, highlight: [zone], marks: [{ zone, label: 'A' }] },
    ...choice(rng, nom(map, zone), wrong),
    hint,
    steps: [
      'Regarde où est posée la lettre A.',
      'Compare avec ce que tu connais tout autour.',
      `Le repère A montre : **${nom(map, zone)}**.`,
    ],
    targetSeconds: 25,
  };
}

/** Remplace les deux premières bulles d’une question de carte ; la dernière garde la réponse en gras. */
export const guider = (q: QuestionDraft, premiere: string, seconde: string): QuestionDraft => ({
  ...q,
  steps: [premiere, seconde, `Retiens la réponse : ${/\*\*.+\*\*/.exec(q.steps.at(-1) ?? '')?.[0] ?? ''}.`],
});

// ——— Notion 1 : départements ———

const INSEE = 'insee-cog-2025-departements';

interface Departement {
  readonly code: string;
  readonly name: string;
  readonly ligne: string;
}

/** Départements lus dans les lignes officielles (1re colonne : code ; dernière : nom). */
export const DEPARTEMENTS_INSEE: readonly Departement[] = LIGNES_DEPARTEMENTS.map((ligne) => {
  const cells = ligne.slice(1, -1).split('","');
  return { code: cells[0] ?? '', name: cells[6] ?? '', ligne };
});

const dep = (code: string): Departement => {
  const d = DEPARTEMENTS_INSEE.find((x) => x.code === code);
  if (!d) throw new Error(`Département inconnu : ${code}`);
  return d;
};

/** Saisie d’un nom : avec ou sans traits d’union et accents (la notion ne porte pas sur l’orthographe). */
export const ecritures = (name: string): string[] => {
  const sansAccent = name.normalize('NFD').replace(/\p{M}/gu, '');
  return [...new Set([name, sansAccent].flatMap((n) => [n, n.replaceAll('-', ' ')]))];
};

/** Astuce de lecture d'un numéro : outre-mer, Corse, ou cas général. */
const astuce = (c: string): string => {
  if (c.startsWith('97')) return 'Remarque les chiffres 97 : ils annoncent l’outre-mer.';
  if (c.startsWith('2') && /[AB]$/.test(c)) return 'Remarque la lettre : elle annonce la Corse.';
  return 'Pense à l’ordre alphabétique : beaucoup de numéros le suivent.';
};

const indiceNumero = (c: string): string => {
  if (c.startsWith('97')) return 'Pense aux départements d’outre-mer.';
  if (/[AB]$/.test(c)) return 'Pense aux deux départements de Corse.';
  return 'Pense à la première lettre : les petits numéros vont au début.';
};

/** Fait « numéro → nom » ; les erreurs sont d’autres départements, avec leur vrai numéro. */
const numero = (code: string, article: string, autres: readonly string[]): Fait => {
  const d = dep(code);
  return {
    q: `Quel département porte le numéro ${code} ?`,
    a: d.name,
    wrong: autres.map((o) => ({ label: dep(o).name, why: `${dep(o).name} porte le numéro ${o}.` })),
    gap: [
      `Le département numéro ${code} s’appelle : `,
      '.',
      ecritures(d.name).flatMap((n) => (article ? [n, `${article}${n}`] : [n])),
    ],
    indice: indiceNumero(code),
    bulles: [`Repère le numéro demandé : ${code}.`, astuce(code)],
    quote: d.ligne,
    explain: `Le numéro ${code} désigne ce département : ${d.name}.`,
    src: INSEE,
  };
};

/** Saisie « nom → numéro ». */
const code = (c: string, article: string, pieges: readonly [string, string]): Libre => {
  const d = dep(c);
  return {
    q: `quel est le numéro du département ${article}${d.name} ?`,
    accepted: c.startsWith('0') ? [c, c.slice(1)] : [c],
    traps: pieges.map((p) => ({ text: p, why: `Le numéro ${p} est celui d’un autre département : ${dep(p).name}.` })),
    indice: indiceNumero(c),
    bulles: [`Lis bien le nom du département : ${d.name}.`, astuce(c)],
    quote: d.ligne,
    explain: `Ce département porte le numéro ${c}.`,
    src: INSEE,
  };
};

/** Grands départements, faciles à repérer sur la carte (bords de mer, frontières, Paris). */
const CARTE_DEPARTEMENTS = ['29', '33', '59', '13', '06', '64', '67', '50', '66', '56', '17', '40'];
/** Départements travaillés par la notion : seuls tirés au niveau 2. */
export const TRAVAILLES = ['75', '29', '33', '59', '13', '2A', '2B', '971', '972', '973', '974', '976', '03'];
/** Tous les départements de la carte (France métropolitaine). */
const METRO = zoneIds('france-departements');

/** Numéro → nom, tirés parmi les départements travaillés (distracteurs compris). */
function numeroAuHasard(rng: Rng): QuestionDraft {
  const [d, ...autres] = rng.shuffle(TRAVAILLES.map(dep)).slice(0, 4) as [Departement, ...Departement[]];
  return {
    prompt: `Attention aux pièges ! Quel département porte le numéro ${d.code} ?`,
    ...choice(
      rng,
      d.name,
      autres.map((o) => ({ label: o.name, why: `${o.name} porte le numéro ${o.code}.` })),
    ),
    hint: 'Beaucoup de numéros suivent l’ordre alphabétique des noms.',
    steps: [`Repère le numéro demandé : ${d.code}.`, astuce(d.code), `Retiens la réponse : **${d.name}**.`],
    targetSeconds: 25,
  };
}

const carteDepartements = (rng: Rng, level: Level): QuestionDraft | undefined => {
  if (level === 1) return undefined;
  if (level === 2) return numeroAuHasard(rng);
  const lieux = (cible: (d: Departement) => string) =>
    CARTE_DEPARTEMENTS.filter((z) => METRO.includes(z)).map((z) => ({ zone: z, cible: cible(dep(z)) }));
  const hint = 'Pense aux bords de la carte : la mer et les pays voisins sont de bons repères.';
  if (level === 3) {
    const q = toucher(
      rng,
      'france-departements',
      lieux((d) => `le département « ${d.name} » (${d.code})`),
      (l) => `Touche ${l.cible} sur la carte.`,
      hint,
    );
    return guider(q, 'Lis le nom et le numéro demandés.', 'Cherche sa place : regarde la mer et les pays voisins.');
  }
  if (level === 4) {
    const q = toucher(
      rng,
      'france-departements',
      lieux((d) => `le département numéro ${d.code}`),
      (l) => `Sans aide : touche ${l.cible} sur la carte.`,
      'Retrouve d’abord le nom qui va avec ce numéro.',
    );
    return guider(
      q,
      'Retrouve le nom qui va avec le numéro.',
      'Cherche sa place : regarde la mer et les pays voisins.',
    );
  }
  return colis(rng);
};

/** Niveau 5 : deux colis, il faut choisir le bon numéro puis trouver sa place. */
function colis(rng: Rng): QuestionDraft {
  const [premier, second] = rng.shuffle([...CARTE_DEPARTEMENTS]).slice(0, 2) as [string, string];
  return {
    prompt:
      `Un premier colis part pour le département numéro ${premier}. ` +
      `Un second part pour le numéro ${second}. Touche le département du second colis.`,
    figure: { kind: 'map', map: 'france-departements' },
    answer: { kind: 'zone', map: 'france-departements', zone: second },
    traps: [{ zone: premier, why: `Tu as touché le département du premier colis : ${dep(premier).name}.` }],
    hint: 'Garde seulement le numéro du second colis.',
    steps: [
      `Relis la consigne et garde le second numéro : ${second}.`,
      'Retrouve le nom qui va avec ce numéro.',
      `Touche sa place sur la carte : **${dep(second).name}**.`,
    ],
    targetSeconds: 50,
  };
}

const Q_DEPARTEMENT = 'Division administrative du territoire français.';
const Q_PREFECTURE = 'Lyon est la préfecture du département du Rhône.';

const departements: Notion = {
  classe: 'CM2',
  id: 'gcm2-departements',
  title: 'Les départements français',
  version: 3,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Le mot « département » vient du verbe « départir », au sens de « partager ».',
      source: 'academie-departement',
      citation: 'Dérivé de départir, au sens de « partager ».',
    },
  ],
  hint: 'Pense à l’ordre alphabétique. La Corse et l’outre-mer sont à part.',
  memo: [
    'La France est découpée en **départements**, avec un nom et un numéro.',
    'Beaucoup de numéros suivent l’ordre alphabétique : 01 Ain, 02 Aisne.',
    'À part : la Corse (2A, 2B) et l’**outre-mer** (971, 972, 973, 974 et 976).',
  ],
  faits: [
    {
      q: 'En France, qu’est-ce qu’un département ?',
      indice: 'Pense à un grand morceau de la France.',
      bulles: [
        'Pense au mot « découper » : la France est découpée.',
        'Cherche à quoi sert chaque morceau : s’organiser.',
      ],
      a: 'une partie du territoire, pour l’administrer (l’organiser, le gérer)',
      wrong: [
        { label: 'un pays voisin de la France', why: 'Un département fait partie de la France.' },
        { label: 'une rue d’une ville', why: 'Un département est bien plus grand : il contient des communes.' },
        { label: 'un océan', why: 'Un océan est de l’eau salée. Un département est un territoire.' },
      ],
      gap: ['Un département est une division administrative du ', ' français.', ['territoire']],
      choix: ['territoire', 'continent', 'océan'],
      quote: Q_DEPARTEMENT,
      explain: 'La France est divisée en départements pour être administrée, c’est-à-dire organisée et gérée.',
      src: 'academie-departement',
    },
    numero('75', '', ['13', '59', '33']),
    numero('29', 'le ', ['35', '56', '22']),
    numero('33', 'la ', ['31', '34', '30']),
    numero('59', 'le ', ['62', '69', '57']),
    numero('13', 'les ', ['83', '31', '06']),
    numero('2A', 'la ', ['2B', '06', '66']),
    numero('971', 'la ', ['972', '973', '974']),
    {
      q: 'Quelle ville est la préfecture du département du Rhône ?',
      indice: 'Élimine les villes qui sont dans un autre département.',
      bulles: ['Repère le mot **préfecture** : le préfet y réside.', 'Cherche la grande ville située dans le Rhône.'],
      a: 'Lyon',
      wrong: [
        { label: 'Lille', why: 'Lille n’est pas dans le Rhône : elle est dans le Nord.' },
        { label: 'Bordeaux', why: 'Bordeaux n’est pas dans le Rhône : elle est en Gironde.' },
        { label: 'Marseille', why: 'Marseille n’est pas dans le Rhône : elle est dans les Bouches-du-Rhône.' },
      ],
      gap: ['La préfecture du département du Rhône est ', '.', ['Lyon']],
      quote: Q_PREFECTURE,
      explain: 'La préfecture est la ville où réside le préfet. Pour le Rhône, c’est Lyon.',
      src: 'academie-prefecture',
    },
  ],
  paires3: [
    ['Numéro 75', 'Paris'],
    ['Numéro 29', 'Finistère'],
    ['Numéro 33', 'Gironde'],
  ],
  paires5: [
    ['Numéro 59', 'Nord'],
    ['Numéro 13', 'Bouches-du-Rhône'],
    ['Numéro 2B', 'Haute-Corse'],
    ['Numéro 974', 'La Réunion'],
    ['Numéro 03', 'Allier'],
  ],
  ordre: ['Ain', 'Aisne', 'Allier', 'Alpes-de-Haute-Provence'],
  consigne: {
    prompt: 'Range ces départements selon leur numéro, du plus petit au plus grand.',
    hint: 'Pour ces départements, l’ordre alphabétique des noms t’aide.',
    why: 'Leurs numéros sont 01, 02, 03 et 04 : ils suivent ici l’ordre alphabétique.',
    bulles: [
      'Compare les noms lettre par lettre : tous commencent par A.',
      'Range-les comme dans un dictionnaire : Ain, Aisne, Allier, puis Alpes-de-Haute-Provence.',
    ],
    fin: 'Retiens : le premier est',
    quote: dep('01').ligne,
    src: INSEE,
  },
  libres: [
    code('29', 'du ', ['35', '56']),
    code('59', 'du ', ['62', '69']),
    code('33', 'de la ', ['31', '34']),
    code('2B', 'de la ', ['2A', '06']),
    code('974', 'de ', ['971', '973']),
    code('03', 'de l’', ['01', '02']),
    code('13', 'des ', ['83', '84']),
    code('976', 'de ', ['974', '972']),
  ],
  docs: [
    {
      title: 'L’étiquette du colis',
      lines: [
        'Un colis part pour la Bretagne.',
        'Sur l’étiquette, le facteur lit le nom d’un département : Finistère.',
        'Un second colis va dans le département numéro 33.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le numéro qui va avec le département du premier colis.',
          accepted: ['29'],
          traps: [
            { text: '33', why: 'Le 33 est le numéro du second colis : la Gironde.' },
            { text: '35', why: 'Le 35 est l’Ille-et-Vilaine, pas le Finistère.' },
          ],
          indice: 'Cherche d’abord le nom du premier département.',
          bulles: ['Relis la ligne 2 : repère le nom du département.', 'Pense à l’ordre alphabétique des noms.'],
          quote: dep('29').ligne,
          explain: 'Le premier colis va dans le Finistère, numéro 29.',
          src: INSEE,
        },
        {
          q: 'Écris le nom du département où va le second colis.',
          accepted: ecritures('Gironde').flatMap((n) => [n, `la ${n}`]),
          traps: [
            { text: 'Finistère', why: 'C’est le département du premier colis.' },
            { text: 'Gers', why: 'Le Gers porte le numéro 32.' },
          ],
          indice: 'Garde le numéro du second colis.',
          bulles: ['Relis la ligne 3 : repère le numéro.', 'Retrouve le nom qui va avec ce numéro.'],
          quote: dep('33').ligne,
          explain: 'Le numéro 33 désigne la Gironde.',
          src: INSEE,
        },
      ],
    },
    {
      title: 'Deux cousines',
      lines: [
        'La première cousine habite dans le département numéro 2A.',
        'La seconde habite dans le département numéro 972.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le nom du département de la première cousine.',
          accepted: ecritures('Corse-du-Sud').flatMap((n) => [n, `la ${n}`]),
          traps: [
            { text: 'Haute-Corse', why: 'La Haute-Corse porte le numéro 2B.' },
            { text: 'Aisne', why: 'L’Aisne porte le numéro 02, sans la lettre A.' },
          ],
          indice: 'Pense aux deux départements de Corse.',
          bulles: ['Relis la ligne 1 : repère la lettre du numéro.', 'Choisis entre les deux départements de Corse.'],
          quote: dep('2A').ligne,
          explain: 'Le 2A est la Corse-du-Sud.',
          src: INSEE,
        },
        {
          q: 'Écris le nom du département de la seconde cousine.',
          accepted: ecritures('Martinique').flatMap((n) => [n, `la ${n}`]),
          traps: [
            { text: 'Guadeloupe', why: 'La Guadeloupe porte le numéro 971.' },
            { text: 'Guyane', why: 'La Guyane porte le numéro 973.' },
          ],
          indice: 'Pense aux départements d’outre-mer.',
          bulles: [
            'Relis la ligne 2 : repère les chiffres 97.',
            'Retrouve le département d’outre-mer qui finit par 2.',
          ],
          quote: dep('972').ligne,
          explain: 'Le 972 est la Martinique, un département d’outre-mer.',
          src: INSEE,
        },
      ],
    },
  ],
  carte: carteDepartements,
};

// ——— Notion 2 : pays et capitales d’Europe ———

interface Pays {
  readonly zone: string;
  /** Nom avec article : « de l’Allemagne ». */
  readonly de: string;
  readonly capitale: string;
  /** Écritures acceptées en saisie. */
  readonly accepted: readonly string[];
}

const pays = (zone: string, de: string, capitale: string, ...variantes: string[]): Pays => ({
  zone,
  de,
  capitale,
  accepted: [capitale, ...variantes],
});

/** États membres de l’Union européenne étudiés ici (fiches « Pays de l’UE »). */
export const PAYS: readonly Pays[] = [
  pays('fra', 'de la France', 'Paris'),
  pays('deu', 'de l’Allemagne', 'Berlin'),
  pays('esp', 'de l’Espagne', 'Madrid'),
  pays('ita', 'de l’Italie', 'Rome'),
  pays('bel', 'de la Belgique', 'Bruxelles'),
  pays('prt', 'du Portugal', 'Lisbonne'),
  pays('pol', 'de la Pologne', 'Varsovie'),
  pays('grc', 'de la Grèce', 'Athènes', 'Athenes'),
  pays('aut', 'de l’Autriche', 'Vienne'),
  pays('nld', 'des Pays-Bas', 'Amsterdam'),
  pays('irl', 'de l’Irlande', 'Dublin'),
  pays('swe', 'de la Suède', 'Stockholm'),
  pays('dnk', 'du Danemark', 'Copenhague'),
  pays('hun', 'de la Hongrie', 'Budapest'),
  pays('cze', 'de la Tchéquie', 'Prague'),
  pays('rou', 'de la Roumanie', 'Bucarest'),
  pays('bgr', 'de la Bulgarie', 'Sofia'),
  pays('hrv', 'de la Croatie', 'Zagreb'),
  pays('fin', 'de la Finlande', 'Helsinki'),
];

const paysDe = (zone: string): Pays => {
  const p = PAYS.find((x) => x.zone === zone);
  if (!p) throw new Error(`Pays inconnu : ${zone}`);
  return p;
};

/** Citation exacte de la fiche du pays. */
const quoteCapitale = (p: Pays) =>
  p.zone === 'nld'
    ? 'Capitale : Amsterdam; le Parlement et le gouvernement ont leur siège à La Haye.'
    : `Capitale : ${p.capitale}`;

const pourquoi = (p: Pays) => `${p.capitale} est la capitale ${p.de}.`;

const bullesCapitale = (p: Pays): [string, string] => [
  `Repère le pays : on parle ${p.de}.`,
  p.zone === 'nld'
    ? 'Choisis la capitale, pas la ville du gouvernement.'
    : 'Cherche sa ville au premier rang dans le pays.',
];

const capitale = (zone: string, autres: readonly string[]): Fait => {
  const p = paysDe(zone);
  return {
    q: `Quelle est la capitale ${p.de} ?`,
    a: p.capitale,
    wrong: autres.map((o) => ({ label: paysDe(o).capitale, why: pourquoi(paysDe(o)) })),
    gap: [`La capitale ${p.de} est `, '.', p.accepted],
    indice: 'Élimine les villes que tu places dans un autre pays.',
    bulles: bullesCapitale(p),
    quote: quoteCapitale(p),
    explain: pourquoi(p),
    src: `ue-pays-${zone}`,
  };
};

const capitaleLibre = (zone: string, pieges: readonly [string, string]): Libre => {
  const p = paysDe(zone);
  return {
    q: `quelle est la capitale ${p.de} ?`,
    accepted: p.accepted,
    traps: pieges.map((o) => ({ text: paysDe(o).capitale, why: pourquoi(paysDe(o)) })),
    indice: 'Pense à la ville au premier rang dans ce pays.',
    bulles: bullesCapitale(p),
    quote: quoteCapitale(p),
    explain: pourquoi(p),
    src: `ue-pays-${zone}`,
  };
};

const EUROPE_FACILES = ['fra', 'deu', 'esp', 'ita', 'prt', 'pol', 'grc', 'swe'];

const carteEurope = (rng: Rng, level: Level): QuestionDraft => {
  const hint = 'Pars de la France, puis regarde ses voisins.';
  if (level <= 2) {
    const q = repereA(rng, 'europe', { pool: EUROPE_FACILES, n: level === 1 ? 3 : 4, quoi: 'quel pays' }, hint);
    return guider(q, 'Regarde où est posée la lettre A.', 'Compare avec la place de la France.');
  }
  const lieux = (zones: readonly string[], cible: (p: Pays) => string) =>
    zones.map((z) => ({ zone: z, cible: cible(paysDe(z)) }));
  if (level === 3) {
    const q = toucher(
      rng,
      'europe',
      lieux(EUROPE_FACILES, (p) => `le pays « ${nom('europe', p.zone)} »`),
      (l) => `Touche ${l.cible} sur la carte de l’Europe.`,
      hint,
    );
    return guider(q, 'Lis le nom du pays demandé.', 'Repère d’abord la France, puis cherche ce pays.');
  }
  const autres = PAYS.map((p) => p.zone).filter((z) => z !== 'fra');
  if (level === 4) {
    const q = toucher(
      rng,
      'europe',
      lieux(autres, (p) => `le pays dont la capitale est ${p.capitale}`),
      (l) => `Sans aide : touche ${l.cible}.`,
      'Trouve d’abord le nom du pays, puis sa place sur la carte.',
    );
    return guider(q, 'Trouve le pays qui va avec cette capitale.', 'Cherche sa place en partant de la France.');
  }
  return voyage(rng, autres);
};

/** Niveau 5 : deux villes dans un récit, il faut garder la bonne puis retrouver son pays sur la carte. */
function voyage(rng: Rng, zones: readonly string[]): QuestionDraft {
  const [depart, arrivee] = rng
    .shuffle([...zones])
    .slice(0, 2)
    .map(paysDe) as [Pays, Pays];
  return {
    prompt: `Léo visite d’abord ${depart.capitale}. Ensuite, il va à ${arrivee.capitale}. Touche le pays où il arrive.`,
    figure: { kind: 'map', map: 'europe' },
    answer: { kind: 'zone', map: 'europe', zone: arrivee.zone },
    traps: [{ zone: depart.zone, why: `Tu as touché le pays de départ. ${pourquoi(depart)}` }],
    hint: 'Garde seulement la ville où Léo arrive.',
    steps: [
      `Relis le récit et garde la ville d’arrivée : ${arrivee.capitale}.`,
      'Trouve le pays qui a cette capitale.',
      `Touche ce pays sur la carte : **${nom('europe', arrivee.zone)}**.`,
    ],
    targetSeconds: 50,
  };
}

const Q_CAPITALE = 'La ville qui occupe le premier rang dans un État, une province, et où siège le gouvernement.';
const Q_MEMBRES = 'Nombre actuel d’États membres : 27';

const capitales: Notion = {
  classe: 'CM2',
  id: 'gcm2-europe-capitales',
  title: 'Pays et capitales d’Europe',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Strasbourg, en France, est appelée une capitale internationale : des organismes internationaux y siègent.',
      source: 'academie-capitale',
      citation:
        'Capitale internationale, où siègent des organismes politiques et administratifs internationaux. Bruxelles, Strasbourg, Luxembourg sont des capitales internationales.',
    },
  ],
  hint: 'Pense à chaque pays avec sa propre capitale.',
  memo: [
    'En Europe, l’**Union européenne** réunit 27 pays.',
    'La **capitale** est la ville au premier rang : Rome, pour l’Italie.',
    'Apprends-les par deux : un pays, puis sa capitale.',
  ],
  faits: [
    {
      q: 'En général, qu’est-ce que la capitale d’un pays ?',
      indice: 'Pense à Paris pour la France.',
      bulles: [
        'Pense à Rome, en Italie : c’est une ville.',
        'Cherche quelle place elle occupe parmi les villes du pays.',
      ],
      a: 'la ville qui occupe le premier rang',
      wrong: [
        { label: 'le plus long cours d’eau', why: 'Un cours d’eau n’est pas une ville.' },
        { label: 'la plus haute montagne', why: 'Une montagne n’est pas une ville.' },
        { label: 'un village au bord de la frontière', why: 'La capitale est la ville de premier rang du pays.' },
      ],
      gap: ['La capitale est la ville qui occupe le premier ', ' dans un État.', ['rang']],
      choix: ['rang', 'train', 'étage'],
      quote: Q_CAPITALE,
      explain: 'La capitale est la ville qui a le premier rang dans un État.',
      src: 'academie-capitale',
    },
    {
      q: 'Combien d’États membres compte l’Union européenne ?',
      indice: 'Il y en a plus de vingt.',
      bulles: ['Imagine tous les pays de l’Union européenne réunis.', 'Choisis un nombre entre 20 et 30.'],
      a: '27',
      wrong: [
        { label: '6', why: 'Il y a bien plus que 6 pays membres.' },
        { label: '12', why: 'Il y en a bien plus : plus du double.' },
        { label: '5', why: 'Il y en a bien plus que 5.' },
      ],
      gap: ['L’Union européenne compte ', ' États membres.', ['27', 'vingt-sept', 'vingt sept']],
      quote: Q_MEMBRES,
      explain: 'L’Union européenne réunit 27 pays.',
      src: 'ue-faits',
    },
    capitale('fra', ['ita', 'esp', 'bel']),
    capitale('deu', ['aut', 'pol', 'bel']),
    capitale('esp', ['prt', 'ita', 'grc']),
    capitale('ita', ['grc', 'esp', 'aut']),
    capitale('bel', ['nld', 'fra', 'dnk']),
    capitale('prt', ['esp', 'ita', 'irl']),
  ],
  paires3: [
    ['Allemagne', 'Berlin'],
    ['Espagne', 'Madrid'],
    ['Italie', 'Rome'],
  ],
  paires5: [
    ['Pologne', 'Varsovie'],
    ['Grèce', 'Athènes'],
    ['Autriche', 'Vienne'],
    ['Pays-Bas', 'Amsterdam'],
    ['Suède', 'Stockholm'],
  ],
  libres: [
    capitaleLibre('pol', ['cze', 'hun']),
    capitaleLibre('grc', ['ita', 'bgr']),
    capitaleLibre('aut', ['deu', 'hun']),
    {
      ...capitaleLibre('nld', ['bel', 'dnk']),
      traps: [
        { text: 'La Haye', why: 'Le gouvernement siège à La Haye, mais la capitale est Amsterdam.' },
        { text: 'Bruxelles', why: pourquoi(paysDe('bel')) },
      ],
    },
    capitaleLibre('swe', ['dnk', 'fin']),
    capitaleLibre('irl', ['prt', 'dnk']),
    capitaleLibre('dnk', ['swe', 'fin']),
    capitaleLibre('hun', ['aut', 'rou']),
    capitaleLibre('cze', ['pol', 'hrv']),
    capitaleLibre('rou', ['bgr', 'hun']),
    capitaleLibre('bgr', ['rou', 'grc']),
    capitaleLibre('hrv', ['cze', 'aut']),
    capitaleLibre('fin', ['swe', 'dnk']),
  ],
  docs: [
    {
      title: 'Un voyage en train',
      lines: [
        'Une voyageuse part de la capitale de la France.',
        'Elle s’arrête dans la capitale de la Belgique.',
        'Elle termine son voyage dans la capitale des Pays-Bas.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le nom de la ville de l’arrêt du milieu.',
          accepted: ['Bruxelles'],
          traps: [
            { text: 'Amsterdam', why: 'Amsterdam est la fin du voyage.' },
            { text: 'Berlin', why: pourquoi(paysDe('deu')) },
          ],
          indice: 'Garde seulement la ligne 2.',
          bulles: ['Relis la ligne 2 : repère le pays.', 'Cherche la capitale de ce pays.'],
          quote: quoteCapitale(paysDe('bel')),
          explain: pourquoi(paysDe('bel')),
          src: 'ue-pays-bel',
        },
        {
          q: 'Écris le nom de la ville où le voyage se termine.',
          accepted: ['Amsterdam'],
          traps: [
            { text: 'La Haye', why: 'Le gouvernement siège à La Haye, mais la capitale est Amsterdam.' },
            { text: 'Bruxelles', why: 'Bruxelles est l’arrêt du milieu.' },
          ],
          indice: 'Garde seulement la dernière ligne.',
          bulles: ['Relis la ligne 3 : repère le pays.', 'Choisis la capitale, pas la ville du gouvernement.'],
          quote: quoteCapitale(paysDe('nld')),
          explain: pourquoi(paysDe('nld')),
          src: 'ue-pays-nld',
        },
      ],
    },
    {
      title: 'Cartes postales',
      lines: ['Un élève reçoit une carte postale de Lisbonne.', 'Une autre carte arrive de Varsovie.'],
      qs: [],
      ecrire: [
        {
          q: 'Écris le nom du pays d’où vient la première carte.',
          accepted: ['Portugal', 'le Portugal', 'du Portugal'],
          traps: [
            { text: 'Espagne', why: pourquoi(paysDe('esp')) },
            { text: 'Pologne', why: 'La Pologne, c’est la seconde carte.' },
          ],
          indice: 'Garde la ville de la première carte.',
          bulles: ['Relis la ligne 1 : repère la ville.', 'Trouve le pays qui a cette capitale.'],
          quote: quoteCapitale(paysDe('prt')),
          explain: pourquoi(paysDe('prt')),
          src: 'ue-pays-prt',
        },
        {
          q: 'Écris le nom du pays d’où vient la seconde carte.',
          accepted: ['Pologne', 'la Pologne', 'de la Pologne', 'de Pologne'],
          traps: [
            { text: 'Portugal', why: 'Le Portugal, c’est la première carte.' },
            { text: 'Tchéquie', why: pourquoi(paysDe('cze')) },
          ],
          indice: 'Garde la ville de la seconde carte.',
          bulles: ['Relis la ligne 2 : repère la ville.', 'Trouve le pays qui a cette capitale.'],
          quote: quoteCapitale(paysDe('pol')),
          explain: pourquoi(paysDe('pol')),
          src: 'ue-pays-pol',
        },
      ],
    },
  ],
  carte: carteEurope,
};

// ——— Notion 3 : continents et océans ———

const CONTINENT = 'academie-continent';
const OCEAN = 'academie-ocean';

const Q_CONTINENT = "Vaste étendue de terres émergées, d'un seul tenant, entourée par les océans.";
const Q_CINQ = "Les cinq continents sont l'Europe, l'Asie, l'Afrique, l'Amérique et l'Océanie.";
const Q_LISTE = "L'Eurasie, l'Afrique, les Amériques, l'Australie et l'Antarctique sont des continents.";
const Q_OCEAN = "La vaste étendue d'eau salée qui couvre à peu près les trois quarts de la surface de la Terre.";
const Q_OCEANS = "L'océan Atlantique. L'océan Pacifique. L'océan Indien. L'océan Glacial arctique.";
const Q_AUSTRAL = "De l'extrême sud de la Terre, austral.";
const Q_PACIFIQUE = "ainsi nommé par Magellan parce qu'il n'y avait pas rencontré de tempêtes.";
const Q_TRANSATLANTIQUE = "Qui traverse l'océan Atlantique";

const CONTINENTS = ['europe', 'asie', 'afrique', 'amerique-nord', 'amerique-sud', 'oceanie', 'antarctique'];
const OCEANS = ['atlantique', 'pacifique', 'indien', 'arctique'];

const carteMonde = (rng: Rng, level: Level): QuestionDraft => {
  const hint = 'Demande-toi : est-ce de la terre ou de l’eau ?';
  if (level <= 2) {
    const ocean = level === 2 && rng.int(0, 1) === 0;
    const q = repereA(
      rng,
      'monde',
      level === 1
        ? { pool: ['europe', 'afrique', 'antarctique', 'atlantique'], n: 3, quoi: 'quel continent ou océan' }
        : { pool: ocean ? OCEANS : CONTINENTS, n: 4, quoi: ocean ? 'quel océan' : 'quel continent' },
      hint,
    );
    return guider(q, 'Regarde où est posée la lettre A.', 'Observe si elle est sur la terre ou sur l’eau.');
  }
  const lieux = (zones: readonly string[]) =>
    zones.map((z) => ({
      zone: z,
      cible: OCEANS.includes(z) ? `l’${nom('monde', z).replace('Océan', 'océan')}` : `la zone « ${nom('monde', z)} »`,
    }));
  if (level === 3) {
    const q = toucher(rng, 'monde', lieux(CONTINENTS), (l) => `Touche ${l.cible} sur le planisphère.`, hint);
    return guider(q, 'Lis le nom demandé : c’est un continent.', 'Cherche une grande terre sur le planisphère.');
  }
  if (level === 4) {
    const q = toucher(
      rng,
      'monde',
      lieux([...CONTINENTS, ...OCEANS]),
      (l) => `Sans aide : touche ${l.cible} sur le planisphère.`,
      hint,
    );
    return guider(
      q,
      'Demande-toi : cherches-tu la terre ou l’eau ?',
      'Cherche sur le planisphère, d’un bord à l’autre.',
    );
  }
  return coloriage(rng);
};

/** Lieux désignés par un fait appris (et non par leur nom), pour le niveau 5. */
const DEVINETTES: readonly { readonly zone: string; readonly quoi: string }[] = [
  { zone: 'antarctique', quoi: 'le continent de l’extrême sud' },
  { zone: 'pacifique', quoi: 'l’océan nommé par Magellan' },
  { zone: 'europe', quoi: 'le continent de la France métropolitaine' },
  { zone: 'oceanie', quoi: 'le continent qui complète la liste traditionnelle : Europe, Asie, Afrique, Amérique' },
];

/** Niveau 5 : un lieu déjà montré sert de piège, un autre est à deviner puis à toucher. */
function coloriage(rng: Rng): QuestionDraft {
  const cible = rng.pick(DEVINETTES);
  const autre = rng.pick([...CONTINENTS, ...OCEANS].filter((z) => z !== cible.zone));
  return {
    prompt: `Mila vient de montrer la zone « ${nom('monde', autre)} ». Touche maintenant ${cible.quoi}.`,
    figure: { kind: 'map', map: 'monde' },
    answer: { kind: 'zone', map: 'monde', zone: cible.zone },
    traps: [{ zone: autre, why: 'C’est la zone que Mila vient de montrer.' }],
    hint: 'Trouve d’abord le nom caché derrière la devinette.',
    steps: [
      'Relis la fin de la consigne : c’est une devinette.',
      'Trouve le nom caché, puis cherche sa place.',
      `Touche cette zone : **${nom('monde', cible.zone)}**.`,
    ],
    targetSeconds: 50,
  };
}

const faux = (...w: [string, string][]): Wrong[] => w.map(([label, why]) => ({ label, why }));

const continents: Notion = {
  classe: 'CM2',
  id: 'gcm2-continents-oceans',
  title: 'Continents et océans',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'Le navigateur Magellan a nommé le Pacifique, car il n’y avait pas rencontré de tempêtes.',
      source: 'academie-pacifique',
      citation: Q_PACIFIQUE,
    },
  ],
  hint: 'Demande-toi d’abord : est-ce de la terre ou de l’eau salée ?',
  memo: [
    'Un **continent** est une très grande terre, comme l’Afrique.',
    'Un **océan** est de l’eau salée : Atlantique, Pacifique, Indien, Arctique.',
    'Liste **traditionnelle** : Europe, Asie, Afrique, Amérique, Océanie ; l’Antarctique est aussi un continent.',
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’un continent ?',
      indice: 'Pense à ce qui entoure l’Afrique sur un globe.',
      bulles: ['Pense à l’Afrique sur un globe.', 'Observe : est-ce de la terre ou de l’eau ?'],
      a: 'une vaste étendue de terre entourée par les océans',
      wrong: faux(
        ['une vaste étendue d’eau salée', 'L’eau salée, c’est l’océan.'],
        ['un grand cours d’eau', 'Un grand cours d’eau est un fleuve.'],
        ['une grande ville', 'Une ville est bien plus petite qu’un continent.'],
      ),
      gap: ['Un continent est une vaste étendue de terres émergées, entourée par les ', '.', ['océans', 'oceans']],
      choix: ['océans', 'déserts', 'montagnes'],
      quote: Q_CONTINENT,
      explain:
        'Les terres émergées sont celles qui dépassent de l’eau. Un continent est fait de ces terres, avec des océans autour.',
      src: CONTINENT,
    },
    {
      q: 'Qu’est-ce que l’Océan ?',
      indice: 'Pense au goût de l’eau de mer.',
      bulles: ['Imagine un bateau loin de toute côte.', 'Observe ce qui l’entoure et son goût.'],
      a: 'une vaste étendue d’eau salée',
      wrong: faux(
        ['une vaste étendue de terre', 'Une vaste étendue de terre est un continent.'],
        ['un lac de montagne', 'Un lac est bien plus petit et entouré de terre.'],
        ['un désert de sable', 'Un désert est sur la terre : l’Océan est de l’eau salée.'],
      ),
      gap: ['L’Océan est une vaste étendue d’eau ', '.', ['salée']],
      choix: ['salée', 'douce', 'sucrée'],
      quote: Q_OCEAN,
      explain: 'L’Océan est de l’eau salée qui couvre une très grande partie de la Terre.',
      src: OCEAN,
    },
    {
      q: 'Quelle part de la surface de la Terre l’Océan couvre-t-il à peu près ?',
      indice: 'Pense à un globe : vois-tu surtout du bleu ?',
      bulles: [
        'Imagine la surface de la Terre coupée en quatre parts.',
        'Regarde un globe : l’eau domine largement la terre.',
      ],
      a: 'les trois quarts',
      wrong: faux(
        ['un dixième', 'C’est beaucoup trop peu : l’eau salée domine.'],
        ['un quart', 'C’est l’inverse : l’eau couvre environ trois parts sur quatre.'],
        ['toute la surface', 'Il reste les continents, faits de terre.'],
      ),
      gap: ['L’Océan couvre à peu près les trois ', ' de la surface de la Terre.', ['quarts']],
      choix: ['quarts', 'dixièmes', 'centièmes'],
      quote: Q_OCEAN,
      explain: 'Imagine quatre parts : environ trois sont couvertes d’eau salée.',
      src: OCEAN,
    },
    {
      q: 'Quel nom fait partie de la liste traditionnelle des cinq continents ?',
      indice: 'Un océan ou un pays n’est pas un continent.',
      bulles: ['Élimine les océans et les pays.', 'Garde le nom d’une des cinq parties du monde.'],
      a: 'l’Océanie',
      wrong: faux(
        ['l’océan Indien', 'C’est un océan : de l’eau salée, pas un continent.'],
        ['l’océan Pacifique', 'C’est un océan. Le mot « océan » ressemble à « Océanie » : attention.'],
        ['la France', 'La France est un pays, situé en Europe.'],
      ),
      gap: ['Les cinq continents traditionnels : Europe, Asie, Afrique, Amérique et ', '.', ['Océanie']],
      choix: ['Océanie', 'Pacifique', 'France'],
      quote: Q_CINQ,
      explain: 'La liste traditionnelle cite l’Europe, l’Asie, l’Afrique, l’Amérique et l’Océanie.',
      src: CONTINENT,
    },
    {
      q: 'Lequel de ces noms est celui d’un océan ?',
      indice: 'Trois de ces noms désignent des terres.',
      bulles: ['Élimine les noms des continents.', 'Garde le nom d’une étendue d’eau salée.'],
      a: 'l’Atlantique',
      wrong: faux(
        ['l’Afrique', 'L’Afrique est un continent.'],
        ['l’Asie', 'L’Asie est un continent.'],
        ['l’Europe', 'L’Europe est un continent.'],
      ),
      gap: ['Voici des océans : le Pacifique, l’Indien, l’Arctique et l’', '.', ['Atlantique']],
      choix: ['Atlantique', 'Antarctique', 'Afrique'],
      quote: Q_OCEANS,
      explain: 'L’Atlantique est l’un des océans.',
      src: OCEAN,
    },
    {
      q: 'Quel continent se trouve à l’extrême sud de la Terre ?',
      indice: 'Regarde tout en bas d’un globe.',
      bulles: ['Regarde tout en bas du globe.', 'Cherche le continent placé à cet endroit.'],
      a: 'l’Antarctique',
      wrong: faux(
        ['l’Europe', 'L’Europe est au nord de l’Afrique, loin de l’extrême sud.'],
        ['l’Asie', 'L’Asie n’est pas à l’extrême sud de la Terre.'],
        ['l’océan Arctique', 'L’Arctique est un océan, tout au nord.'],
      ),
      gap: ['Le continent de l’extrême sud de la Terre est l’', '.', ['Antarctique']],
      quote: Q_AUSTRAL,
      explain: 'Antarctique veut dire : de l’extrême sud de la Terre.',
      src: 'academie-antarctique',
    },
  ],
  paires3: [
    ['Continent', 'Grande étendue de terre'],
    ['Océan', 'Grande étendue d’eau salée'],
    ['Antarctique', 'Continent de l’extrême sud'],
  ],
  paires5: [
    ['Europe', 'Continent de la France métropolitaine'],
    ['Pacifique', 'Nom choisi par le navigateur Magellan'],
    ['Antarctique', 'Continent de l’extrême sud'],
    ['Continent', 'Terres entourées par les océans'],
    ['Océan', 'Eau salée sur trois quarts de la Terre'],
  ],
  libres: [
    {
      q: 'comment s’appelle une vaste étendue de terres émergées, entourée par les océans ?',
      indice: 'Pense à l’Afrique ou à l’Asie.',
      bulles: ['Repère les mots « terres émergées » : hors de l’eau.', 'Trouve le mot pour une immense terre.'],
      accepted: ['un continent', 'continent', 'le continent'],
      traps: [
        { text: 'océan', why: 'Un océan est de l’eau salée.' },
        { text: 'pays', why: 'Un pays est un État : ici, on parle d’une immense étendue de terre.' },
      ],
      quote: Q_CONTINENT,
      explain: 'C’est la définition d’un continent.',
      src: CONTINENT,
    },
    {
      q: 'quel océan le navigateur Magellan a-t-il nommé parce qu’il n’y avait pas rencontré de tempêtes ?',
      indice: 'Son nom évoque le calme.',
      bulles: ['Pense à un océan calme, sans tempête.', 'Cherche le nom qui veut aussi dire « tranquille ».'],
      accepted: ['le Pacifique', 'Pacifique', 'océan Pacifique', 'l’océan Pacifique'],
      traps: [
        { text: 'Atlantique', why: 'Le nom donné par Magellan évoque le calme : c’est le Pacifique.' },
        { text: 'Indien', why: 'L’océan Indien n’a pas reçu ce nom de Magellan.' },
      ],
      quote: Q_PACIFIQUE,
      explain: 'Pacifique veut aussi dire « tranquille ».',
      src: 'academie-pacifique',
    },
    {
      q: 'quel continent se trouve à l’extrême sud de la Terre ?',
      indice: 'Pense au bas du globe.',
      bulles: ['Regarde tout en bas du globe.', 'Écris le nom du continent placé là.'],
      accepted: ['l’Antarctique', 'Antarctique'],
      traps: [
        { text: 'Arctique', why: 'L’Arctique est au nord. « Ant » veut dire : à l’opposé.' },
        { text: 'Afrique', why: 'L’Afrique n’est pas à l’extrême sud de la Terre.' },
      ],
      quote: Q_AUSTRAL,
      explain: 'Le continent de l’extrême sud est l’Antarctique.',
      src: 'academie-antarctique',
    },
    {
      q: 'quel océan un navire transatlantique traverse-t-il ?',
      indice: 'Le nom est caché dans le mot.',
      bulles: ['Observe le mot « transatlantique ».', 'Retire « trans » : repère le nom caché.'],
      accepted: ['l’Atlantique', 'Atlantique', 'océan Atlantique', 'l’océan Atlantique'],
      traps: [
        { text: 'Pacifique', why: 'Dans « transatlantique », on entend « atlantique ».' },
        { text: 'Indien', why: 'Dans « transatlantique », on entend « atlantique ».' },
      ],
      quote: Q_TRANSATLANTIQUE,
      explain: 'Transatlantique : qui traverse l’océan Atlantique.',
      src: 'cnrtl-transatlantique',
    },
  ],
  docs: [
    {
      title: 'Le carnet d’une navigatrice',
      lines: [
        'Une navigatrice quitte un port et traverse l’Atlantique.',
        'Elle pose le pied sur une immense terre, entourée par les océans.',
        'Plus tard, elle rêve d’aller sur le continent de l’extrême sud.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le mot qui désigne l’immense terre de la ligne 2.',
          accepted: ['continent', 'un continent', 'le continent'],
          traps: [
            { text: 'océan', why: 'Un océan est de l’eau : elle y navigue.' },
            { text: 'pays', why: 'Un pays est un État, pas cette immense terre.' },
            { text: 'une île', why: 'Une île est bien plus petite : ici, la terre est immense.' },
          ],
          indice: 'Pense à l’Afrique ou à l’Asie.',
          bulles: ['Relis la ligne 2 : repère la terre et l’eau.', 'Trouve le mot pour cette immense terre.'],
          quote: Q_CONTINENT,
          explain: 'Une grande terre entourée par les océans est un continent.',
          src: CONTINENT,
        },
        {
          q: 'Écris le nom du continent dont elle rêve.',
          accepted: ['Antarctique', 'l’Antarctique'],
          traps: [
            { text: 'Arctique', why: 'L’Arctique est un océan, au nord.' },
            { text: 'Afrique', why: 'L’Afrique n’est pas à l’extrême sud.' },
          ],
          indice: 'Pense au bas du globe.',
          bulles: ['Relis la ligne 3 : repère la direction.', 'Cherche le continent tout en bas du globe.'],
          quote: Q_AUSTRAL,
          explain: 'Le continent de l’extrême sud est l’Antarctique.',
          src: 'academie-antarctique',
        },
      ],
    },
    {
      title: 'Les souvenirs d’un marin',
      lines: [
        'Un marin raconte un voyage transatlantique.',
        'Puis il parle de l’océan que Magellan a trouvé sans tempêtes.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le nom de l’océan du premier voyage.',
          accepted: ['Atlantique', 'l’Atlantique', 'océan Atlantique', 'l’océan Atlantique'],
          traps: [
            { text: 'Pacifique', why: 'Le Pacifique vient à la ligne 2.' },
            { text: 'Indien', why: 'Dans « transatlantique », on entend « atlantique ».' },
          ],
          indice: 'Observe bien le mot de la ligne 1.',
          bulles: ['Observe le mot « transatlantique ».', 'Retire « trans » : repère le nom caché.'],
          quote: Q_TRANSATLANTIQUE,
          explain: 'Transatlantique : qui traverse l’océan Atlantique.',
          src: 'cnrtl-transatlantique',
        },
        {
          q: 'Écris le nom de l’océan de la ligne 2.',
          accepted: ['Pacifique', 'le Pacifique', 'océan Pacifique', 'l’océan Pacifique'],
          traps: [
            { text: 'Atlantique', why: 'L’Atlantique est le premier voyage.' },
            { text: 'Indien', why: 'L’océan Indien n’a pas reçu ce nom de Magellan.' },
          ],
          indice: 'Son nom évoque le calme.',
          bulles: ['Relis la ligne 2 : pense à la mer calme.', 'Cherche le nom qui veut aussi dire « tranquille ».'],
          quote: Q_PACIFIQUE,
          explain: 'Magellan l’a nommé ainsi : il n’y avait pas rencontré de tempêtes.',
          src: 'academie-pacifique',
        },
      ],
    },
    {
      title: 'Le jeu des listes',
      lines: [
        'En classe, une équipe récite la liste traditionnelle des cinq continents.',
        'Elle dit : Europe, Asie, Afrique, Amérique… puis elle hésite.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le nom qui manque à la liste de l’équipe.',
          accepted: ['Océanie', 'Oceanie', 'l’Océanie', 'l’Oceanie'],
          traps: [
            { text: 'Pacifique', why: 'Le Pacifique est un océan.' },
            { text: 'Antarctique', why: 'Il est bien un continent, mais pas dans cette liste.' },
          ],
          indice: 'La liste compte les cinq parties du monde.',
          bulles: ['Compte les noms déjà dits : il en manque un.', 'Cherche la partie du monde oubliée.'],
          quote: Q_CINQ,
          explain: 'La liste traditionnelle se termine par l’Océanie.',
          src: CONTINENT,
        },
        {
          q: 'Un autre élève ajoute un continent tout au sud. Écris son nom.',
          accepted: ['Antarctique', 'l’Antarctique'],
          traps: [
            { text: 'Arctique', why: 'L’Arctique est un océan, au nord.' },
            { text: 'Océanie', why: 'L’Océanie est déjà dans la liste traditionnelle.' },
          ],
          indice: 'Pense au bas du globe.',
          bulles: ['Regarde tout en bas du globe.', 'Écris le nom du continent placé là.'],
          quote: Q_LISTE,
          explain: 'L’Antarctique est aussi un continent.',
          src: CONTINENT,
        },
      ],
    },
  ],
  carte: carteMonde,
};

export const NOTIONS: readonly Notion[] = [departements, capitales, continents];

export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
