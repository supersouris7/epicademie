import type { Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { zoneIds, zoneName, type MapId } from '../cartes.ts';
import { LIGNES_COMMUNES } from './communes-insee.ts';
import { METROPOLES } from './metropole.ts';
import { notion, type Fait, type Guide, type Libre, type Notion } from './kit.ts';
import { DEPARTEMENTS_INSEE, ecritures, repereA, toucher, guider } from './reperes.ts';

/**
 * Sixième, « Repères : la France et le monde » (lot ge-6e-05) : compétence du cycle 3 « Nommer et localiser les grands
 * repères géographiques », poursuivie en sixième. Sources du registre avec citation exacte : INSEE (fichiers des
 * départements et des communes), Géoconfluences, dictionnaires publiés par le CNRTL, notices de la BnF. La position
 * des zones vient du registre des cartes. Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

type Wrong = { readonly label: string; readonly why: string };
const faux = (...w: [string, string][]): Wrong[] => w.map(([label, why]) => ({ label, why }));

/** Fait à saisie libre : mêmes champs pour toutes les notions. */
const libre = (
  q: string,
  accepted: readonly string[],
  pieges: readonly [string, string][],
  source: { readonly quote: string; readonly src: string },
  aide: Guide & { readonly explain: string },
): Libre => ({ q, accepted, traps: pieges.map(([text, why]) => ({ text, why })), ...source, ...aide });

/** Un nom avec ou sans article (et sans accent). */
const noms = (nom: string, ...articles: string[]): string[] =>
  [nom, ...articles.map((a) => `${a}${nom}`)].flatMap((n) => [
    ...new Set([n, n.normalize('NFD').replace(/\p{M}/gu, '')]),
  ]);

const nomZone = (zone: string) => zoneName('monde', zone) ?? zone;

interface Etape {
  readonly zone: string;
  readonly cible: string;
}

interface Situation {
  readonly lieux: readonly Etape[];
  readonly texte: (premier: string, second: string) => string;
  readonly hint: string;
  /** Lieux qui peuvent être la réponse. */
  readonly arrivees?: readonly Etape[];
}

/**
 * Carte, niveau 5 : une courte situation cite deux lieux ; il faut toucher le second, sans proposition. Le piège porte
 * sur le premier.
 */
const deuxEtapes = (rng: Rng, map: MapId, { lieux, texte, hint, arrivees = lieux }: Situation): QuestionDraft => {
  const second = rng.pick(arrivees);
  const premier = rng.pick(lieux.filter((l) => l.zone !== second.zone));
  const nomDe = (l: Etape) => zoneName(map, l.zone) ?? l.zone;
  return {
    prompt: texte(premier.cible, second.cible),
    figure: { kind: 'map', map },
    answer: { kind: 'zone', map, zone: second.zone },
    traps: [{ zone: premier.zone, why: `Tu as touché le premier lieu cité : ${nomDe(premier)}.` }],
    hint,
    steps: [
      'Relis la consigne et garde le second lieu cité.',
      'Cherche sa place sur la carte.',
      `La bonne zone est **${nomDe(second)}**.`,
    ],
    targetSeconds: 50,
  };
};

// ——— Notion 1 : les préfectures ———

const COMMUNES = 'insee-cog-2025-communes';

interface Commune {
  readonly code: string;
  readonly dep: string;
  readonly name: string;
  readonly ligne: string;
}

/** Communes lues dans les lignes officielles (code, département, nom en clair). */
export const COMMUNES_INSEE: readonly Commune[] = LIGNES_COMMUNES.map((ligne) => {
  const cells = ligne.slice(1, -1).split('","');
  return { code: cells[1] ?? '', dep: cells[3] ?? '', name: cells[9] ?? '', ligne };
});

interface Prefecture {
  readonly num: string;
  readonly departement: string;
  readonly ville: Commune;
}

const prefectureDe = (num: string): Prefecture => {
  const d = DEPARTEMENTS_INSEE.find((x) => x.code === num);
  const chefLieu = d?.ligne.slice(1, -1).split('","')[2];
  const ville = COMMUNES_INSEE.find((c) => c.code === chefLieu);
  if (!d || !ville) throw new Error(`Préfecture introuvable : ${num}`);
  return { num, departement: d.name, ville };
};

const pourquoi = (p: Prefecture) => `${p.ville.name} est la préfecture du département « ${p.departement} » (${p.num}).`;

const source = (p: Prefecture) => ({ quote: p.ville.ligne, src: COMMUNES });

/** Bulles d’une question « département → préfecture » : le geste, puis le piège à éviter. */
const chercher = (p: Prefecture): Guide => ({
  indice: 'Cherche le chef-lieu, même s’il est moins connu qu’une autre ville.',
  bulles: [
    `Repère le département demandé : « ${p.departement} » (${p.num}).`,
    'Cherche son chef-lieu, car la préfecture y est installée. Vérifie que la ville est bien dans ce département.',
  ],
});

/** Pièges : une autre préfecture (numéro de département) ou une commune du département qui n’est pas le chef-lieu. */
const piege = (cible: Prefecture, autre: string): [string, string] => {
  const commune = COMMUNES_INSEE.find((c) => c.name === autre);
  if (commune) {
    return [autre, `${autre} se trouve bien dans ce département, mais le chef-lieu officiel est ${cible.ville.name}.`];
  }
  const p = prefectureDe(autre);
  return [p.ville.name, pourquoi(p)];
};

/** Fait « département → préfecture » ; `autres` : numéros de départements ou noms de communes pièges. */
const ville = (num: string, autres: readonly string[]): Fait => {
  const p = prefectureDe(num);
  return {
    q: `Quelle est la préfecture du département « ${p.departement} » (${num}) ?`,
    a: p.ville.name,
    wrong: autres.map((o) => {
      const [label, why] = piege(p, o);
      return { label, why };
    }),
    gap: [`Le département « ${p.departement} » (${num}) a pour préfecture `, '.', ecritures(p.ville.name)],
    explain: pourquoi(p),
    ...source(p),
    ...chercher(p),
  };
};

const villeLibre = (num: string, autres: readonly [string, string], ...variantes: string[]): Libre => {
  const p = prefectureDe(num);
  return libre(
    `quelle est la préfecture du département « ${p.departement} » (${num}) ?`,
    [p.ville.name, ...variantes].flatMap((v) => ecritures(v)),
    autres.map((o) => piege(p, o)),
    source(p),
    { explain: pourquoi(p), ...chercher(p) },
  );
};

/** Niveau 5 : retrouver dans le texte le numéro du département, puis écrire sa préfecture. */
const envoi = (q: string, num: string, autres: readonly [string, string], ligne: number): Libre => {
  const p = prefectureDe(num);
  return libre(
    q,
    ecritures(p.ville.name),
    autres.map((o) => piege(p, o)),
    source(p),
    {
      explain: pourquoi(p),
      indice: 'Retrouve d’abord le nom qui va avec le numéro du département.',
      bulles: [
        `Relis la ligne ${ligne} et relève le numéro : ${num}.`,
        `Retrouve son nom, « ${p.departement} », puis cherche son chef-lieu.`,
      ],
    },
  );
};

/** Carte, niveau 3 : départements repérables (mer ou frontière). */
const CARTE_REPERABLES = ['29', '33', '31', '13', '06', '59', '67', '35', '44', '34', '66'];
/** Carte, niveau 4 : départements moins connus, absents du niveau 3. */
const CARTE_MOINS_CONNUS = ['63', '21', '25', '50', '23', '48', '09', '07', '04', '70', '85', '76', '51', '83'];

const cartePrefectures = (rng: Rng, level: Level): QuestionDraft | undefined => {
  if (level < 3) return undefined;
  const metro = zoneIds('france-departements');
  const numeros =
    level === 3 ? CARTE_REPERABLES : level === 4 ? CARTE_MOINS_CONNUS : [...CARTE_REPERABLES, ...CARTE_MOINS_CONNUS];
  const lieux = numeros
    .filter((z) => metro.includes(z))
    .map((zone) => ({ zone, cible: `le département dont la préfecture est ${prefectureDe(zone).ville.name}` }));
  const hint =
    level === 4
      ? 'Retrouve d’abord le nom du département, puis situe-le par rapport à ses voisins.'
      : 'Trouve d’abord le nom du département, puis sa place près d’une mer ou d’une frontière.';
  const question =
    level === 5
      ? deuxEtapes(rng, 'france-departements', {
          lieux,
          texte: (premier, second) =>
            `Une famille quitte ${premier}. Elle s’installe dans ${second}. Touche son arrivée.`,
          hint,
          arrivees: lieux.filter((l) => CARTE_MOINS_CONNUS.includes(l.zone)),
        })
      : toucher(
          rng,
          'france-departements',
          lieux,
          (l) => (level === 3 ? `Sur la carte, touche ${l.cible}.` : `Sans aide : touche ${l.cible}.`),
          hint,
        );
  return guider(
    question,
    'Retrouve le département de cette préfecture.',
    'Cherche sa place : regarde la mer et les pays voisins.',
  );
};

const CHEF_LIEU = 'La préfecture est installée au chef-lieu du département.';

const prefectures: Notion = {
  classe: '6e',
  id: 'g6-prefectures',
  title: 'Les préfectures',
  version: 3,
  guide: true,
  sens: [
    {
      type: 'metier',
      text: 'Le préfet représente l’État et le gouvernement dans chaque département français.',
      source: 'cnrtl-prefet',
      citation: "représentant l'État et le gouvernement dans chaque département français",
    },
  ],
  hint: 'La préfecture est au chef-lieu : ce n’est pas toujours la ville la plus connue.',
  memo: [
    'La **préfecture** est au **chef-lieu** du **département** : Bordeaux pour la Gironde.',
    'Le **préfet** y représente l’État et le gouvernement.',
    'Piège : dans le Finistère, la préfecture est Quimper, pas Brest.',
  ],
  faits: [
    {
      q: 'Où la préfecture d’un département est-elle installée ?',
      indice: 'Pense au centre administratif du département.',
      bulles: [
        'Pense à la ville qui administre, c’est-à-dire qui organise le département.',
        'Cherche le nom de cette ville principale, car la préfecture y est installée.',
      ],
      a: 'au chef-lieu du département',
      wrong: faux(
        ['dans la capitale de la France', 'Chaque département a son propre chef-lieu, pas forcément Paris.'],
        ['au bord de la mer', 'Beaucoup de départements n’ont pas de littoral.'],
        [
          'dans la ville la plus connue du département',
          'Pas toujours : le chef-lieu du Finistère est Quimper, pas Brest.',
        ],
      ),
      gap: ['La préfecture est installée au ', ' du département.', ['chef-lieu', 'chef lieu']],
      quote: CHEF_LIEU,
      explain: 'Le chef-lieu est le centre administratif : la préfecture s’y trouve.',
      src: 'academie-chef-lieu',
    },
    {
      q: 'Dans chaque département français, qui représente l’État et le gouvernement ?',
      indice: 'Cherche un haut fonctionnaire, pas un élu.',
      bulles: [
        'Distingue les élus et les fonctionnaires nommés.',
        'Cherche le fonctionnaire qui travaille à la préfecture et parle au nom de l’État.',
      ],
      a: 'le préfet',
      wrong: faux(
        ['le maire', 'Le maire dirige une commune.'],
        ['le professeur', 'Il enseigne : il ne représente pas le gouvernement dans le département.'],
        [
          'le président du conseil départemental',
          'Il dirige le conseil départemental, l’assemblée élue du département : le représentant de l’État est le préfet.',
        ],
      ),
      gap: ['Le haut fonctionnaire qui représente l’État dans le département est le ', '.', ['préfet', 'prefet']],
      quote: "représentant l'État et le gouvernement dans chaque département français",
      explain: 'Le préfet est un haut fonctionnaire nommé pour représenter l’État dans le département.',
      src: 'cnrtl-prefet',
    },
    ville('33', ['69', '59', '13']),
    ville('69', ['33', '31', '13']),
    ville('59', ['62', '67', '33']),
    ville('13', ['06', '34', '31']),
    ville('31', ['33', '34', '69']),
    ville('44', ['35', '49', '33']),
    ville('67', ['68', '57', '21']),
    ville('34', ['30', '11', '31']),
    ville('06', ['83', '13', '34']),
    ville('35', ['22', '44', '56']),
    ville('29', ['56', '35', 'Brest']),
  ],
  paires3: [
    ['Gironde (33)', 'Bordeaux'],
    ['Haute-Garonne (31)', 'Toulouse'],
    ['Loire-Atlantique (44)', 'Nantes'],
  ],
  paires5: [
    ['Finistère (29)', 'Quimper'],
    ['Manche (50)', 'Saint-Lô'],
    ['Vendée (85)', 'La Roche-sur-Yon'],
    ['Haute-Saône (70)', 'Vesoul'],
    ['Creuse (23)', 'Guéret'],
  ],
  libres: [
    villeLibre('29', ['Brest', '56']),
    villeLibre('76', ['Le Havre', '14']),
    villeLibre('51', ['Reims', '10']),
    villeLibre('83', ['06', '13']),
    villeLibre('50', ['14', '61']),
    villeLibre('85', ['44', '79']),
    villeLibre('70', ['25', '39']),
    villeLibre('23', ['87', '19']),
    villeLibre('09', ['31', '65']),
    villeLibre('48', ['12', '07']),
    villeLibre('04', ['05', '84'], 'Digne'),
    villeLibre('07', ['26', '48']),
  ],
  docs: [
    {
      title: 'Deux dossiers à envoyer',
      lines: [
        'Un premier dossier doit partir à la préfecture du département numéro 29.',
        'Un deuxième dossier est destiné à la préfecture du département numéro 76.',
        'Une employée précise : la ville la plus connue du département n’est pas toujours la bonne adresse.',
      ],
      qs: [],
      ecrire: [
        envoi('Écris la ville où il faut envoyer le premier dossier.', '29', ['Brest', '56'], 1),
        envoi('Écris la ville où il faut envoyer le deuxième dossier.', '76', ['Le Havre', '14'], 2),
      ],
    },
    {
      title: 'Deux étapes d’un voyage',
      lines: [
        'Une famille part de la préfecture du département numéro 31.',
        'Elle rejoint ensuite la préfecture du département numéro 34.',
      ],
      qs: [],
      ecrire: [
        envoi('Écris la ville d’où part la famille.', '31', ['34', '33'], 1),
        envoi('Écris la ville où arrive la famille.', '34', ['31', '30'], 2),
      ],
    },
  ],
  sources: ['cnrtl-prefecture', 'insee-cog-2025-departements'],
  carte: cartePrefectures,
};

// ——— Notion 2 : les continents et les océans ———

const G_CONTINENT = 'geoconfluences-continent';
const G_OCEAN = 'geoconfluences-ocean';

const Q_CONTINENT =
  'Un continent est, conformément à son étymologie (cum tenere, tenir ensemble), une immense étendue de terres émergées';
const Q_CINQ =
  'subdivisé traditionnellement, par convention, en cinq continents : l’Afrique, l’Amérique, l’Asie, l’Europe et l’Océanie';
const Q_ANTARCTIQUE =
  'exclut l’Antarctique, vaste ensemble de terres inhabitées, qui est cependant désormais également considéré comme un continent';
const Q_QUART = 'L’ensemble des terres émergées, soit un quart de la surface terrestre';
const Q_PENINSULE = 'l’Europe n’est en fait qu’une péninsule de l’Asie';
const Q_COUVRE = "L'Océan mondial couvre 70,8 % de la surface de la Terre";
const Q_TROIS =
  "Les trois plus vastes – l'océan Pacifique, l'océan Atlantique, l'océan Indien – ont des surfaces respectives de 180, 106 et 75 millions de km²";
const Q_ARCTIQUE = 'est le plus petit avec ses 14 millions de km²';
const Q_ISTHME = 'reliées une bande de terre très étroite, un isthme en Amérique centrale';

const cont = { quote: Q_CINQ, src: G_CONTINENT };
const oc = { quote: Q_TROIS, src: G_OCEAN };

const CONTINENTS = ['europe', 'asie', 'afrique', 'amerique-nord', 'amerique-sud', 'oceanie', 'antarctique'];
const OCEANS = ['atlantique', 'pacifique', 'indien', 'arctique'];

const guiderMonde = (q: QuestionDraft): QuestionDraft =>
  guider(q, 'Repère d’abord les grandes étendues d’eau.', 'Compare ensuite la place des terres autour d’elles.');

const carteMonde = (rng: Rng, level: Level): QuestionDraft => {
  const hint = 'Repère d’abord les océans, puis place les terres autour d’eux.';
  if (level <= 2) {
    const pool = level === 1 ? [...CONTINENTS.slice(0, 3), 'pacifique'] : rng.pick([CONTINENTS, OCEANS]);
    return guiderMonde(repereA(rng, 'monde', { pool, n: level === 1 ? 3 : 4, quoi: 'quel continent ou océan' }, hint));
  }
  const lieux = (zones: readonly string[]) => zones.map((zone) => ({ zone, cible: `la zone « ${nomZone(zone)} »` }));
  if (level === 5) {
    return guiderMonde(
      deuxEtapes(rng, 'monde', {
        lieux: lieux([...CONTINENTS, ...OCEANS]),
        texte: (premier, second) =>
          `Un reportage commence par ${premier}. Il finit par ${second}. Touche la zone de la fin.`,
        hint,
      }),
    );
  }
  return guiderMonde(
    toucher(
      rng,
      'monde',
      lieux(level === 3 ? CONTINENTS : [...CONTINENTS, ...OCEANS]),
      (l) => (level === 3 ? `Sur le planisphère, touche ${l.cible}.` : `Sans aide : touche ${l.cible}.`),
      hint,
    ),
  );
};

const continents: Notion = {
  classe: '6e',
  id: 'g6-continents-oceans',
  title: 'Continents et océans',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'En 1825, un livre de géographie appelait « grand Océan » l’océan Atlantique.',
      source: G_OCEAN,
      citation: 'un abrégé de géographie de 1825 appelle « grand Océan » ce qu’on appellerait aujourd’hui l’Atlantique',
    },
  ],
  hint: 'Distingue d’abord les terres et les eaux salées.',
  memo: [
    'Un **continent** est une immense étendue de terres ; l’**Océan mondial** couvre 70,8 % du globe.',
    'Continents : Afrique, Amérique (Nord et Sud sur la carte), Asie, Europe, Océanie, Antarctique.',
    'Cinq océans : Pacifique, Atlantique, Indien, Arctique et Antarctique (non dessiné sur la carte).',
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’un continent ?',
      indice: 'Pense à ce qui dépasse de l’eau.',
      bulles: [
        'Regarde un planisphère et distingue la terre et l’eau.',
        'Repère la taille : un continent est bien plus grand qu’une île.',
      ],
      a: 'une immense étendue de terres émergées',
      wrong: faux(
        ['une vaste étendue d’eau salée', 'L’eau salée forme l’océan.'],
        ['une grande agglomération', 'Une agglomération est un espace urbain.'],
        ['une petite île isolée', 'Le continent se distingue des îles, isolées par la mer.'],
      ),
      gap: ['Un continent est une immense étendue de terres ', '.', ['émergées', 'emergees']],
      quote: Q_CONTINENT,
      explain: 'Les terres émergées dépassent de l’eau.',
      src: G_CONTINENT,
    },
    {
      q: 'Quelle part de la surface terrestre l’Océan mondial couvre-t-il ?',
      indice: 'Regarde le globe : l’eau ou la terre domine-t-elle ?',
      bulles: [
        'Observe un globe : le bleu occupe bien plus que la moitié.',
        'Écarte la totalité, car il reste les continents et les îles.',
      ],
      a: '70,8 %',
      wrong: faux(
        ['un quart', 'Un quart, c’est environ la part des terres émergées.'],
        ['10 %', 'C’est beaucoup trop peu : l’Océan domine la surface.'],
        ['la totalité', 'Il reste les terres émergées.'],
      ),
      gap: ['L’Océan mondial couvre ', ' % de la surface de la Terre.', ['70,8', '70.8', '71']],
      quote: Q_COUVRE,
      explain: 'Les terres émergées occupent le reste de la surface.',
      src: G_OCEAN,
    },
    {
      q: 'Quel est l’océan le plus vaste ?',
      indice: 'Il sépare l’Asie et l’Amérique.',
      bulles: [
        'Observe le planisphère et compare les étendues bleues.',
        'Cherche l’océan situé entre l’Asie et l’Amérique.',
      ],
      a: 'l’océan Pacifique',
      wrong: faux(
        ['l’océan Atlantique', 'Il mesure 106 millions de km², moins que le Pacifique.'],
        ['l’océan Arctique', 'C’est le plus petit.'],
        ['l’océan Indien', 'Il mesure 75 millions de km².'],
      ),
      gap: ['Le plus vaste océan est l’océan ', '.', ['Pacifique']],
      explain: 'Le Pacifique mesure 180 millions de km².',
      ...oc,
    },
    {
      q: 'Quel océan, au nord, est le plus petit ?',
      indice: 'Regarde tout en haut du planisphère.',
      bulles: [
        'Regarde tout en haut du planisphère, autour du pôle Nord.',
        'Distingue-le du continent situé tout en bas, au pôle Sud.',
      ],
      a: 'l’océan Arctique',
      wrong: faux(
        ['l’océan Indien', 'Il est plus grand : 75 millions de km².'],
        ['l’océan Atlantique', 'Il est le deuxième par sa taille.'],
        ['l’océan Pacifique', 'C’est au contraire le plus vaste.'],
      ),
      gap: ['Le plus petit océan est l’océan ', '.', ['Arctique']],
      quote: Q_ARCTIQUE,
      explain: 'L’océan Arctique couvre 14 millions de km².',
      src: G_OCEAN,
    },
    {
      q: 'Quel ensemble de terres, au sud, est désormais aussi considéré comme un continent ?',
      indice: 'Il est tout en bas du planisphère et très froid.',
      bulles: [
        'Regarde tout en bas du planisphère, autour du pôle Sud.',
        'Distingue son nom de celui de l’océan du pôle Nord.',
      ],
      a: 'l’Antarctique',
      wrong: faux(
        ['l’Arctique', 'L’Arctique est un océan, au nord.'],
        ['l’océan Indien', 'C’est de l’eau salée.'],
        ['la Méditerranée', 'C’est une mer.'],
      ),
      gap: ['Le continent inhabité du grand sud est l’', '.', ['Antarctique']],
      quote: Q_ANTARCTIQUE,
      explain: 'La liste traditionnelle des cinq continents, centrée sur l’espace habité, le laissait de côté.',
      src: G_CONTINENT,
    },
    {
      q: 'L’Europe forme une péninsule, une avancée de terre, de quel continent ?',
      indice: 'Cherche le continent qui touche l’Europe à l’est.',
      bulles: [
        'Observe l’Europe sur le planisphère : la mer l’entoure de trois côtés.',
        'Regarde à l’est et trouve le grand continent auquel elle est attachée.',
      ],
      a: 'l’Asie',
      wrong: faux(
        ['l’Afrique', 'La ressource rattache l’Europe, comme péninsule, à un autre continent.'],
        ['l’Océanie', 'L’Océanie est loin de l’Europe.'],
        ['l’Amérique', 'L’Europe ne forme pas une péninsule de l’Amérique.'],
      ),
      gap: ['L’Europe est une péninsule de l’', '.', ['Asie']],
      quote: Q_PENINSULE,
      explain: 'Europe et Asie forment un même bloc de terres.',
      src: G_CONTINENT,
    },
  ],
  paires3: [
    ['Continent', 'immense étendue de terres émergées'],
    ['Océan mondial', 'couvre 70,8 % de la Terre'],
    ['Pacifique', 'le plus vaste océan'],
  ],
  paires5: [
    ['Pacifique', '180 millions de km²'],
    ['Atlantique', '106 millions de km²'],
    ['Indien', '75 millions de km²'],
    ['Arctique', '14 millions de km²'],
    ['Antarctique', 'continent inhabité du grand sud'],
  ],
  ordre: ['Pacifique', 'Atlantique', 'Indien', 'Arctique'],
  consigne: {
    prompt: 'Classe ces océans du plus vaste au plus petit.',
    hint: 'Le premier borde à la fois l’Asie et l’Amérique.',
    why: 'Pacifique 180, Atlantique 106, Indien 75, puis Arctique 14 millions de km².',
    bulles: [
      'Compare les tailles sur le planisphère et commence par le plus vaste.',
      'Retiens l’ordre : Pacifique, Atlantique, Indien, puis Arctique.',
    ],
    fin: 'Retiens le premier de la liste :',
    quote: Q_TROIS,
    src: G_OCEAN,
  },
  libres: [
    libre(
      'quel est le plus vaste des océans ?',
      noms('Pacifique', 'océan ', 'l’océan ', 'le '),
      [
        ['Atlantique', 'L’Atlantique est le deuxième.'],
        ['Indien', 'L’océan Indien est le troisième.'],
      ],
      oc,
      {
        explain: 'Le Pacifique couvre 180 millions de km².',
        indice: 'Il sépare l’Asie et l’Amérique.',
        bulles: [
          'Observe le planisphère et compare les étendues bleues.',
          'Cherche l’océan situé entre l’Asie et l’Amérique.',
        ],
      },
    ),
    libre(
      'quel est le deuxième océan par sa surface ?',
      noms('Atlantique', 'océan ', 'l’océan ', 'l’'),
      [
        ['Pacifique', 'Le Pacifique est le premier.'],
        ['Indien', 'L’océan Indien vient en troisième.'],
      ],
      oc,
      {
        explain: 'L’Atlantique couvre 106 millions de km².',
        indice: 'Il sépare l’Europe et l’Amérique.',
        bulles: ['Écarte d’abord le plus vaste océan.', 'Cherche ensuite celui qui sépare l’Europe et l’Amérique.'],
      },
    ),
    libre(
      'quel océan couvre environ 75 millions de km² ?',
      noms('Indien', 'océan ', 'l’océan ', 'l’'),
      [
        ['Atlantique', 'L’Atlantique couvre 106 millions de km².'],
        ['Arctique', 'L’Arctique est bien plus petit.'],
      ],
      oc,
      {
        explain: 'C’est l’océan Indien.',
        indice: 'C’est le troisième par la taille.',
        bulles: [
          'Range les océans du plus vaste au plus petit.',
          'Prends le troisième, après le Pacifique et l’Atlantique.',
        ],
      },
    ),
    libre(
      'quel est le plus petit océan, situé au nord ?',
      noms('Arctique', 'océan ', 'l’océan ', 'l’'),
      [
        ['Antarctique', 'L’Antarctique est au sud : on le considère comme un continent.'],
        ['Indien', 'L’océan Indien couvre 75 millions de km² : il est bien plus grand.'],
      ],
      { quote: Q_ARCTIQUE, src: G_OCEAN },
      {
        explain: 'L’Arctique est le plus petit.',
        indice: 'Regarde tout en haut du planisphère.',
        bulles: [
          'Regarde tout en haut du planisphère, autour du pôle Nord.',
          'Distingue son nom de celui du continent du pôle Sud.',
        ],
      },
    ),
    libre(
      'quel continent de terres inhabitées est exclu de la liste traditionnelle des cinq ?',
      noms('Antarctique', 'l’'),
      [
        ['Arctique', 'L’Arctique est un océan.'],
        ['Océanie', 'L’Océanie fait partie de la liste traditionnelle.'],
      ],
      { quote: Q_ANTARCTIQUE, src: G_CONTINENT },
      {
        explain: 'Il s’agit de l’Antarctique.',
        indice: 'Il est très froid, au grand sud.',
        bulles: [
          'Pense à la liste traditionnelle : elle compte les terres habitées.',
          'Cherche ensuite la grande terre froide du pôle Sud.',
        ],
      },
    ),
    libre(
      'comment appelle-t-on la bande de terre très étroite qui relie les deux Amériques ?',
      ['isthme', 'un isthme', 'l’isthme'],
      [
        ['détroit', 'Un détroit est un passage d’eau, pas de terre.'],
        ['delta', 'Un delta est une embouchure de fleuve.'],
      ],
      { quote: Q_ISTHME, src: G_CONTINENT },
      {
        explain: 'Un isthme relie deux ensembles de terres.',
        indice: 'Son nom commence par « is ».',
        bulles: [
          'Observe l’Amérique centrale : la terre y devient très mince.',
          'Distingue ce passage de terre d’un détroit, qui est un passage d’eau.',
        ],
      },
    ),
  ],
  docs: [
    {
      title: 'Carnet de bord d’une navigatrice',
      lines: [
        'Le bateau quitte l’Europe et traverse l’océan qui la sépare de l’Amérique.',
        'Après l’Amérique, la navigatrice entre dans le plus vaste océan de la planète.',
        'Elle note : « Les terres émergées ne couvrent qu’une petite partie du globe. »',
      ],
      ecrire: [
        libre(
          'Écris le nom de l’océan où la navigatrice entre à la deuxième ligne.',
          noms('Pacifique', 'océan ', 'l’océan ', 'le '),
          [
            ['Atlantique', 'C’est l’océan traversé au départ, entre l’Europe et l’Amérique.'],
            ['Indien', 'L’océan Indien n’est pas le plus vaste.'],
          ],
          oc,
          {
            explain: 'Le plus vaste océan est le Pacifique.',
            indice: 'Relis la deuxième ligne : un mot décrit sa taille.',
            bulles: [
              'Relis la deuxième ligne et repère les mots « le plus vaste ».',
              'Cherche l’océan qui a la plus grande surface.',
            ],
          },
        ),
        libre(
          'Écris la part de la surface terrestre occupée environ par les terres émergées.',
          [
            'un quart',
            'le quart',
            'quart',
            '1/4',
            'environ un quart',
            '25 %',
            '25',
            '29,2 %',
            '29,2',
            '29 %',
            '29',
            '30 %',
            '30',
          ],
          [
            ['trois quarts', 'C’est environ la part de l’eau, pas celle des terres.'],
            ['70,8 %', 'C’est la part couverte par l’Océan mondial.'],
          ],
          { quote: Q_QUART, src: G_CONTINENT },
          {
            explain: 'Les terres émergées couvrent environ un quart de la surface terrestre.',
            indice: 'Pense à la place du bleu sur un globe.',
            bulles: [
              'Observe un globe : les océans occupent la plus grande place.',
              'Compare avec les terres, qui en occupent bien moins que la moitié.',
            ],
          },
        ),
      ],
      qs: [],
    },
    {
      title: 'Les cinq anneaux',
      lines: [
        'Devant le drapeau olympique, un élève compte cinq anneaux.',
        'Il lit que la liste traditionnelle compte aussi cinq continents habités.',
        'Une camarade ajoute : « Il manque pourtant des terres très froides, au grand sud. »',
      ],
      ecrire: [
        libre(
          'Écris le nom des terres dont parle la camarade.',
          noms('Antarctique', 'l’'),
          [
            ['Arctique', 'L’Arctique est un océan, situé au nord.'],
            ['Océanie', 'L’Océanie figure déjà dans la liste.'],
          ],
          { quote: Q_ANTARCTIQUE, src: G_CONTINENT },
          {
            explain: 'La liste traditionnelle exclut l’Antarctique.',
            indice: 'Relis la dernière ligne : « très froides » et « grand sud ».',
            bulles: [
              'Relis la dernière ligne et repère les mots « grand sud ».',
              'Cherche la grande terre froide absente de la liste traditionnelle.',
            ],
          },
        ),
        libre(
          'La liste de l’élève cite l’Afrique, l’Amérique, l’Asie et l’Europe. Écris le cinquième nom.',
          noms('Océanie', 'l’'),
          [
            ['Antarctique', 'Il est exclu de la liste traditionnelle.'],
            ['Pacifique', 'C’est un océan.'],
          ],
          cont,
          {
            explain: 'La liste cite l’Afrique, l’Amérique, l’Asie, l’Europe et l’Océanie.',
            indice: 'Pense aux terres habitées situées dans le Pacifique.',
            bulles: [
              'Compare la liste de la consigne avec les terres du planisphère.',
              'Cherche les terres habitées qui n’y figurent pas encore.',
            ],
          },
        ),
      ],
      qs: [],
    },
  ],
  sources: [G_CONTINENT, G_OCEAN],
  carte: carteMonde,
};

// ——— Notion 3 : grands fleuves et chaînes de montagnes ———

const G_FLEUVE = 'geoconfluences-fleuve-riviere';
const G_CONFLUENCE = 'geoconfluences-confluence';
const G_DELTA = 'geoconfluences-delta';
const G_HIMALAYA = 'geoconfluences-himalaya';
const G_GANGE = 'geoconfluences-gange';
const G_YANGZI = 'geoconfluences-yangzi';
const G_LITHIUM = 'geoconfluences-lithium';
const G_AMAZONIE = 'geoconfluences-amazonie';

const F_FLEUVE = {
  quote: 'Un fleuve est un cours d’eau dont l’exutoire est la mer ou l’océan.',
  src: G_FLEUVE,
};
const F_AFFLUENT = {
  quote:
    'Une rivière, elle, se jette dans un fleuve ou dans une autre rivière. On dit qu’elle est l’affluent de ce cours d’eau.',
  src: G_FLEUVE,
};
const F_CONFLUENT = { quote: 'Le point de rencontre s’appelle un confluent ou une confluence.', src: G_FLEUVE };
const F_BASSIN = {
  quote: 'L’ensemble formé par un fleuve et tous ses affluents s’appelle un bassin versant.',
  src: G_FLEUVE,
};
const F_DELTA = { quote: 'le fleuve se sépare alors en plusieurs bras', src: G_DELTA };
const F_NIL = { quote: 'comme ceux du Nil (Égypte), du Yangzi ou de la Rivière des Perles (Chine)', src: G_DELTA };
const F_MISSISSIPPI = { quote: 'comme ceux du Mississippi (États-Unis) ou du Mékong (Vietnam)', src: G_DELTA };
const F_AMAZONE = { quote: 'le fleuve Amazone ayant le bassin versant le plus important au monde', src: G_AMAZONIE };
const F_DANUBE = { quote: 'Belgrade (confluence du Danube et de la Save)', src: G_CONFLUENCE };
const F_YANGZI = {
  quote: 'est un fleuve chinois, le troisième du monde par sa longueur (6 300 km)',
  src: G_YANGZI,
};
const F_GANGE = {
  quote:
    'il court sur 2 500 km entre sa source au glacier de Gangotri (Uttarkhand) et le delta situé surtout au Bangladesh',
  src: G_GANGE,
};
const F_HIMALAYA = { quote: 'est la plus haute chaîne de montagne au monde', src: G_HIMALAYA };
const F_EVEREST = { quote: 'est le point culminant de la terre avec 8 849 m', src: G_HIMALAYA };
const F_ANDES = {
  quote:
    'dans l’Altiplano de la Cordillère des Andes, principalement au Chili (premier producteur mondial), en Argentine et en Bolivie',
  src: G_LITHIUM,
};
const F_ROCHEUSES = {
  quote: 'la très longue chaîne montagneuse située dans la partie occidentale des États-Unis et du Canada',
  src: 'academie-rocheux',
};
const F_ALPES = { quote: "Nom de la chaîne de montagnes qui sépare la France de l'Italie.", src: 'cnrtl-alpes' };
const F_CHAINE = {
  quote: 'Suite ininterrompue de montagnes généralement élevées caractérisées par une structure commune',
  src: 'cnrtl-chaine',
};

/** Fleuves du planisphère interrogés sur la carte. */
const FLEUVES = ['nil', 'amazone', 'mississippi', 'danube'];

const guiderFleuves = (q: QuestionDraft): QuestionDraft =>
  guider(q, 'Cherche d’abord le continent du fleuve.', 'Suis ensuite les fleuves de ce continent.');

const carteFleuves = (rng: Rng, level: Level): QuestionDraft => {
  const hint = 'Cherche sur quel continent coule le fleuve avant de suivre son tracé.';
  if (level <= 2) {
    return guiderFleuves(repereA(rng, 'monde', { pool: FLEUVES, n: level === 1 ? 3 : 4, quoi: 'quel fleuve' }, hint));
  }
  const indices: Record<string, string> = {
    nil: 'le fleuve dont le delta se trouve en Égypte',
    amazone: 'le fleuve au plus grand bassin versant du monde',
    mississippi: 'le fleuve dont le delta se trouve aux États-Unis',
    danube: 'le fleuve qui reçoit la Save à Belgrade',
  };
  const lieux = FLEUVES.map((zone) => ({
    zone,
    cible: level === 3 ? `le fleuve « ${nomZone(zone)} »` : (indices[zone] ?? ''),
  }));
  if (level === 5) {
    return guiderFleuves(
      deuxEtapes(rng, 'monde', {
        lieux,
        texte: (premier, second) =>
          `Une équipe étudie ${premier}. Puis elle étudie ${second}. Touche ce second fleuve.`,
        hint,
      }),
    );
  }
  return guiderFleuves(
    toucher(
      rng,
      'monde',
      lieux,
      (l) => (level === 3 ? `Sur le planisphère, touche ${l.cible}.` : `Sans aide : touche ${l.cible}.`),
      hint,
    ),
  );
};

const fleuves: Notion = {
  classe: '6e',
  id: 'g6-fleuves-montagnes',
  title: 'Grands fleuves et chaînes de montagnes',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'En sanskrit, « Himalaya » veut dire « demeure des neiges ».',
      source: G_HIMALAYA,
      citation: 'L‘Himalaya (en sanskrit : « demeure des neiges »)',
    },
  ],
  hint: 'Distingue le cours d’eau (il coule vers la mer) et le relief (une suite de sommets).',
  memo: [
    'Un **fleuve** va à la mer ; avec ses **affluents** (rejoints au **confluent**), il forme un **bassin versant**.',
    'Grands fleuves : Amazone (plus grand bassin), Nil (Égypte), Mississippi, Yangzi, Gange, Danube.',
    'Une **chaîne de montagnes** est une suite de sommets : Himalaya (la plus haute), Andes, Rocheuses, Alpes.',
  ],
  faits: [
    {
      q: 'Qu’est-ce qui distingue un fleuve d’une rivière ?',
      indice: 'Regarde où se termine le cours d’eau.',
      bulles: ['Suis le cours d’eau jusqu’à sa fin.', 'Regarde où il se jette : la longueur ne compte pas.'],
      a: 'un fleuve se jette dans la mer ou l’océan',
      wrong: faux(
        ['un fleuve se jette dans une rivière', 'C’est la rivière qui se jette dans un fleuve ou une autre rivière.'],
        ['un fleuve est toujours plus long', 'La longueur ne décide pas : regarde où le cours d’eau se jette.'],
        ['un fleuve naît toujours en montagne', 'Le lieu de naissance ne décide pas : regarde où il se jette.'],
      ),
      gap: ['Un fleuve est un cours d’eau qui se jette dans la ', ' ou l’océan.', ['mer']],
      explain: 'L’exutoire est l’endroit où l’eau sort du bassin : pour un fleuve, la mer ou l’océan.',
      ...F_FLEUVE,
    },
    {
      q: 'Comment appelle-t-on une rivière qui se jette dans un autre cours d’eau ?',
      indice: 'Son nom commence par « af ».',
      bulles: [
        'Imagine deux cours d’eau qui se rejoignent, comme deux chemins.',
        'Cherche le nom de celui qui apporte son eau à l’autre.',
      ],
      a: 'un affluent',
      wrong: faux(
        ['un delta', 'Un delta est une forme d’embouchure.'],
        ['un massif', 'Un massif est un relief.'],
        ['un continent', 'Un continent est une étendue de terres.'],
      ),
      gap: ['La rivière qui rejoint un autre cours d’eau est son ', '.', ['affluent']],
      explain: 'L’affluent apporte son eau au cours d’eau qu’il rejoint.',
      ...F_AFFLUENT,
    },
    {
      q: 'Comment appelle-t-on l’ensemble formé par un fleuve et tous ses affluents ?',
      indice: 'Pense à une grande cuvette qui rassemble l’eau.',
      bulles: [
        'Imagine toutes les rivières qui amènent leur eau au même fleuve.',
        'Cherche le nom de cet ensemble, qui verse son eau au même endroit.',
      ],
      a: 'un bassin versant',
      wrong: faux(
        ['une chaîne de montagnes', 'Une chaîne est une suite de montagnes.'],
        ['un planisphère', 'Un planisphère est une carte.'],
        ['un estuaire', 'Un estuaire est une embouchure.'],
      ),
      gap: ['Un fleuve et tous ses affluents forment un ', ' versant.', ['bassin']],
      explain: 'Toute l’eau de cet ensemble rejoint le même point de sortie.',
      ...F_BASSIN,
    },
    {
      q: 'Quel fleuve a le bassin versant le plus important au monde ?',
      indice: 'Il coule en Amérique du Sud.',
      bulles: [
        'Cherche le fleuve qui rassemble l’eau du plus grand territoire.',
        'Regarde l’Amérique du Sud : un immense réseau de rivières l’alimente.',
      ],
      a: 'l’Amazone',
      wrong: faux(
        ['le Danube', 'Le Danube est un fleuve d’Europe : son bassin n’est pas le plus grand.'],
        ['le Gange', 'Le Gange est le plus grand cours d’eau sud-asiatique, pas le plus grand bassin.'],
        ['le Nil', 'Le Nil est un grand fleuve d’Afrique, mais son bassin n’est pas le plus grand.'],
      ),
      gap: ['Le fleuve au bassin versant le plus grand du monde est l’', '.', ['Amazone']],
      explain: 'La ressource cite son bassin comme le plus important de la planète.',
      ...F_AMAZONE,
    },
    {
      q: 'Dans quel pays se trouve le delta du Nil ?',
      indice: 'Le Nil se jette dans la Méditerranée, en Afrique.',
      bulles: [
        'Suis le Nil sur le planisphère, vers le nord.',
        'Regarde le pays d’Afrique où il rejoint la mer Méditerranée.',
      ],
      a: 'en Égypte',
      wrong: faux(
        ['aux États-Unis', 'C’est le delta du Mississippi qui est aux États-Unis.'],
        ['en Chine', 'Le delta du Yangzi est en Chine.'],
        ['au Vietnam', 'Le delta du Mékong est au Vietnam.'],
      ),
      gap: ['Le delta du Nil se trouve en ', '.', ['Égypte', 'Egypte']],
      explain: 'La ressource cite le delta du Nil en Égypte.',
      ...F_NIL,
    },
    {
      q: 'Quel fleuve a son delta aux États-Unis ?',
      indice: 'Il coule en Amérique du Nord.',
      bulles: ['Place-toi en Amérique du Nord sur le planisphère.', 'Écarte les fleuves d’Afrique et d’Asie.'],
      a: 'le Mississippi',
      wrong: faux(
        ['le Nil', 'Le delta du Nil est en Égypte.'],
        ['le Mékong', 'Le delta du Mékong est au Vietnam.'],
        ['le Yangzi', 'Le Yangzi coule en Chine.'],
      ),
      gap: ['Le fleuve dont le delta est aux États-Unis est le ', '.', ['Mississippi']],
      explain: 'La ressource associe le Mississippi aux États-Unis.',
      ...F_MISSISSIPPI,
    },
    {
      q: 'Où le delta du Gange se trouve-t-il surtout ?',
      indice: 'Pense à un pays d’Asie voisin de l’Inde.',
      bulles: ['Suis le Gange jusqu’à la mer.', 'Cherche le pays voisin de l’Inde où il termine sa course.'],
      a: 'au Bangladesh',
      wrong: faux(
        ['en Égypte', 'En Égypte se trouve le delta du Nil.'],
        ['au Vietnam', 'Au Vietnam se trouve le delta du Mékong.'],
        ['aux États-Unis', 'Aux États-Unis se trouve le delta du Mississippi.'],
      ),
      gap: ['Le Gange a son delta surtout au ', '.', ['Bangladesh']],
      explain: 'Le Gange court sur 2 500 km avant ce delta.',
      ...F_GANGE,
    },
    {
      q: 'Quelle est la plus haute chaîne de montagnes du monde ?',
      indice: 'Elle se trouve en Asie.',
      bulles: [
        'Cherche la chaîne qui porte le sommet le plus élevé du globe.',
        'Regarde en Asie, là où se dresse l’Everest.',
      ],
      a: 'l’Himalaya',
      wrong: faux(
        ['les Alpes', 'Les Alpes séparent la France de l’Italie : elles sont moins hautes.'],
        ['les Rocheuses', 'Les Rocheuses sont en Amérique du Nord : elles sont moins hautes.'],
        ['les Andes', 'Les Andes sont très longues, mais l’Himalaya est plus haut.'],
      ),
      gap: ['La plus haute chaîne de montagnes du monde est l’', '.', ['Himalaya']],
      explain: 'Elle porte le sommet le plus élevé, l’Everest (8 849 m).',
      ...F_HIMALAYA,
    },
    {
      q: 'Quelle chaîne de montagnes sépare la France de l’Italie ?',
      indice: 'Le mont Blanc en fait partie.',
      bulles: [
        'Regarde la frontière entre la France et l’Italie.',
        'Cherche la chaîne européenne où se dresse le mont Blanc.',
      ],
      a: 'les Alpes',
      wrong: faux(
        ['l’Himalaya', 'L’Himalaya est en Asie.'],
        ['les Andes', 'Les Andes sont en Amérique du Sud.'],
        ['les Rocheuses', 'Les Rocheuses sont en Amérique du Nord.'],
      ),
      gap: ['La chaîne qui sépare la France de l’Italie : les ', '.', ['Alpes']],
      explain: 'Les Alpes forment cette limite entre les deux pays.',
      ...F_ALPES,
    },
    {
      q: 'Quelle cordillère s’étend notamment au Chili, en Argentine et en Bolivie ?',
      indice: 'Ces trois pays sont en Amérique du Sud.',
      bulles: [
        'Place le Chili, l’Argentine et la Bolivie en Amérique du Sud.',
        'Cherche la longue chaîne qui suit l’ouest de ce continent.',
      ],
      a: 'les Andes',
      wrong: faux(
        ['les Alpes', 'Les Alpes séparent la France de l’Italie.'],
        ['l’Himalaya', 'L’Himalaya est la plus haute chaîne du monde, en Asie.'],
        ['les Rocheuses', 'Les Rocheuses sont dans l’ouest des États-Unis et du Canada.'],
      ),
      gap: ['La Cordillère des ', ' s’étend notamment au Chili et en Bolivie.', ['Andes']],
      explain: 'La Cordillère des Andes est en Amérique du Sud.',
      ...F_ANDES,
    },
  ],
  paires3: [
    ['Himalaya', 'la plus haute chaîne'],
    ['Alpes', 'entre la France et l’Italie'],
    ['Amazone', 'plus grand bassin versant'],
  ],
  paires5: [
    ['Nil', 'delta en Égypte'],
    ['Mississippi', 'delta aux États-Unis'],
    ['Gange', 'delta surtout au Bangladesh'],
    ['Rocheuses', 'ouest des États-Unis et du Canada'],
    ['Andes', 'Chili, Argentine, Bolivie'],
  ],
  libres: [
    libre(
      'comment s’appelle l’endroit où deux cours d’eau se rencontrent ?',
      ['confluent', 'un confluent', 'le confluent', 'confluence', 'une confluence', 'la confluence'],
      [
        ['affluent', 'L’affluent est le cours d’eau qui rejoint l’autre, pas le lieu de rencontre.'],
        ['delta', 'Un delta est une embouchure en plusieurs bras.'],
      ],
      F_CONFLUENT,
      {
        explain: 'C’est le confluent, ou confluence.',
        indice: 'Son nom commence par « con ».',
        bulles: [
          'Imagine deux rivières qui se rejoignent.',
          'Cherche le nom du lieu, et non celui de la rivière qui arrive.',
        ],
      },
    ),
    libre(
      'comment appelle-t-on une embouchure où le fleuve se sépare en plusieurs bras ?',
      ['delta', 'un delta', 'le delta'],
      [
        ['estuaire', 'Un estuaire s’ouvre largement : le fleuve ne se divise pas en bras.'],
        ['confluent', 'Un confluent réunit deux cours d’eau.'],
      ],
      F_DELTA,
      {
        explain: 'C’est un delta.',
        indice: 'Son nom commence par la lettre « d ».',
        bulles: [
          'Imagine le fleuve qui se divise juste avant la mer.',
          'Pense à la fin du Nil, découpée en plusieurs bras.',
        ],
      },
    ),
    libre(
      'quel est le point culminant de la Terre, dans l’Himalaya ?',
      ['Everest', 'l’Everest', 'mont Everest', 'le mont Everest'],
      [
        ['mont Blanc', 'Le mont Blanc est dans les Alpes.'],
        ['Himalaya', 'L’Himalaya est la chaîne ; on demande son plus haut sommet.'],
      ],
      F_EVEREST,
      {
        explain: 'L’Everest culmine à 8 849 m.',
        indice: 'Ce sommet dépasse 8 800 m.',
        bulles: ['Cherche un seul sommet, pas le nom de la chaîne.', 'Pense au plus haut de tous, à 8 849 m.'],
      },
    ),
    libre(
      'comment appelle-t-on l’endroit où un fleuve rejoint la mer ou l’océan ?',
      ['embouchure', 'l’embouchure', 'une embouchure'],
      [
        ['source', 'La source est le début du cours d’eau.'],
        ['affluent', 'Un affluent est une rivière qui rejoint un cours d’eau.'],
      ],
      { quote: 'On parle aussi d’embouchure pour l’endroit ou le fleuve rejoint l’océan.', src: G_FLEUVE },
      {
        explain: 'L’embouchure est le lieu où le fleuve rejoint l’océan.',
        indice: 'Pense au mot « bouche ».',
        bulles: [
          'Suis le fleuve jusqu’au bout, là où il entre dans la mer.',
          'Distingue cette fin de son début, appelé la source.',
        ],
      },
    ),
    libre(
      'quel fleuve chinois est le troisième du monde par sa longueur ?',
      [
        'Yangzi',
        'Yangzi Jiang',
        'Yangtsé',
        'Yangtse',
        'Yang Tsé',
        'Yang Tse',
        'Yang-Tsé',
        'Yang-Tse',
        'Yang-Tsé-Kiang',
        'Yang-Tse-Kiang',
        'Yang Tsé Kiang',
        'Yang Tse Kiang',
        'Yangtze',
        'Chang Jiang',
        'fleuve Bleu',
      ].flatMap((n) => [n, `le ${n}`]),
      [
        ['Gange', 'Le Gange coule en Inde et au Bangladesh.'],
        ['Mékong', 'Le delta du Mékong est au Vietnam.'],
      ],
      F_YANGZI,
      {
        explain: 'Le Yangzi mesure 6 300 km.',
        indice: 'Son delta se trouve en Chine.',
        bulles: ['Garde seulement les fleuves qui coulent en Chine.', 'Cherche celui qui mesure 6 300 km.'],
      },
    ),
    libre(
      'quelle chaîne de montagnes très longue est située dans l’ouest des États-Unis et du Canada ?',
      ['Rocheuses', 'les Rocheuses', 'montagnes Rocheuses', 'les montagnes Rocheuses'],
      [
        ['Andes', 'Les Andes sont en Amérique du Sud.'],
        ['Alpes', 'Les Alpes sont en Europe.'],
      ],
      F_ROCHEUSES,
      {
        explain: 'Ce sont les montagnes Rocheuses.',
        indice: 'Son nom évoque des rochers.',
        bulles: ['Place-toi à l’ouest de l’Amérique du Nord.', 'Distingue-la de la longue chaîne d’Amérique du Sud.'],
      },
    ),
    libre(
      'quel fleuve reçoit la Save à Belgrade ?',
      ['Danube', 'le Danube'],
      [
        ['Nil', 'Le Nil coule en Afrique.'],
        ['Rhône', 'Le Rhône reçoit la Saône à Lyon, pas la Save.'],
      ],
      F_DANUBE,
      {
        explain: 'La confluence de Belgrade réunit le Danube et la Save.',
        indice: 'C’est un grand fleuve d’Europe.',
        bulles: [
          'Place Belgrade dans le sud-est de l’Europe.',
          'Cherche le grand fleuve européen qui traverse cette ville.',
        ],
      },
    ),
  ],
  docs: [
    {
      title: 'L’expédition fluviale',
      lines: [
        'Une équipe étudie un fleuve qui reçoit de très nombreuses rivières.',
        'À l’embouchure, le fleuve se divise en plusieurs bras sur une plaine.',
        'Le carnet précise que ce delta est en Égypte.',
      ],
      qs: [],
      ecrire: [
        libre(
          'Écris le nom du fleuve dont parle le carnet.',
          ['Nil', 'le Nil'],
          [
            ['Mississippi', 'Le delta du Mississippi est aux États-Unis.'],
            ['Yangzi', 'Le delta du Yangzi est en Chine.'],
          ],
          F_NIL,
          {
            explain: 'Le delta cité en Égypte est celui du Nil.',
            indice: 'Relis la dernière ligne : elle nomme un pays.',
            bulles: [
              'Relis la dernière ligne et repère le pays du delta.',
              'Cherche le grand fleuve qui traverse ce pays.',
            ],
          },
        ),
        libre(
          'Écris comment on appelle les rivières qui rejoignent ce fleuve.',
          ['affluents', 'des affluents', 'les affluents', 'affluent'],
          [
            ['deltas', 'Un delta est la forme de l’embouchure.'],
            ['confluents', 'Le confluent est le lieu de rencontre, pas la rivière.'],
          ],
          F_AFFLUENT,
          {
            explain: 'Une rivière qui rejoint un cours d’eau en est l’affluent.',
            indice: 'Distingue la rivière et le lieu de rencontre.',
            bulles: [
              'Relis la première ligne : des rivières rejoignent le fleuve.',
              'Cherche le nom d’une rivière qui apporte son eau à une autre.',
            ],
          },
        ),
      ],
    },
    {
      title: 'Les projets d’une alpiniste',
      lines: [
        'Une alpiniste rêve d’abord de la chaîne qui sépare la France de l’Italie.',
        'Puis elle veut gravir le point culminant de la Terre.',
      ],
      qs: [],
      ecrire: [
        libre(
          'Écris le nom de la première chaîne dont elle rêve.',
          ['Alpes', 'les Alpes'],
          [
            ['Himalaya', 'L’Himalaya concerne sa deuxième étape.'],
            ['Andes', 'Les Andes sont en Amérique du Sud.'],
          ],
          F_ALPES,
          {
            explain: 'Les Alpes séparent la France de l’Italie.',
            indice: 'Le mont Blanc en fait partie.',
            bulles: ['Relis la première ligne et repère les deux pays.', 'Cherche la chaîne située à leur frontière.'],
          },
        ),
        libre(
          'Écris le nom de la chaîne où se trouve le sommet de sa deuxième étape.',
          ['Himalaya', 'l’Himalaya'],
          [
            ['Alpes', 'Les Alpes sont sa première étape.'],
            ['Everest', 'L’Everest est le sommet : on demande la chaîne.'],
          ],
          F_EVEREST,
          {
            explain: 'L’Everest est dans l’Himalaya.',
            indice: 'La chaîne se trouve en Asie.',
            bulles: [
              'Relis la deuxième ligne et trouve le sommet le plus haut.',
              'Cherche ensuite la chaîne d’Asie qui le porte.',
            ],
          },
        ),
      ],
    },
  ],
  sources: [F_CHAINE.src, 'cnrtl-cordillere'],
  carte: carteFleuves,
};

// ——— Notion 4 : les grandes métropoles ———

const G_METROPOLE = 'geoconfluences-metropole';
const G_MEGAPOLES = 'geoconfluences-megapoles';
const G_VILLES = 'geoconfluences-villes-mondiales';

const M_DEF = {
  quote: 'La métropole est avant tout un ensemble urbain de grande importance qui exerce des fonctions de commandement',
  src: G_METROPOLE,
};
const M_MEGAPOLE = {
  quote: "des populations égales ou supérieures à 10 millions d'habitants",
  src: G_MEGAPOLES,
};
const M_2025 = {
  quote:
    "33 mégapoles (megacities) dépassaient les dix millions d'habitants (dont 19 en Asie, 5 en Amérique latine, 4 en Afrique, 3 en Europe et 2 en Amérique du Nord)",
  src: G_MEGAPOLES,
};
const M_MONDIALE = {
  quote: "désigne les métropoles se situant au niveau supérieur de la hiérarchie urbaine à l'échelle mondiale",
  src: G_VILLES,
};
const M_TROIS = { quote: "il n'y avait que trois villes globales : Tokyo, Londres et New York", src: G_VILLES };

const metropoleDe = (nom: string) => {
  const m = METROPOLES.find((x) => x.nom === nom);
  if (!m) throw new Error(`Métropole inconnue : ${nom}`);
  return m;
};

const preuve = (nom: string) => {
  const m = metropoleDe(nom);
  return { quote: m.notice, src: m.src };
};

/** Bulles d’une question « métropole → pays » : le continent d’abord, puis le pays. */
const chercherPays = (nom: string): Guide => ({
  indice: 'Cherche d’abord le continent de cette ville.',
  bulles: [
    `Place la ville ${de(nom)} sur le continent « ${nomZone(metropoleDe(nom).continent)} ».`,
    'Cherche ensuite son pays, sans le confondre avec la ville.',
  ],
});

/** « au Japon » → « Japon » : le nom du pays seul. */
const paysDe = (nom: string) => metropoleDe(nom).pays.replace(/^(au|aux|en) /, '');

/** « de Tokyo », mais « du Caire ». */
const de = (nom: string) => (nom.startsWith('Le ') ? `du ${nom.slice(3)}` : `de ${nom}`);

const situer = (nom: string, autres: readonly string[]): Fait => {
  const m = metropoleDe(nom);
  return {
    q: `Dans quel pays se trouve la métropole ${de(nom)} ?`,
    a: m.pays,
    wrong: autres.map((o) => ({ label: metropoleDe(o).pays, why: `C’est le pays ${de(o)}.` })),
    gap: [`La métropole ${de(nom)} se trouve ${m.pays.split(' ')[0]} `, '.', ecritures(paysDe(nom))],
    explain: `${nom} est ${m.pays}.`,
    ...preuve(nom),
    ...chercherPays(nom),
  };
};

/** Saisie du pays d’une métropole ; `variantes` : autres écritures justes. */
const paysLibre = (nom: string, autres: readonly [string, string], ...variantes: string[]): Libre => {
  const m = metropoleDe(nom);
  return libre(
    `dans quel pays se trouve la métropole ${de(nom)} ?`,
    [paysDe(nom), m.pays, ...variantes].flatMap((p) => ecritures(p)),
    autres.map((o) => [paysDe(o), `C’est le pays ${de(o)}.`]),
    preuve(nom),
    { explain: `${nom} est ${m.pays}.`, ...chercherPays(nom) },
  );
};

/** Métropoles du mémo (carte, niveau 3) ; les autres sont réservées au niveau 4. */
const REPERES_MEMO = ['Tokyo', 'Shanghai', 'New York', 'São Paulo', 'Londres', 'Paris', 'Le Caire'];

const carteMetropoles = (rng: Rng, level: Level): QuestionDraft | undefined => {
  if (level < 3) return undefined;
  const choisies = METROPOLES.filter((m) => level === 5 || REPERES_MEMO.includes(m.nom) === (level === 3));
  // Une seule métropole par continent : les zones proposées restent distinctes.
  const parContinent = [...new Set(choisies.map((m) => m.continent))].map((zone) => {
    const m = rng.pick(choisies.filter((x) => x.continent === zone));
    return { zone, cible: `le continent de la métropole ${de(m.nom)}`, ville: m };
  });
  const hint = 'Retrouve d’abord le pays de la métropole, puis son continent.';
  if (level === 5) {
    return guider(
      deuxEtapes(rng, 'monde', {
        lieux: parContinent.map((l) => ({ zone: l.zone, cible: `la métropole ${de(l.ville.nom)}` })),
        texte: (premier, second) =>
          `Un voyage part de ${premier}. Il finit dans ${second}. Touche le continent d’arrivée.`,
        hint,
      }),
      'Retrouve le pays de la métropole d’arrivée.',
      'Cherche ce pays, puis touche son continent.',
    );
  }
  const question = toucher(
    rng,
    'monde',
    parContinent,
    (l) => (level === 3 ? `Sur le planisphère, touche ${l.cible}.` : `Sans aide : touche ${l.cible}.`),
    hint,
  );
  const lieu = parContinent.find((l) => question.answer.kind === 'zone' && l.zone === question.answer.zone);
  if (!lieu) return question;
  // Les métropoles du niveau 4 ne couvrent que deux continents : l’Europe fournit la seconde erreur expliquée.
  const europe = { zone: 'europe', why: `Tu as touché : ${nomZone('europe')}. Cherche encore ${lieu.cible}.` };
  return {
    ...guider(
      question,
      `Pense au pays : ${lieu.ville.nom} est ${lieu.ville.pays}.`,
      'Cherche ce pays, puis touche son continent.',
    ),
    traps: level === 4 ? [...(question.traps ?? []), europe] : question.traps,
  };
};

const grandesMetropoles: Notion = {
  classe: '6e',
  id: 'g6-grandes-metropoles',
  title: 'Localiser les grandes métropoles',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Certaines villes de plusieurs millions d’habitants n’ont pas forcément les fonctions d’une métropole.',
      source: G_METROPOLE,
      citation:
        'Certaines agglomérations africaines, multimillionnaires, ne possèdent pas forcément de fonctions métropolitaines.',
    },
  ],
  hint: 'Distingue le rôle d’une métropole, la taille d’une mégapole et la place de chaque ville.',
  memo: [
    'Une **métropole** commande une région ; une **mégapole** compte au moins 10 millions d’habitants.',
    'Repères : Tokyo (Japon), Shanghai (Chine), Le Caire (Égypte) ; Londres (Royaume-Uni), Paris (France) ; New York (États-Unis), São Paulo (Brésil).',
    'Les **villes mondiales** sont au sommet de la **hiérarchie urbaine**, le classement des villes.',
  ],
  faits: [
    {
      q: 'Qu’est-ce qui définit avant tout une métropole ?',
      indice: 'Pense à ce qu’elle dirige.',
      bulles: [
        'Pense aux décisions prises dans une très grande ville.',
        'Cherche ce qui montre qu’elle dirige et organise une région.',
      ],
      a: 'des fonctions de commandement',
      wrong: faux(
        ['la présence d’un fleuve', 'Un cours d’eau ne suffit pas à faire une métropole.'],
        ['une altitude élevée', 'L’altitude ne définit pas une métropole.'],
        ['un très petit nombre d’habitants', 'Une métropole est un ensemble urbain de grande importance.'],
      ),
      gap: ['Une métropole exerce des fonctions de ', '.', ['commandement']],
      explain: 'Elle commande, organise et donne une impulsion à une région.',
      ...M_DEF,
    },
    {
      q: 'À partir de combien d’habitants parle-t-on de mégapole selon l’ONU ?',
      indice: 'C’est un nombre rond, en millions.',
      bulles: [
        'Compare avec une grande ville de ton pays.',
        'Cherche un seuil en millions : une mégapole est immense.',
      ],
      a: '10 millions',
      wrong: faux(
        ['100 000', 'C’est bien trop peu.'],
        ['1 million', 'Le seuil est dix fois plus élevé.'],
        ['100 millions', 'C’est dix fois trop.'],
      ),
      gap: ['Selon l’ONU, une mégapole compte au moins ', ' millions d’habitants.', ['10', 'dix']],
      explain: 'Certains géographes retiennent d’autres seuils, mais l’ONU fixe 10 millions.',
      ...M_MEGAPOLE,
    },
    {
      q: 'En 2025, sur quel continent se trouve le plus grand nombre de mégapoles ?',
      indice: 'Plusieurs métropoles que tu connais s’y trouvent.',
      bulles: [
        'Place sur le planisphère les métropoles que tu connais.',
        'Compare : Tokyo, Shanghai et Jakarta s’y trouvent.',
      ],
      a: 'l’Asie',
      wrong: faux(
        ['l’Europe', 'L’Europe n’en compte que 3.'],
        ['l’Amérique du Nord', 'Elle n’en compte que 2.'],
        ['l’Afrique', 'L’Afrique en compte 4.'],
      ),
      gap: ['Le continent qui compte le plus de mégapoles en 2025 est l’', '.', ['Asie']],
      explain: 'L’Asie en compte 19 sur 33.',
      ...M_2025,
    },
    situer('Tokyo', ['Shanghai', 'Séoul', 'Bangkok']),
    situer('Shanghai', ['Tokyo', 'Jakarta', 'Bangkok']),
    situer('New York', ['São Paulo', 'Londres', 'Le Caire']),
    situer('Londres', ['Paris', 'New York', 'Le Caire']),
    situer('São Paulo', ['New York', 'Le Caire', 'Paris']),
    situer('Le Caire', ['Londres', 'São Paulo', 'Bangkok']),
  ],
  paires3: [
    ['Tokyo', 'Japon'],
    ['New York', 'États-Unis'],
    ['Le Caire', 'Égypte'],
  ],
  paires5: [
    ['Shanghai', 'Chine'],
    ['Jakarta', 'Indonésie'],
    ['São Paulo', 'Brésil'],
    ['Londres', 'Royaume-Uni'],
    ['Séoul', 'Corée du Sud'],
  ],
  libres: [
    paysLibre('Tokyo', ['Shanghai', 'Séoul'], 'le Japon'),
    paysLibre('Shanghai', ['Tokyo', 'Jakarta'], 'la Chine'),
    paysLibre('Jakarta', ['Bangkok', 'Shanghai'], 'l’Indonésie'),
    paysLibre('Séoul', ['Tokyo', 'Shanghai'], 'la Corée du Sud', 'Corée'),
    paysLibre('Bangkok', ['Jakarta', 'Séoul'], 'la Thaïlande'),
    paysLibre('New York', ['São Paulo', 'Londres'], 'les États-Unis', 'USA', 'Etats-Unis d’Amérique'),
    paysLibre('São Paulo', ['New York', 'Le Caire'], 'le Brésil'),
    paysLibre('Le Caire', ['São Paulo', 'Londres'], 'l’Égypte'),
    paysLibre(
      'Londres',
      ['Paris', 'New York'],
      'le Royaume-Uni',
      'Angleterre',
      'l’Angleterre',
      'Grande-Bretagne',
      'la Grande-Bretagne',
    ),
  ],
  docs: [
    {
      title: 'Des villes qui commandent',
      lines: [
        'Un reportage compare des villes au sommet de la hiérarchie urbaine du monde.',
        'Une première analyse retenait seulement trois villes globales.',
        'L’une est au Japon, l’autre au Royaume-Uni, la dernière aux États-Unis.',
      ],
      qs: [],
      ecrire: [
        libre(
          'Écris le nom donné aux métropoles placées au sommet de la hiérarchie urbaine du monde.',
          ['ville', 'métropole'].flatMap((nom) =>
            ['mondiale', 'globale'].flatMap((a) => [
              ...noms(`${nom}s ${a}s`, 'des ', 'les '),
              ...noms(`${nom} ${a}`, 'une ', 'la '),
            ]),
          ),
          [
            ['mégapoles', 'Une mégapole se définit par sa population, pas par son rang.'],
            ['capitales', 'Une capitale dirige un pays : toutes ne sont pas au sommet mondial.'],
          ],
          M_MONDIALE,
          {
            explain: 'On les appelle villes mondiales, ou villes globales.',
            indice: 'Le nom dit à quelle échelle elles agissent.',
            bulles: [
              'Pense à des villes qui agissent bien au-delà de leur pays.',
              'Écris un nom de deux mots, qui commence par « villes ».',
            ],
          },
        ),
        libre(
          'Écris la ville que cette première analyse retenait aux États-Unis.',
          ['New York', 'New-York'],
          [
            ['Londres', 'Londres est la ville du Royaume-Uni.'],
            ['Tokyo', 'Tokyo est la ville du Japon.'],
          ],
          M_TROIS,
          {
            explain: 'Le classement initial retenait Tokyo, Londres et New York.',
            indice: 'Relis la dernière ligne, puis pense aux métropoles des États-Unis.',
            bulles: ['Relis la troisième ligne et repère les États-Unis.', 'Associe à ce pays sa grande métropole.'],
          },
        ),
      ],
    },
    {
      title: 'Une très grande ville',
      lines: [
        'Une ville dépasse les dix millions d’habitants.',
        'Un élève affirme : « Elle exerce donc forcément un grand pouvoir sur le monde. »',
      ],
      ecrire: [
        libre(
          'Écris le nom que l’ONU donne à une agglomération de cette taille.',
          ['mégapole', 'une mégapole', 'la mégapole', 'megapole', 'une megapole'],
          [
            ['métropole', 'Une métropole se définit par son rôle de commandement.'],
            ['mégalopole', 'Une mégalopole réunit plusieurs grandes villes proches.'],
          ],
          M_MEGAPOLE,
          {
            explain: 'À partir de 10 millions d’habitants, on parle de mégapole.',
            indice: 'Ce mot parle de la taille, pas du pouvoir.',
            bulles: [
              'Relis la première ligne et repère le nombre d’habitants.',
              'Distingue le mot lié à la taille du mot lié au pouvoir.',
            ],
          },
        ),
        libre(
          'L’élève se trompe. Complète : une métropole se définit avant tout par ses fonctions de…',
          ['commandement', 'de commandement', 'le commandement', 'fonctions de commandement'],
          [
            ['population', 'Le nombre d’habitants n’est pas un critère déterminant.'],
            ['taille', 'La taille ne suffit pas à faire une métropole.'],
          ],
          M_DEF,
          {
            explain: 'Les fonctions de commandement comptent davantage que le nombre d’habitants.',
            indice: 'Pense à ce que fait une ville qui dirige.',
            bulles: [
              'Relis la phrase de l’élève et repère le mot « forcément ».',
              'Cherche le nom qui désigne le fait de diriger.',
            ],
          },
        ),
      ],
      qs: [],
    },
  ],
  carte: carteMetropoles,
};

export const NOTIONS: readonly Notion[] = [prefectures, continents, fleuves, grandesMetropoles];

export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
