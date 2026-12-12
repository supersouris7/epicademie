import type { Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { zoneIds, zoneName, type MapId } from '../cartes.ts';
import { REGIONS } from './donnees.generated.ts';
import { LIGNES_REGIONS } from './regions-insee.ts';
import { notion, PROGRAMME_C3_2026, type Fait, type Libre, type Notion } from './kit.ts';
import { ecritures, repereA, toucher } from './reperes.ts';

/**
 * CM2, « Repères : la France » (lot ge-cm1-04, rebasculé du CM1) : programme du cycle 3 de l’arrêté du 22 avril 2026
 * (BO n° 22 du 28 mai 2026, annexe 4, applicable CM2 rentrée 2027), thème 1 « L’organisation du territoire français »
 * (les dix-huit Régions administratives et leur capitale régionale) et thème 2 « Les usages de l’eau douce en France »
 * (les grands fleuves français, les principaux massifs de montagne français). Sources du registre avec citation exacte :
 * INSEE (fichier « Régions » du code officiel géographique 2025), Géoconfluences (glossaire), dictionnaires publiés par
 * le CNRTL. La position des zones vient du registre des cartes. Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

type Wrong = { readonly label: string; readonly why: string };
const faux = (...w: [string, string][]): Wrong[] => w.map(([label, why]) => ({ label, why }));

const nom = (map: MapId, zone: string) => zoneName(map, zone) ?? zone;

interface Lieu {
  readonly zone: string;
  /** Texte qui désigne le lieu dans la consigne. */
  readonly cible: string;
}

/** Niveau 5 : trois repères A, B, C sur la carte, il faut retrouver la lettre d’un lieu donné. */
const troisReperes = (rng: Rng, map: MapId, lieux: readonly Lieu[], hint: string): QuestionDraft => {
  const pris = rng.shuffle([...lieux]).slice(0, 3);
  const reperes = pris.map((l, i) => ({ letter: String.fromCharCode(65 + i), zone: l.zone }));
  const target = rng.pick(reperes);
  const cible = pris.find((l) => l.zone === target.zone)?.cible ?? nom(map, target.zone);
  const wrong = reperes
    .filter((r) => r.letter !== target.letter)
    .map((r) => ({
      label: r.letter,
      why: `Le repère ${r.letter} montre ${nom(map, r.zone)}, pas ${cible}.`,
    }));
  return {
    prompt: `Sur cette carte, trois repères sont posés. Lequel montre ${cible} ?`,
    figure: {
      kind: 'map',
      map,
      highlight: reperes.map((r) => r.zone),
      marks: reperes.map((r) => ({ zone: r.zone, label: r.letter })),
    },
    ...choice(rng, target.letter, wrong, true),
    hint,
    steps: [
      `On cherche où se trouve ${cible} sur la carte.`,
      'On compare avec la position des trois lettres A, B et C.',
      `Le repère **${target.letter}** montre ${cible}.`,
    ],
    targetSeconds: 45,
  };
};

/** Fait à saisie libre : mêmes champs pour toutes les notions. */
const libre = (
  q: string,
  accepted: readonly string[],
  pieges: readonly [string, string][],
  source: { readonly quote: string; readonly src: string; readonly montre?: string },
  explain: string,
): Libre => ({ q, accepted, traps: pieges.map(([text, why]) => ({ text, why })), explain, ...source });

/** Un nom avec ou sans article (et sans accent). */
const noms = (nom: string, ...articles: string[]): string[] =>
  [nom, ...articles.map((a) => `${a}${nom}`)].flatMap((n) => [
    ...new Set([n, n.normalize('NFD').replace(/\p{M}/gu, '')]),
  ]);

// ——— Notion 1 : régions et chefs-lieux ———

const INSEE_REGIONS = 'insee-cog-2025-regions';
const INSEE_COG = 'insee-cog-2025';

interface Region {
  readonly code: string;
  readonly name: string;
  readonly chefLieu: string;
  readonly ligne: string;
}

/** Régions lues dans les lignes officielles (code, commune chef-lieu, nom en clair). */
export const REGIONS_INSEE: readonly Region[] = LIGNES_REGIONS.map((ligne) => {
  const cells = ligne.slice(1, -1).split('","');
  const code = cells[0] ?? '';
  const gen = REGIONS.find((r) => r.code === code);
  return { code, name: cells[5] ?? '', chefLieu: gen?.chefLieu ?? '', ligne };
});

const regionDe = (code: string): Region => {
  const r = REGIONS_INSEE.find((x) => x.code === code);
  if (!r) throw new Error(`Région inconnue : ${code}`);
  return r;
};

const liste = (r: Region) => {
  const chefCode = r.ligne.slice(1, -1).split('","')[1];
  return `Lis la ligne officielle : région « ${r.name} » (code ${r.code}), chef-lieu commune ${chefCode}, nommée ${r.chefLieu}.`;
};

const pourquoiChef = (r: Region) => `${r.chefLieu} est le chef-lieu de la région ${r.name}.`;

/** Fait « région → chef-lieu » ; les erreurs sont les chefs-lieux d’autres régions. */
const chefLieuFait = (code: string, autres: readonly string[]): Fait => {
  const r = regionDe(code);
  return {
    q: `Quel est le chef-lieu de la région **${r.name}** ?`,
    a: r.chefLieu,
    wrong: autres.map((o) => ({ label: regionDe(o).chefLieu, why: pourquoiChef(regionDe(o)) })),
    gap: [`Le chef-lieu de la région ${r.name} est `, '.', ecritures(r.chefLieu)],
    quote: r.ligne,
    montre: liste(r),
    explain: pourquoiChef(r),
    src: INSEE_REGIONS,
  };
};

/** Saisie « région → chef-lieu » ; pièges : une grande ville de la région qui n’est pas le chef-lieu. */
const chefLieuLibre = (code: string, pieges: readonly [string, string][]): Libre => {
  const r = regionDe(code);
  return libre(
    `quel est le chef-lieu de la région ${r.name} ?`,
    ecritures(r.chefLieu),
    pieges,
    { quote: r.ligne, montre: liste(r), src: INSEE_REGIONS },
    pourquoiChef(r),
  );
};

const REGIONS_QUOTE = `Régions de France, Code officiel géographique au 1er janvier 2025 : ${REGIONS.map((r) => r.name).join(', ')}`;
const Q_CHEFLIEU = 'CHEFLIEU : Code de la commune chef-lieu';

/** Régions de la carte de France métropolitaine (codes 11 à 94 du registre des cartes). */
const REGIONS_CARTE = zoneIds('france-regions');
const METRO = REGIONS_INSEE.filter((r) => REGIONS_CARTE.includes(r.code));

const carteRegions = (rng: Rng, level: Level): QuestionDraft => {
  const hint =
    'Repère d’abord si la région est au nord, au sud, à l’est ou à l’ouest, près de la mer ou d’une frontière.';
  if (level <= 2) {
    return repereA(rng, 'france-regions', { pool: REGIONS_CARTE, n: level === 1 ? 3 : 4, quoi: 'quelle région' }, hint);
  }
  const lieux = (cible: (r: Region) => string) => METRO.map((r) => ({ zone: r.code, cible: cible(r) }));
  if (level === 3) {
    return toucher(
      rng,
      'france-regions',
      lieux((r) => `la région « ${r.name} »`),
      (l) => `Touche ${l.cible} sur la carte.`,
      hint,
    );
  }
  if (level === 4) {
    return toucher(
      rng,
      'france-regions',
      lieux((r) => `la région dont le chef-lieu est ${r.chefLieu}`),
      (l) => `Sans aide : touche ${l.cible}.`,
      'Trouve d’abord le nom de la région, puis sa place sur la carte.',
    );
  }
  return troisReperes(
    rng,
    'france-regions',
    lieux((r) => `la région « ${r.name} »`),
    hint,
  );
};

const regions: Notion = {
  classe: 'CM2',
  programme: PROGRAMME_C3_2026,
  id: 'gcm1-regions',
  title: 'Les régions et leur chef-lieu',
  hint: 'Ce n’est pas toujours la ville la plus connue de la région.',
  memo: [
    'La France compte 18 **régions** : 13 en métropole (Corse comprise) et 5 en **outre-mer**.',
    'Chaque région a un **chef-lieu** : Bretagne → Rennes, Occitanie → Toulouse, Corse → Ajaccio.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Dans le code officiel géographique, chaque région a un code et un chef-lieu.',
      source: INSEE_COG,
      citation: Q_CHEFLIEU,
    },
  ],
  faits: [
    {
      q: 'Dans la liste officielle de l’INSEE, que désigne la colonne « CHEFLIEU » d’une région ?',
      a: 'le code de la commune chef-lieu',
      wrong: faux(
        ['le code du département', 'Chaque région a son propre code : CHEFLIEU est celui de la commune chef-lieu.'],
        ['le nombre d’habitants de la région', 'CHEFLIEU est un code de commune, pas un nombre d’habitants.'],
        [
          'la capitale de la France',
          'La capitale de la France est une seule ville : Paris. Chaque région a son chef-lieu.',
        ],
      ),
      gap: ['Dans la liste de l’INSEE, « CHEFLIEU » désigne le code de la commune ', '.', ['chef-lieu', 'chef lieu']],
      choix: ['chef-lieu', 'département', 'capitale'],
      quote: Q_CHEFLIEU,
      montre:
        'Lis la page du code officiel géographique : le fichier « Régions » a une colonne « CHEFLIEU », le code de la commune chef-lieu.',
      explain: 'La colonne CHEFLIEU donne le code de la commune qui est le chef-lieu de la région.',
      src: INSEE_COG,
    },
    {
      q: 'Combien de régions compte la France, en métropole et en outre-mer ?',
      a: '18',
      wrong: faux(
        ['13', '13, c’est seulement la France métropolitaine, Corse comprise.'],
        ['101', '101, c’est le nombre de départements.'],
        ['27', '27, c’est le nombre de pays de l’Union européenne.'],
      ),
      gap: ['La France compte ', ' régions (métropole et outre-mer).', ['18', 'dix-huit']],
      choix: ['18', '13', '101'],
      quote: REGIONS_QUOTE,
      montre: `Lis la liste officielle des régions : elle compte ${REGIONS.length} noms, de la Guadeloupe à la Corse.`,
      explain: `La liste officielle compte ${REGIONS.length} régions : 13 en métropole et 5 en outre-mer.`,
      src: INSEE_REGIONS,
    },
    {
      q: 'Quel terme désigne la ville principale d’une région, comme Rennes pour la Bretagne ?',
      a: 'le chef-lieu',
      wrong: faux(
        ['la préfecture', 'La préfecture concerne un département : ici, on parle d’une région.'],
        ['la capitale', 'La capitale est la ville principale d’un pays, pas d’une région.'],
        ['le département', 'Le département est une autre division du territoire.'],
      ),
      gap: ['Rennes est le ', ' de la région Bretagne.', ['chef-lieu', 'chef lieu']],
      quote: regionDe('53').ligne,
      montre: liste(regionDe('53')),
      explain: 'Rennes est le chef-lieu de la Bretagne : la ville principale de la région.',
      src: INSEE_REGIONS,
    },
    chefLieuFait('53', ['44', '75', '28']),
    chefLieuFait('76', ['53', '75', '84']),
    chefLieuFait('44', ['32', '52', '28']),
    chefLieuFait('11', ['84', '76', '53']),
    chefLieuFait('94', ['93', '84', '76']),
    chefLieuFait('01', ['02', '03', '04']),
  ],
  paires3: [
    ['Bretagne', 'Rennes'],
    ['Occitanie', 'Toulouse'],
    ['Grand Est', 'Strasbourg'],
  ],
  paires5: [
    ['Bretagne', 'Rennes'],
    ['Occitanie', 'Toulouse'],
    ['Grand Est', 'Strasbourg'],
    ['Île-de-France', 'Paris'],
    ['Corse', 'Ajaccio'],
  ],
  libres: [
    chefLieuLibre('53', [
      ['Brest', 'Brest est une grande ville de Bretagne, mais le chef-lieu de la région est Rennes.'],
      ['Nantes', pourquoiChef(regionDe('52'))],
    ]),
    chefLieuLibre('94', [
      ['Bastia', 'Bastia est une grande ville de Corse, mais le chef-lieu de la région est Ajaccio.'],
      ['Marseille', pourquoiChef(regionDe('93'))],
    ]),
    chefLieuLibre('11', [
      ['Versailles', 'Versailles est dans la région Île-de-France, mais le chef-lieu est Paris.'],
      ['Lyon', pourquoiChef(regionDe('84'))],
    ]),
    chefLieuLibre('01', [
      ['Pointe-à-Pitre', 'Pointe-à-Pitre est en Guadeloupe, mais le chef-lieu de la région est Basse-Terre.'],
      ['Fort-de-France', pourquoiChef(regionDe('02'))],
    ]),
  ],
  docs: [
    {
      title: 'Une carte postale de vacances',
      lines: [
        'Une famille écrit : « Nous sommes en Bretagne, à Rennes. »',
        'Elle ajoute : « Rennes est le chef-lieu de notre région. »',
      ],
      qs: [
        {
          q: 'Dans quelle ville passe la famille ?',
          a: 'Rennes',
          wrong: faux(
            ['Brest', 'Brest est en Bretagne, mais la carte postale dit Rennes.'],
            ['Quimper', 'Quimper est le chef-lieu du département du Finistère, pas de la région Bretagne.'],
          ),
          quote: regionDe('53').ligne,
          montre: liste(regionDe('53')),
          explain: 'La carte postale dit que la famille est à Rennes.',
          src: INSEE_REGIONS,
        },
        {
          q: 'Dans quelle région ?',
          a: 'la Bretagne',
          wrong: faux(
            ['la Normandie', 'Rennes n’est pas en Normandie : c’est Rouen.'],
            ['les Pays de la Loire', 'Nantes est le chef-lieu des Pays de la Loire.'],
          ),
          quote: regionDe('53').ligne,
          montre: liste(regionDe('53')),
          explain: pourquoiChef(regionDe('53')),
          src: INSEE_REGIONS,
        },
      ],
    },
    {
      title: 'Le conseil régional',
      lines: ['Le conseil régional de Corse se réunit à Ajaccio.', 'Celui d’Occitanie se réunit à Toulouse.'],
      qs: [
        {
          q: 'Où se réunit le conseil régional de Corse ?',
          a: 'Ajaccio',
          wrong: faux(
            ['Bastia', 'Bastia est une grande ville de Corse, mais le chef-lieu est Ajaccio.'],
            ['Marseille', pourquoiChef(regionDe('93'))],
          ),
          quote: regionDe('94').ligne,
          montre: liste(regionDe('94')),
          explain: pourquoiChef(regionDe('94')),
          src: INSEE_REGIONS,
        },
        {
          q: 'Et celui d’Occitanie ?',
          a: 'Toulouse',
          wrong: faux(
            ['Montpellier', 'Montpellier est dans la région Occitanie, mais le chef-lieu est Toulouse.'],
            ['Bordeaux', pourquoiChef(regionDe('75'))],
          ),
          quote: regionDe('76').ligne,
          montre: liste(regionDe('76')),
          explain: pourquoiChef(regionDe('76')),
          src: INSEE_REGIONS,
        },
      ],
    },
  ],
  sources: [INSEE_COG, INSEE_REGIONS],
  carte: carteRegions,
};

// ——— Notion 2 : les fleuves de France ———

const G_FLEUVE = 'geoconfluences-fleuve-riviere';

const F_FLEUVE = 'Un fleuve est un cours d’eau dont l’exutoire est la mer ou l’océan.';
const F_EMBOUCHURE = 'On parle aussi d’embouchure pour l’endroit ou le fleuve rejoint l’océan.';
const F_AFFLUENT =
  'Une rivière, elle, se jette dans un fleuve ou dans une autre rivière. On dit qu’elle est l’affluent de ce cours d’eau.';
const F_CONFLUENT = 'Le point de rencontre s’appelle un confluent ou une confluence.';
const F_BASSIN = 'L’ensemble formé par un fleuve et tous ses affluents s’appelle un bassin versant.';
const F_DIVES = 'la Dives, qui parcourt 105 kilomètres avant de se jeter dans la Manche';
const F_TET = 'la Têt, qui parcourt 115 km avant de se jeter dans le golfe du Lion';
const GE_PROG = PROGRAMME_C3_2026;
const PROG_REPERES = 'Localiser et nommer sur un fond de carte les repères du thème.';

const G_MER = 'geoconfluences-mer';
const MER_INTER =
  'D’autres types de mers sont parfois plus nettement séparées des continents, comme la mer des Caraïbes ou la Méditerranée';

const fleuves: Notion = {
  classe: 'CM2',
  programme: PROGRAMME_C3_2026,
  id: 'gcm1-fleuves',
  title: 'Les fleuves de France',
  hint: 'L’eau d’un grand cours d’eau finit à la mer.',
  memo: [
    'Un **fleuve** est un grand cours d’eau qui se jette dans la mer ou l’océan, à l’**embouchure**.',
    'Une rivière qui rejoint un fleuve est un **affluent** ; le fleuve et ses affluents forment un **bassin versant**.',
    'En France : la Dives se jette dans la Manche, la Têt dans le golfe du Lion.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'La Dives, un petit fleuve côtier, se jette dans la Manche après 105 kilomètres.',
      source: G_FLEUVE,
      citation: F_DIVES,
    },
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’un fleuve ?',
      a: 'un cours d’eau qui se jette dans la mer ou l’océan',
      wrong: faux(
        ['un petit cours d’eau de montagne', 'Un ruisseau est un petit cours d’eau : le fleuve est important.'],
        ['un lac', 'Un lac est une étendue d’eau entourée de terre.'],
        ['une rivière qui se jette dans un fleuve', 'C’est la rivière qui se jette dans le fleuve, pas l’inverse.'],
      ),
      gap: ['Un fleuve est un cours d’eau dont l’exutoire est la ', ' ou l’océan.', ['mer']],
      choix: ['mer', 'montagne', 'ville'],
      quote: F_FLEUVE,
      explain: 'L’exutoire, c’est la sortie : pour un fleuve, la mer ou l’océan.',
      src: G_FLEUVE,
    },
    {
      q: 'Comment appelle-t-on l’endroit où le fleuve rejoint la mer ou l’océan ?',
      a: 'l’embouchure',
      wrong: faux(
        ['la source', 'La source, c’est le début du cours d’eau, à l’amont.'],
        ['le confluent', 'Le confluent, c’est la rencontre de deux cours d’eau.'],
        ['le delta', 'Le delta est une forme d’embouchure, pas l’endroit en général.'],
      ),
      gap: ['L’endroit où le fleuve rejoint l’océan s’appelle l’', '.', ['embouchure', 'embouchures']],
      quote: F_EMBOUCHURE,
      explain: 'L’embouchure est le lieu où le fleuve rejoint la mer ou l’océan.',
      src: G_FLEUVE,
    },
    {
      q: 'Comment appelle-t-on une rivière qui se jette dans un fleuve ?',
      a: 'un affluent',
      wrong: faux(
        ['un confluent', 'Le confluent est le point de rencontre, pas la rivière.'],
        ['un bassin versant', 'Le bassin versant, c’est le fleuve et tous ses affluents.'],
        ['un fleuve côtier', 'Un fleuve côtier est un petit fleuve qui se jette directement dans la mer.'],
      ),
      gap: ['La rivière qui se jette dans un fleuve est son ', '.', ['affluent']],
      quote: F_AFFLUENT,
      explain: 'L’affluent apporte son eau au fleuve qu’il rejoint.',
      src: G_FLEUVE,
    },
    {
      q: 'Comment appelle-t-on le point où deux cours d’eau se rencontrent ?',
      a: 'un confluent (ou une confluence)',
      wrong: faux(
        ['une embouchure', 'L’embouchure, c’est quand le fleuve rejoint la mer.'],
        ['un affluent', 'L’affluent est le cours d’eau qui rejoint l’autre.'],
        ['une source', 'La source est le début d’un cours d’eau.'],
      ),
      gap: ['Le point de rencontre de deux cours d’eau s’appelle un ', ' ou une confluence.', ['confluent']],
      quote: F_CONFLUENT,
      explain: 'Deux cours d’eau qui se rencontrent forment un confluent.',
      src: G_FLEUVE,
    },
    {
      q: 'Comment appelle-t-on l’ensemble formé par un fleuve et tous ses affluents ?',
      a: 'un bassin versant',
      wrong: faux(
        ['un delta', 'Un delta est une forme d’embouchure.'],
        ['un confluent', 'Un confluent réunit deux cours d’eau.'],
        ['une embouchure', 'L’embouchure est la fin du fleuve, à la mer.'],
      ),
      gap: ['Un fleuve et tous ses affluents forment un ', ' versant.', ['bassin']],
      quote: F_BASSIN,
      explain: 'Toute l’eau de ce bassin rejoint le même fleuve, puis la mer.',
      src: G_FLEUVE,
    },
    {
      q: 'Dans quelle mer se jette la Dives, un fleuve côtier de Normandie ?',
      a: 'la Manche',
      wrong: faux(
        ['la mer Méditerranée', 'C’est la Têt qui se jette dans le golfe du Lion, en Méditerranée.'],
        ['l’océan Atlantique', 'La Dives se jette dans la Manche, avant l’Atlantique.'],
        ['la mer du Nord', 'La mer du Nord est plus à l’est.'],
      ),
      gap: ['La Dives se jette dans la ', '.', ['Manche']],
      quote: F_DIVES,
      explain: 'La Dives parcourt 105 kilomètres avant de se jeter dans la Manche.',
      src: G_FLEUVE,
    },
    {
      q: 'Dans quel golfe se jette la Têt, un fleuve côtier des Pyrénées-Orientales ?',
      a: 'le golfe du Lion',
      wrong: faux(
        ['le golfe de Gascogne', 'Le golfe de Gascogne est sur l’Atlantique, à l’ouest.'],
        ['la Manche', 'C’est la Dives qui se jette dans la Manche.'],
        ['le golfe du Morbihan', 'Le golfe du Morbihan est en Bretagne.'],
      ),
      gap: ['La Têt se jette dans le ', ' (en mer Méditerranée).', ['golfe du Lion', 'golfe du Lion']],
      quote: F_TET,
      explain: 'La Têt se jette dans le golfe du Lion, en Méditerranée.',
      src: G_FLEUVE,
    },
    {
      q: 'En géographie, que fait-on avec les grands repères comme les fleuves ?',
      a: 'on les nomme et on les localise',
      wrong: faux(
        ['on les déplace', 'Un fleuve ne se déplace pas : on le repère sur la carte.'],
        ['on les compte en kilos', 'On ne pèse pas un fleuve : on apprend son nom et sa place.'],
        ['on les efface', 'On ne les efface pas : on apprend à les nommer et à les placer.'],
      ),
      gap: ['Pour un grand repère géographique, on sait le nommer et le ', ' sur la carte.', ['localiser', 'situer']],
      quote: PROG_REPERES,
      explain: 'Le programme demande de localiser et nommer les repères du thème sur un fond de carte.',
      src: GE_PROG,
    },
  ],
  paires3: [
    ['Fleuve', 'cours d’eau qui se jette dans la mer'],
    ['Rivière', 'se jette dans un fleuve'],
    ['Affluent', 'rivière qui rejoint un cours d’eau'],
  ],
  paires5: [
    ['Fleuve', 'cours d’eau qui se jette dans la mer'],
    ['Embouchure', 'où le fleuve rejoint la mer'],
    ['Bassin versant', 'le fleuve et tous ses affluents'],
    ['La Dives', 'se jette dans la Manche'],
    ['La Têt', 'se jette dans le golfe du Lion'],
  ],
  libres: [
    libre(
      'un grand cours d’eau qui se jette dans la mer ou l’océan s’appelle un … (un mot).',
      noms('fleuve', 'un '),
      [
        ['rivière', 'Une rivière se jette dans un fleuve, pas directement dans la mer.'],
        ['ruisseau', 'Un ruisseau est un tout petit cours d’eau.'],
      ],
      { quote: F_FLEUVE, src: G_FLEUVE },
      'Le grand cours d’eau qui se jette dans la mer est un fleuve.',
    ),
    libre(
      'où le fleuve rejoint-il la mer ou l’océan ? (un mot).',
      ['embouchure', 'l’embouchure', 'une embouchure'],
      [
        ['source', 'La source est le début du cours d’eau.'],
        ['confluent', 'Le confluent réunit deux cours d’eau.'],
      ],
      { quote: F_EMBOUCHURE, src: G_FLEUVE },
      'C’est l’embouchure.',
    ),
    libre(
      'dans quelle mer se jette la Dives ? (un nom).',
      noms('Manche', 'la '),
      [
        ['la Méditerranée', 'C’est la Têt qui se jette dans le golfe du Lion, en Méditerranée.'],
        ['l’Atlantique', 'La Dives se jette dans la Manche.'],
      ],
      { quote: F_DIVES, src: G_FLEUVE },
      'La Dives se jette dans la Manche.',
    ),
    libre(
      'dans quel golfe se jette la Têt ? (un nom).',
      ['le golfe du Lion', 'golfe du Lion'],
      [
        ['le golfe de Gascogne', 'La Têt se jette dans le golfe du Lion.'],
        ['la Manche', 'C’est la Dives qui se jette dans la Manche.'],
      ],
      { quote: F_TET, src: G_FLEUVE },
      'La Têt se jette dans le golfe du Lion.',
    ),
  ],
  docs: [
    {
      title: 'Une randonnée en Normandie',
      lines: [
        'Une classe marche le long de la Dives, en Normandie.',
        'Le professeur explique que ce fleuve côtier se jette dans la mer, un peu plus loin.',
      ],
      qs: [
        {
          q: 'Dans quelle mer se jette la Dives ?',
          a: 'la Manche',
          wrong: faux(
            ['la mer du Nord', 'La mer du Nord est plus à l’est.'],
            ['l’océan Atlantique', 'La Dives se jette dans la Manche, avant l’Atlantique.'],
          ),
          quote: F_DIVES,
          explain: 'La Dives se jette dans la Manche après 105 kilomètres.',
          src: G_FLEUVE,
        },
        {
          q: 'Comment appelle-t-on un petit fleuve qui se jette directement dans la mer ?',
          a: 'un fleuve côtier',
          wrong: faux(
            ['un affluent', 'Un affluent se jette dans un autre cours d’eau.'],
            ['un confluent', 'Un confluent est un point de rencontre.'],
          ),
          quote: 'pour ces derniers, on parle de fleuves côtiers',
          explain: 'Un petit fleuve qui se jette près de la mer est un fleuve côtier.',
          src: G_FLEUVE,
        },
      ],
    },
    {
      title: 'Au bord du golfe du Lion',
      lines: [
        'Près de Perpignan, la Têt coule vers la mer Méditerranée.',
        'Elle se jette dans le golfe du Lion, après 115 kilomètres.',
      ],
      qs: [
        {
          q: 'Dans quel golfe se jette la Têt ?',
          a: 'le golfe du Lion',
          wrong: faux(
            ['le golfe de Gascogne', 'Le golfe de Gascogne est sur l’Atlantique.'],
            ['la Manche', 'C’est la Dives qui se jette dans la Manche.'],
          ),
          quote: F_TET,
          explain: 'La Têt se jette dans le golfe du Lion.',
          src: G_FLEUVE,
        },
        {
          q: 'La Méditerranée, où se trouve ce golfe, est un exemple de…',
          a: 'mer intercontinentale',
          wrong: faux(
            ['mer bordière, comme la mer du Nord', 'La Méditerranée est nettement séparée des continents.'],
            ['océan', 'La Méditerranée est une mer, pas un océan.'],
          ),
          quote: MER_INTER,
          explain: 'La Méditerranée est une mer intercontinentale ; le golfe du Lion s’y ouvre.',
          src: G_MER,
        },
      ],
    },
  ],
  sources: [G_FLEUVE, 'geoconfluences-mer'],
};

// ——— Notion 3 : les massifs de France ———

const MASSIF_DEF = 'Massif montagneux ou, elliptiquement, massif, ensemble de hauteurs, de montagnes.';
const MONT_BLANC_DEF = 'Le massif du Mont-Blanc, l’ensemble des hauteurs groupées autour du mont Blanc.';
const MONTAGNE_DEF =
  "Forme de relief consistant en élévations importantes de terrains, résultant d'un soulèvement du sol et caractérisée par une forte dénivellation entre sommets et fonds de vallées.";
const F_ALPES = "Nom de la chaîne de montagnes qui sépare la France de l'Italie.";
const F_CHAINE = 'Suite ininterrompue de montagnes généralement élevées caractérisées par une structure commune';

const massifs: Notion = {
  classe: 'CM2',
  programme: PROGRAMME_C3_2026,
  id: 'gcm1-massifs',
  title: 'Les massifs de France',
  hint: 'Pense aux sommets et aux vallées, pas à l’eau.',
  memo: [
    'Un **massif** est un ensemble de **montagne**s ; une **chaîne de montagnes** est une longue suite de sommets.',
    'Exemple : les Alpes séparent la France de l’Italie. Le **relief**, ce sont les hauteurs et les creux du sol.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Sur la carte, les Alpes séparent la France de l’Italie.',
      source: 'cnrtl-alpes',
      citation: F_ALPES,
    },
  ],
  faits: [
    {
      q: 'Un massif, c’est…',
      a: 'un ensemble de montagnes',
      wrong: faux(
        ['un grand cours d’eau', 'Un grand cours d’eau est un fleuve.'],
        ['un groupe de maisons', 'Un groupe de maisons forme un village.'],
        ['une vaste étendue d’eau salée', 'C’est l’océan ou la mer.'],
      ),
      gap: ['Un massif est un ensemble de ', '.', ['montagnes', 'hauteurs']],
      quote: MASSIF_DEF,
      explain: 'Un massif regroupe des hauteurs, des montagnes.',
      src: 'cnrtl-massif',
    },
    {
      q: 'Une montagne est une forme de…',
      a: 'relief',
      wrong: faux(
        ['hydrologie', 'L’hydrologie parle de l’eau.'],
        ['climat', 'Le climat parle du temps qu’il fait.'],
        ['végétation', 'La végétation parle des plantes.'],
      ),
      gap: ['Une montagne est une forme de ', '.', ['relief']],
      quote: MONTAGNE_DEF,
      explain: 'Une montagne est une élévation du sol : une forme de relief.',
      src: 'cnrtl-montagne',
    },
    {
      q: 'Que désigne « le massif du Mont-Blanc » ?',
      a: 'l’ensemble des hauteurs groupées autour du mont Blanc',
      wrong: faux(
        ['un fleuve qui coule près du mont Blanc', 'Un massif n’est pas un cours d’eau.'],
        ['une ville au pied du mont Blanc', 'Un massif n’est pas une ville.'],
        ['une région administrative', 'Un massif n’est pas une région.'],
      ),
      gap: ['Le massif du Mont-Blanc est l’ensemble des ', ' groupées autour du mont Blanc.', ['hauteurs']],
      quote: MONT_BLANC_DEF,
      explain: 'Le massif du Mont-Blanc réunit les hauteurs autour du mont Blanc.',
      src: 'cnrtl-massif',
    },
    {
      q: 'Quelle chaîne de montagnes sépare la France de l’Italie ?',
      a: 'les Alpes',
      wrong: faux(
        ['les Pyrénées', 'Les Pyrénées séparent la France de l’Espagne.'],
        ['les Vosges', 'Les Vosges sont à l’est de la France, près de l’Alsace.'],
        ['le Massif central', 'Le Massif central est au centre de la France.'],
      ),
      gap: ['La chaîne de montagnes qui sépare la France de l’Italie, ce sont les ', '.', ['Alpes']],
      quote: F_ALPES,
      explain: 'Les Alpes forment la frontière entre la France et l’Italie.',
      src: 'cnrtl-alpes',
    },
    {
      q: 'Qu’est-ce qu’une chaîne de montagnes ?',
      a: 'une longue suite de montagnes qui se suivent',
      wrong: faux(
        ['un seul sommet isolé', 'Une chaîne est une suite, pas un seul sommet.'],
        ['un cours d’eau', 'Un cours d’eau n’est pas fait de sommets.'],
        ['une étendue d’eau salée', 'C’est la mer ou l’océan.'],
      ),
      gap: ['Une chaîne de montagnes est une suite ininterrompue de ', '.', ['montagnes']],
      quote: F_CHAINE,
      explain: 'Une chaîne de montagnes est une longue suite de sommets.',
      src: 'cnrtl-chaine',
    },
    {
      q: 'Que sont les hauteurs et les creux du sol ?',
      a: 'le relief',
      wrong: faux(
        ['l’hydrologie', 'L’hydrologie, c’est l’eau d’un lieu.'],
        ['le climat', 'Le climat, c’est le temps qu’il fait.'],
        ['la végétation', 'La végétation, ce sont les plantes.'],
      ),
      gap: ['Les hauteurs et les creux du sol, c’est le ', '.', ['relief']],
      quote: MONTAGNE_DEF,
      explain: 'Une montagne est une forme de relief : le relief, ce sont les hauteurs du sol.',
      src: 'cnrtl-montagne',
    },
    {
      q: 'En géographie, que fait-on avec les grands repères comme les massifs ?',
      a: 'on les nomme et on les localise',
      wrong: faux(
        ['on les gravit tous', 'On ne gravit pas tous les massifs : on apprend à les placer sur la carte.'],
        ['on les compte en kilos', 'On ne pèse pas un massif.'],
        ['on les efface', 'On ne les efface pas : on apprend leur nom et leur place.'],
      ),
      gap: ['Pour un grand repère géographique, on sait le nommer et le ', ' sur la carte.', ['localiser', 'situer']],
      quote: PROG_REPERES,
      explain: 'Le programme demande de localiser et nommer les repères du thème sur un fond de carte.',
      src: GE_PROG,
    },
  ],
  paires3: [
    ['Massif', 'ensemble de montagnes'],
    ['Montagne', 'forme de relief'],
    ['Chaîne de montagnes', 'longue suite de sommets'],
  ],
  paires5: [
    ['Massif', 'ensemble de montagnes'],
    ['Alpes', 'entre la France et l’Italie'],
    ['Massif du Mont-Blanc', 'autour du mont Blanc'],
    ['Relief', 'les hauteurs et les creux du sol'],
    ['Montagne', 'élévation importante du sol'],
  ],
  libres: [
    libre(
      'un ensemble de montagnes s’appelle un … (un mot).',
      noms('massif', 'un '),
      [
        ['fleuve', 'Un fleuve est un cours d’eau.'],
        ['chaîne', 'Une chaîne de montagnes est une suite ; un massif est un ensemble groupé.'],
      ],
      { quote: MASSIF_DEF, src: 'cnrtl-massif' },
      'Un ensemble de hauteurs, de montagnes, est un massif.',
    ),
    libre(
      'quelle chaîne de montagnes sépare la France de l’Italie ? (un nom).',
      ['les Alpes', 'Alpes', 'les alpes'],
      [
        ['les Pyrénées', 'Les Pyrénées séparent la France de l’Espagne.'],
        ['le Massif central', 'Le Massif central est au centre de la France.'],
      ],
      { quote: F_ALPES, src: 'cnrtl-alpes' },
      'Les Alpes séparent la France de l’Italie.',
    ),
    libre(
      'une montagne est une forme de … (un mot : les hauteurs du sol).',
      noms('relief', 'le '),
      [
        ['climat', 'Le climat parle du temps qu’il fait.'],
        ['hydrologie', 'L’hydrologie parle de l’eau.'],
      ],
      { quote: MONTAGNE_DEF, src: 'cnrtl-montagne' },
      'Une montagne est une forme de relief.',
    ),
  ],
  docs: [
    {
      title: 'Une randonnée dans les Alpes',
      lines: [
        'Un groupe marche dans une haute vallée, entouré de sommets.',
        'Le guide dit : « Ici, nous sommes dans la chaîne qui sépare la France de l’Italie. »',
      ],
      qs: [
        {
          q: 'De quelle chaîne parle le guide ?',
          a: 'les Alpes',
          wrong: faux(
            ['les Pyrénées', 'Les Pyrénées sont à la frontière espagnole.'],
            ['les Vosges', 'Les Vosges sont à l’est, près de l’Allemagne.'],
          ),
          quote: F_ALPES,
          explain: 'Les Alpes séparent la France de l’Italie.',
          src: 'cnrtl-alpes',
        },
        {
          q: 'Comment appelle-t-on l’ensemble des sommets autour d’eux ?',
          a: 'un massif',
          wrong: faux(
            ['un fleuve', 'Un fleuve est un cours d’eau.'],
            ['une chaîne', 'Une chaîne est toute longue ; ici, les sommets sont groupés : c’est un massif.'],
          ),
          quote: MASSIF_DEF,
          explain: 'Un ensemble de montagnes groupées est un massif.',
          src: 'cnrtl-massif',
        },
      ],
    },
    {
      title: 'Au pied du mont Blanc',
      lines: ['Une classe visite la région du mont Blanc.', 'Sur la carte, elle lit : « massif du Mont-Blanc ».'],
      qs: [
        {
          q: 'Que désigne « massif du Mont-Blanc » sur la carte ?',
          a: 'les hauteurs groupées autour du mont Blanc',
          wrong: faux(
            ['une seule montagne', '« Massif » désigne un ensemble de hauteurs.'],
            ['une ville', 'Un massif n’est pas une ville.'],
          ),
          quote: MONT_BLANC_DEF,
          explain: 'Le massif du Mont-Blanc réunit les hauteurs autour du mont Blanc.',
          src: 'cnrtl-massif',
        },
        {
          q: 'Et une montagne, c’est une forme de…',
          a: 'relief',
          wrong: faux(
            ['climat', 'Le climat, c’est le temps qu’il fait.'],
            ['végétation', 'La végétation, ce sont les plantes.'],
          ),
          quote: MONTAGNE_DEF,
          explain: 'Une montagne est une forme de relief.',
          src: 'cnrtl-montagne',
        },
      ],
    },
  ],
  sources: ['cnrtl-massif', 'cnrtl-montagne', 'cnrtl-alpes', 'cnrtl-chaine'],
};

// ——— Notion 4 : les mers et océans bordant la France ———

const G_OCEAN = 'geoconfluences-ocean';
const A_OCEAN = 'academie-ocean';

const Q_OCEAN = "La vaste étendue d'eau salée qui couvre à peu près les trois quarts de la surface de la Terre.";
const Q_OCEANS = "L'océan Atlantique. L'océan Pacifique. L'océan Indien. L'océan Glacial arctique.";
const Q_COUVRE = "L'Océan mondial couvre 70,8 % de la surface de la Terre";
const MER_VS_OCEAN = "La mer se distingue de l'océan par une extension plus grande des plates-formes continentales";
const MER_BORDIERE =
  'C’est en général une mer bordée par un rivage ou mer épicontinentale ou bordière, comme la mer du Nord ou la mer de Norvège';

const OCEANS_MONDE = ['atlantique', 'pacifique', 'indien', 'arctique'];

const carteMers = (rng: Rng, level: Level): QuestionDraft => {
  const hint = 'La France est en Europe, à l’ouest : cherche l’océan qui la borde à l’ouest du planisphère.';
  if (level <= 2) {
    return repereA(rng, 'monde', { pool: OCEANS_MONDE, n: level === 1 ? 3 : 4, quoi: 'quel océan' }, hint);
  }
  const lieux = OCEANS_MONDE.map((zone) => ({
    zone,
    cible: `l’${zoneName('monde', zone)?.replace('Océan', 'océan') ?? zone}`,
  }));
  if (level === 3) {
    return toucher(rng, 'monde', lieux, (l) => `Touche ${l.cible} sur le planisphère.`, hint);
  }
  if (level === 4) {
    return toucher(rng, 'monde', lieux, (l) => `Sans aide : localise ${l.cible}.`, hint);
  }
  return troisReperes(rng, 'monde', lieux, hint);
};

const mersOceans: Notion = {
  classe: 'CM2',
  programme: PROGRAMME_C3_2026,
  id: 'gcm1-mers-oceans',
  title: 'Les mers et océans bordant la France',
  hint: 'Une immense étendue d’eau, ou seulement une partie près d’un rivage ?',
  memo: [
    'L’**océan** est une vaste étendue d’eau salée ; la **mer** en est une partie, près des côtes.',
    'En France : la Dives se jette dans la Manche, la Têt dans le **golfe** du Lion (Méditerranée).',
    'L’océan Atlantique borde la France à l’ouest.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'La Méditerranée est une mer intercontinentale, comme la mer des Caraïbes.',
      source: G_MER,
      citation: MER_INTER,
    },
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’un océan ?',
      a: 'une vaste étendue d’eau salée',
      wrong: faux(
        ['une vaste étendue de terre', 'Une vaste étendue de terre est un continent.'],
        ['un grand cours d’eau', 'Un grand cours d’eau est un fleuve.'],
        ['un lac de montagne', 'Un lac est bien plus petit et entouré de terre.'],
      ),
      gap: ['L’océan est une vaste étendue d’eau ', '.', ['salée', 'salee']],
      choix: ['salée', 'douce', 'froide'],
      quote: Q_OCEAN,
      explain: 'L’océan est de l’eau salée qui couvre la plus grande partie de la Terre.',
      src: A_OCEAN,
    },
    {
      q: 'Qu’est-ce qui distingue une mer de l’océan ?',
      a: 'elle est près des côtes, sur la plate-forme continentale',
      wrong: faux(
        ['une mer est toujours fermée, sans ouverture', 'La plupart des mers communiquent avec l’océan.'],
        ['une mer est plus grande qu’un océan', 'C’est l’inverse : la mer est une partie de l’océan.'],
        ['une mer est de l’eau douce', 'La mer est de l’eau salée.'],
      ),
      gap: ['La mer est la partie de l’océan qui borde les terres, près des ', '.', ['côtes']],
      quote: MER_VS_OCEAN,
      explain: 'La mer est la partie de l’océan qui borde les terres.',
      src: G_MER,
    },
    {
      q: 'La mer du Nord est citée comme exemple de…',
      a: 'mer bordière, près d’un rivage',
      wrong: faux(
        ['mer fermée, sans aucun contact avec l’océan', 'La mer du Nord communique avec l’océan.'],
        ['mer intercontinentale', 'Une mer intercontinentale est séparée des continents, comme la Méditerranée.'],
        ['océan', 'La mer du Nord est une mer, une partie de l’océan.'],
      ),
      gap: ['La mer du Nord est une mer ', ' : elle borde un rivage.', ['bordière', 'bordiere']],
      quote: MER_BORDIERE,
      explain: 'La mer du Nord est une mer bordière : elle est près du rivage.',
      src: G_MER,
    },
    {
      q: 'La Méditerranée est citée comme exemple de…',
      a: 'mer intercontinentale',
      wrong: faux(
        ['mer bordière, comme la mer du Nord', 'La Méditerranée est nettement séparée des continents.'],
        ['mer fermée', 'La Méditerranée communique avec l’océan Atlantique.'],
        ['océan', 'La Méditerranée est une mer.'],
      ),
      gap: ['La Méditerranée est une mer ', ' : entre plusieurs continents.', ['intercontinentale']],
      quote: MER_INTER,
      explain: 'La Méditerranée est une mer intercontinentale.',
      src: G_MER,
    },
    {
      q: 'Dans quelle mer se jette la Dives ?',
      a: 'la Manche',
      wrong: faux(
        ['la mer Méditerranée', 'C’est la Têt qui se jette dans le golfe du Lion, en Méditerranée.'],
        ['l’océan Atlantique', 'La Dives se jette dans la Manche.'],
        ['la mer du Nord', 'La mer du Nord est plus à l’est.'],
      ),
      gap: ['La Dives se jette dans la ', '.', ['Manche']],
      quote: F_DIVES,
      explain: 'La Dives se jette dans la Manche après 105 kilomètres.',
      src: G_FLEUVE,
    },
    {
      q: 'Où se jette la Têt ?',
      a: 'le golfe du Lion, en mer Méditerranée',
      wrong: faux(
        ['la Manche', 'C’est la Dives qui se jette dans la Manche.'],
        ['le golfe de Gascogne', 'Le golfe de Gascogne est sur l’Atlantique.'],
        ['la mer du Nord', 'La Têt coule vers le sud, en Méditerranée.'],
      ),
      gap: ['La Têt se jette dans le ', ' (Méditerranée).', ['golfe du Lion', 'golfe du Lion']],
      quote: F_TET,
      explain: 'La Têt se jette dans le golfe du Lion, en Méditerranée.',
      src: G_FLEUVE,
    },
    {
      q: 'Quelle part de la surface de la Terre l’Océan mondial couvre-t-il ?',
      a: '70,8 %',
      wrong: faux(
        ['un quart', 'Un quart, c’est environ la part des terres émergées.'],
        ['10 %', 'C’est beaucoup trop peu : l’eau salée domine.'],
        ['la totalité', 'Il reste les continents.'],
      ),
      gap: ['L’Océan mondial couvre ', ' % de la surface de la Terre.', ['70,8', '70.8', '71']],
      choix: ['70,8', '25', '10'],
      quote: Q_COUVRE,
      explain: 'L’Océan mondial couvre 70,8 % de la surface de la Terre.',
      src: G_OCEAN,
    },
    {
      q: 'Parmi ces noms, lequel est un océan ?',
      a: 'l’océan Atlantique',
      wrong: faux(
        ['la mer Méditerranée', 'La Méditerranée est une mer.'],
        ['la Manche', 'La Manche est une mer.'],
        ['le golfe du Lion', 'Un golfe est une partie de mer.'],
      ),
      gap: ['Parmi les océans : Pacifique, Indien, Arctique et l’océan ', '.', ['Atlantique']],
      quote: Q_OCEANS,
      explain: 'L’Atlantique est l’océan qui borde la France à l’ouest.',
      src: A_OCEAN,
    },
  ],
  paires3: [
    ['Océan', 'vaste étendue d’eau salée'],
    ['Mer', 'partie de l’océan, près des côtes'],
    ['La Manche', 'mer où se jette la Dives'],
  ],
  paires5: [
    ['Océan Atlantique', 'océan qui borde la France à l’ouest'],
    ['Mer du Nord', 'mer bordière'],
    ['Méditerranée', 'mer intercontinentale'],
    ['Golfe du Lion', 'où se jette la Têt'],
    ['Océan mondial', 'couvre 70,8 % de la Terre'],
  ],
  libres: [
    libre(
      'comment appelle-t-on une vaste étendue d’eau salée qui couvre les trois quarts de la Terre ? (un mot).',
      noms('océan', 'l’', 'le ', 'un '),
      [
        ['mer', 'La mer est une partie de l’océan, près des côtes.'],
        ['lac', 'Un lac est entouré de terre.'],
      ],
      { quote: Q_OCEAN, src: A_OCEAN },
      'C’est l’océan.',
    ),
    libre(
      'dans quelle mer se jette la Dives ? (un nom).',
      noms('Manche', 'la '),
      [
        ['la Méditerranée', 'C’est la Têt qui se jette dans le golfe du Lion, en Méditerranée.'],
        ['l’Atlantique', 'La Dives se jette dans la Manche.'],
      ],
      { quote: F_DIVES, src: G_FLEUVE },
      'La Dives se jette dans la Manche.',
    ),
    libre(
      'dans quel golfe se jette la Têt, en Méditerranée ? (un nom).',
      ['le golfe du Lion', 'golfe du Lion'],
      [
        ['le golfe de Gascogne', 'La Têt se jette dans le golfe du Lion.'],
        ['la Manche', 'C’est la Dives qui se jette dans la Manche.'],
      ],
      { quote: F_TET, src: G_FLEUVE },
      'La Têt se jette dans le golfe du Lion.',
    ),
  ],
  docs: [
    {
      title: 'Une lettre de vacances',
      lines: [
        '« Nous sommes en vacances au bord de la Manche, en Normandie. »',
        '« La rivière Dives se jette dans la mer, près de chez nous. »',
      ],
      qs: [
        {
          q: 'Dans quelle mer se jette la Dives, d’après la lettre ?',
          a: 'la Manche',
          wrong: faux(
            ['la mer du Nord', 'La lettre dit la Manche.'],
            ['la Méditerranée', 'La Méditerranée est au sud de la France.'],
          ),
          quote: F_DIVES,
          explain: 'La Dives se jette dans la Manche.',
          src: G_FLEUVE,
        },
        {
          q: 'Comment appelle-t-on une mer qui borde un rivage, comme la mer du Nord ?',
          a: 'une mer bordière',
          wrong: faux(
            ['un océan', 'La mer du Nord est une mer, une partie de l’océan.'],
            ['une mer fermée', 'La mer du Nord communique avec l’océan.'],
          ),
          quote: MER_BORDIERE,
          explain: 'La mer du Nord est une mer bordière : elle borde un rivage.',
          src: G_MER,
        },
      ],
    },
    {
      title: 'En classe, devant le planisphère',
      lines: [
        'Un élève montre du doigt l’ouest de la France sur le planisphère.',
        'Il lit à voix haute la liste des océans : Atlantique, Pacifique, Indien, Arctique.',
      ],
      qs: [
        {
          q: 'Quel océan borde la France à l’ouest ?',
          a: 'l’océan Atlantique',
          wrong: faux(
            ['l’océan Pacifique', 'Le Pacifique est de l’autre côté de l’Amérique.'],
            ['l’océan Indien', 'L’Indien est près de l’Inde, au sud de l’Asie.'],
          ),
          quote: Q_OCEANS,
          explain: 'L’Atlantique est l’océan qui borde la France à l’ouest.',
          src: A_OCEAN,
        },
        {
          q: 'Quelle part de la Terre l’Océan mondial couvre-t-il ?',
          a: '70,8 %',
          wrong: faux(['un quart', 'Un quart, c’est la part des terres.'], ['10 %', 'C’est beaucoup trop peu.']),
          quote: Q_COUVRE,
          explain: 'L’Océan mondial couvre 70,8 % de la surface de la Terre.',
          src: G_OCEAN,
        },
      ],
    },
  ],
  sources: [G_MER, G_OCEAN, A_OCEAN, G_FLEUVE],
  carte: carteMers,
};

export const NOTIONS: readonly Notion[] = [regions, fleuves, massifs, mersOceans];

/** La notion des régions existait en 3 niveaux : même identifiant, nouvelle version. */
export const SKILLS: readonly Skill[] = NOTIONS.map((n) =>
  n.id === 'gcm1-regions' ? { ...notion(n), version: 2 } : notion(n),
);
