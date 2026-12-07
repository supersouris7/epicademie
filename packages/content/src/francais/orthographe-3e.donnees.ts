/**
 * Données du chapitre « Orthographe (type brevet) » (3e) : faits cités (identifiant de source et citation exacte) et
 * phrases écrites pour l'exercice. Toutes les formes (verbes, participes) sont écrites en entier ou construites par
 * une règle régulière, et contrôlées par le test du chapitre. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import { faitAccords3e } from './accords-3e.donnees.ts';
import { faitAccords4e } from './accords-4e.donnees.ts';
import { faitAccords } from './accords-5e.donnees.ts';
import type { Fait } from './phrases.donnees.ts';
import { faitVocabulaire4e } from './vocabulaire-4e.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';

const faits = new Map<string, Fait>();
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id, source, citation });
  return id;
};

/** Fait nouveau de ce chapitre, ou fait déjà enregistré pour les accords (3e, 4e, 5e) ou le vocabulaire (4e). */
export const faitOrthographe3e = (id: string): Fait => {
  const f = faits.get(id);
  if (f) return f;
  for (const cherche of [faitAccords3e, faitAccords4e, faitAccords, faitVocabulaire4e]) {
    try {
      return cherche(id);
    } catch {
      /* fait inconnu de ce registre : on essaie le suivant */
    }
  }
  throw new Error(`fait inconnu : ${id}`);
};
export const faitsOrthographe3e = (...ids: readonly string[]): Fait[] => ids.map(faitOrthographe3e);
const sens = (type: Sens['type'], text: string, id: string): Sens => {
  const { source, citation } = faitOrthographe3e(id);
  return { type, text, source, citation };
};
export const TOUS_LES_FAITS_ORTHOGRAPHE_3E = (): readonly Fait[] => [...faits.values()];

// ───────────────────────── Programme ─────────────────────────

fait('o3-prog-morphologie', PROGRAMME, 'Exploiter les connaissances morphologiques des mots.');
fait(
  'o3-prog-homophones',
  PROGRAMME,
  'Consolider les réflexes orthographiques pour orthographier les homophones lexicaux.',
);
fait(
  'o3-prog-sujet',
  PROGRAMME,
  'Maitriser l’accord sujet-verbe dans des cas complexes (pronom collectif ou distributif comme sujet, groupe nominal incluant un complément du nom).',
);
fait(
  'o3-prog-dictee',
  PROGRAMME,
  'Des dictées de modalités diverses et des copies, réemployant le vocabulaire étudié, sont régulièrement menées dans le cadre de la classe.',
);
fait(
  'o3-prog-rituels',
  PROGRAMME,
  'Les élèves automatisent progressivement leurs connaissances et leurs compétences grâce à des rituels (phrase dictée, énoncé erroné à corriger, etc.).',
);

// ───────────────────────── 1. Accords pièges (verbe et sujet) ─────────────────────────

export const PERSONNES = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;
const ENDINGS = ['e', 'es', 'e', 'ons', 'ez', 'ent'] as const;
const ORDINAL = [
  '1re personne du singulier',
  '2e personne du singulier',
  '3e personne du singulier',
  '1re personne du pluriel',
  '2e personne du pluriel',
  '3e personne du pluriel',
] as const;
export const ordinal = (i: number): string => ORDINAL[i] ?? '';

/** Présent de l'indicatif d'un verbe régulier en -er (sans changement de radical). */
export const conjuguer = (inf: string, personne: number): string => `${inf.slice(0, -2)}${ENDINGS[personne] ?? ''}`;

export type CasAccord = 'complément' | 'incise' | 'qui' | 'coordonné';

export interface PhraseAccord {
  readonly cas: CasAccord;
  readonly avant: string;
  readonly apres: string;
  readonly inf: string;
  /** Personne attendue (0 à 5, indices de `PERSONNES`). */
  readonly idx: number;
  /** Personne vers laquelle le piège attire (mot voisin du verbe, autre sujet…). */
  readonly piege: number;
  readonly pourquoi: string;
}

const COMPLEMENT = (nom: string, compl: string, nombre: 'singulier' | 'pluriel') =>
  `Le sujet est « ${nom} », au ${nombre} : « ${compl} » n’est que le complément du nom.`;
const INCISE = (nom: string, proche: string, nombre: 'singulier' | 'pluriel') =>
  `Le sujet est « ${nom} », au ${nombre} : le verbe s’accorde avec lui, pas avec « ${proche} » placé juste avant.`;
const QUI = (mot: string, p: string) => `Le pronom « qui » reprend « ${mot} » : le verbe est à la ${p}.`;
const COORD_NOUS = 'Quand « moi » est coordonné à un autre sujet, le verbe se met à la 1re personne du pluriel.';
const COORD_VOUS = 'Quand « toi » est joint à un sujet de 3e personne, le verbe se met à la 2e personne du pluriel.';

export const PHRASES_ACCORD: readonly PhraseAccord[] = [
  {
    cas: 'complément',
    avant: 'Le chant des oiseaux',
    inf: 'réveiller',
    apres: 'tout le village.',
    idx: 2,
    piege: 5,
    pourquoi: COMPLEMENT('chant', 'oiseaux', 'singulier'),
  },
  {
    cas: 'complément',
    avant: 'Les cris de l’enfant',
    inf: 'résonner',
    apres: 'dans toute la maison.',
    idx: 5,
    piege: 2,
    pourquoi: COMPLEMENT('cris', 'l’enfant', 'pluriel'),
  },
  {
    cas: 'complément',
    avant: 'Le bruit des vagues',
    inf: 'rassurer',
    apres: 'le petit nageur.',
    idx: 2,
    piege: 5,
    pourquoi: COMPLEMENT('bruit', 'vagues', 'singulier'),
  },
  {
    cas: 'complément',
    avant: 'Les fleurs du jardin',
    inf: 'embaumer',
    apres: 'toute la rue.',
    idx: 5,
    piege: 2,
    pourquoi: COMPLEMENT('fleurs', 'jardin', 'pluriel'),
  },
  {
    cas: 'complément',
    avant: 'La liste des invités',
    inf: 'rester',
    apres: 'sur la table.',
    idx: 2,
    piege: 5,
    pourquoi: COMPLEMENT('liste', 'invités', 'singulier'),
  },
  {
    cas: 'complément',
    avant: 'Les voisins de ma tante',
    inf: 'arriver',
    apres: 'demain matin.',
    idx: 5,
    piege: 2,
    pourquoi: COMPLEMENT('voisins', 'ma tante', 'pluriel'),
  },
  {
    cas: 'incise',
    avant: 'Les enfants, malgré la pluie,',
    inf: 'jouer',
    apres: 'dans la cour.',
    idx: 5,
    piege: 2,
    pourquoi: INCISE('enfants', 'pluie', 'pluriel'),
  },
  {
    cas: 'incise',
    avant: 'Le chien, malgré ses blessures,',
    inf: 'garder',
    apres: 'la maison.',
    idx: 2,
    piege: 5,
    pourquoi: INCISE('chien', 'blessures', 'singulier'),
  },
  {
    cas: 'incise',
    avant: 'Mes cousins, après la fête,',
    inf: 'rentrer',
    apres: 'chez eux.',
    idx: 5,
    piege: 2,
    pourquoi: INCISE('cousins', 'fête', 'pluriel'),
  },
  {
    cas: 'incise',
    avant: 'Ma voisine, souvent entourée de ses enfants,',
    inf: 'chanter',
    apres: 'dans l’escalier.',
    idx: 2,
    piege: 5,
    pourquoi: INCISE('voisine', 'enfants', 'singulier'),
  },
  {
    cas: 'incise',
    avant: 'Les élèves, à la fin du cours,',
    inf: 'emballer',
    apres: 'leurs affaires.',
    idx: 5,
    piege: 2,
    pourquoi: INCISE('élèves', 'cours', 'pluriel'),
  },
  {
    cas: 'incise',
    avant: 'Le facteur, malgré les chiens,',
    inf: 'arriver',
    apres: 'toujours à l’heure.',
    idx: 2,
    piege: 5,
    pourquoi: INCISE('facteur', 'chiens', 'singulier'),
  },
  {
    cas: 'qui',
    avant: 'C’est toi qui',
    inf: 'aider',
    apres: 'ton frère.',
    idx: 1,
    piege: 2,
    pourquoi: QUI('toi', '2e personne du singulier'),
  },
  {
    cas: 'qui',
    avant: 'C’est nous qui',
    inf: 'arriver',
    apres: 'les premiers.',
    idx: 3,
    piege: 5,
    pourquoi: QUI('nous', '1re personne du pluriel'),
  },
  {
    cas: 'qui',
    avant: 'C’est vous qui',
    inf: 'décider',
    apres: 'de l’heure du départ.',
    idx: 4,
    piege: 5,
    pourquoi: QUI('vous', '2e personne du pluriel'),
  },
  {
    cas: 'qui',
    avant: 'Ce sont eux qui',
    inf: 'garder',
    apres: 'les clés.',
    idx: 5,
    piege: 2,
    pourquoi: QUI('eux', '3e personne du pluriel'),
  },
  {
    cas: 'qui',
    avant: 'Moi qui',
    inf: 'habiter',
    apres: 'près de la gare, je connais bien le quartier.',
    idx: 0,
    piege: 1,
    pourquoi: QUI('moi', '1re personne du singulier'),
  },
  {
    cas: 'qui',
    avant: 'Toi qui',
    inf: 'danser',
    apres: 'si bien, apprends-moi quelques pas.',
    idx: 1,
    piege: 2,
    pourquoi: QUI('toi', '2e personne du singulier'),
  },
  {
    cas: 'coordonné',
    avant: 'Toi et moi',
    inf: 'travailler',
    apres: 'ensemble ce soir.',
    idx: 3,
    piege: 5,
    pourquoi: COORD_NOUS,
  },
  {
    cas: 'coordonné',
    avant: 'Mon frère et moi',
    inf: 'jouer',
    apres: 'au ballon.',
    idx: 3,
    piege: 5,
    pourquoi: COORD_NOUS,
  },
  {
    cas: 'coordonné',
    avant: 'Ma sœur et moi',
    inf: 'habiter',
    apres: 'chez nos grands-parents.',
    idx: 3,
    piege: 5,
    pourquoi: COORD_NOUS,
  },
  {
    cas: 'coordonné',
    avant: 'Le professeur et toi',
    inf: 'écouter',
    apres: 'la lecture.',
    idx: 4,
    piege: 5,
    pourquoi: COORD_VOUS,
  },
  {
    cas: 'coordonné',
    avant: 'Toi et lui',
    inf: 'arriver',
    apres: 'en retard.',
    idx: 4,
    piege: 5,
    pourquoi: COORD_VOUS,
  },
];

export const SENS_ACCORDS_PIEGES: readonly Sens[] = [
  sens('savais-tu', 'Après « qui », le verbe prend la même personne que le mot que « qui » remplace.', 'qui-personne'),
  sens(
    'histoire',
    'En ancien français, on disait « je qui vous parle » ; aujourd’hui, on dit « moi qui vous parle ».',
    'qui-histoire',
  ),
];

// ───────────────────────── 2. Homophones lexicaux ─────────────────────────

export interface MotHomophone {
  readonly mot: string;
  /** Sens en quelques mots, montré à l'élève. */
  readonly definition: string;
  readonly avant: string;
  readonly apres: string;
  readonly faitId: string;
}

export type PaireHomophone = readonly [MotHomophone, MotHomophone];

export const PAIRES_HOMOPHONES: readonly PaireHomophone[] = [
  [
    {
      mot: 'censé',
      definition: 'supposé faire quelque chose',
      avant: 'Le facteur est ',
      apres: ' arriver avant midi.',
      faitId: fait(
        'o3-cense',
        'academie-cense',
        'Qui est supposé, présumé, réputé faire, avoir fait, devoir faire quelque chose.',
      ),
    },
    {
      mot: 'sensé',
      definition: 'qui a du bon sens, raisonnable',
      avant: 'Ce plan est très ',
      apres: ' : il tient compte de tous les risques.',
      faitId: fait(
        'o3-sense',
        'academie-sense',
        'Qui a du jugement, dont les actes et les paroles sont conformes à la raison, au bon sens.',
      ),
    },
  ],
  [
    {
      mot: 'cession',
      definition: 'action de transférer un bien à quelqu’un',
      avant: 'La ',
      apres: ' de ce terrain à la commune a été signée hier.',
      faitId: fait(
        'o3-cession',
        'academie-cession',
        'Action de transférer un bien, un droit dont on est propriétaire ou titulaire.',
      ),
    },
    {
      mot: 'session',
      definition: 'période pendant laquelle un jury siège',
      avant: 'La ',
      apres: ' d’examen de juin commence lundi.',
      faitId: fait(
        'o3-session',
        'academie-session',
        'Période pendant laquelle siège un jury d’examen d’une université',
      ),
    },
  ],
  [
    {
      mot: 'éminent',
      definition: 'qui se distingue des autres',
      avant: 'Un ',
      apres: ' professeur donnera la conférence.',
      faitId: fait('o3-eminent', 'academie-eminent', 'Qui se distingue, qui s’élève au-dessus des autres.'),
    },
    {
      mot: 'imminent',
      definition: 'qui va se produire très bientôt',
      avant: 'Attention, le départ du train est ',
      apres: '.',
      faitId: fait('o3-imminent', 'academie-imminent', 'Qui menace de survenir très prochainement.'),
    },
  ],
  [
    {
      mot: 'amande',
      definition: 'fruit de l’amandier',
      avant: 'Il croque une ',
      apres: ' grillée.',
      faitId: fait('o3-amande', 'academie-amande', 'Fruit de l’amandier, de forme oblongue'),
    },
    {
      mot: 'amende',
      definition: 'somme d’argent à payer comme punition',
      avant: 'Le conducteur a payé une ',
      apres: ' pour excès de vitesse.',
      faitId: fait(
        'o3-amende',
        'academie-amende',
        'Peine pécuniaire principale ou accessoire infligée en cas d’infraction, de délit ou de crime.',
      ),
    },
  ],
  [
    {
      mot: 'cygne',
      definition: 'grand oiseau aquatique au long cou',
      avant: 'Un ',
      apres: ' blanc glisse sur l’étang.',
      faitId: fait(
        'o3-cygne',
        'academie-cygne',
        'Grand oiseau palmipède aquatique de la famille des Anatidés, au cou long et souple',
      ),
    },
    {
      mot: 'signe',
      definition: 'ce qui annonce une chose',
      avant: 'Ce nuage noir est un ',
      apres: ' d’orage.',
      faitId: fait(
        'o3-signe',
        'academie-signe',
        'Ce qui témoigne de l’existence, de la réalité d’une chose ou avertit de sa survenue, de sa réalisation prochaine.',
      ),
    },
  ],
  [
    {
      mot: 'compte',
      definition: 'action de compter',
      avant: 'Ma sœur fait le ',
      apres: ' de ses billes avant de les ranger.',
      faitId: 'v4-hom-compte',
    },
    {
      mot: 'conte',
      definition: 'court récit imaginaire',
      avant: 'Avant de dormir, grand-père lit un ',
      apres: ' merveilleux.',
      faitId: 'v4-hom-conte',
    },
  ],
];

export const SENS_HOMOPHONES_3E: readonly Sens[] = [
  sens('savais-tu', 'Quand on est « censé » faire quelque chose, on est supposé le faire.', 'o3-cense'),
];

// ───────────────────────── 3. Participe passé ─────────────────────────

export type CasParticipe = 'être' | 'avoir-après' | 'avoir-avant' | 'pronominal';

export interface PhraseParticipe {
  readonly cas: CasParticipe;
  readonly avant: string;
  readonly apres: string;
  readonly inf: string;
  /** Masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
  readonly formes: readonly [string, string, string, string];
  /** Indice de la forme juste dans `formes`. */
  readonly bon: 0 | 1 | 2 | 3;
  readonly pourquoi: string;
  readonly fait: string;
}

const ETRE = (sujet: string, genre: string) =>
  `Avec « être », le participe s’accorde avec le sujet « ${sujet} » (${genre}).`;
const APRES = (cod: string) => `Avec « avoir », le COD « ${cod} » est placé après le participe : il ne s’accorde pas.`;
const AVANT = (mot: string, cod: string, genre: string) =>
  `Le COD « ${cod} » reprend « ${mot} » (${genre}) et se place avant le participe : il s’accorde.`;

const f = (
  ...[cas, avant, inf, apres, formes, bon, pourquoi, faitId]: readonly [
    CasParticipe,
    string,
    string,
    string,
    PhraseParticipe['formes'],
    PhraseParticipe['bon'],
    string,
    string,
  ]
): PhraseParticipe => ({ cas, avant, inf, apres, formes, bon, pourquoi, fait: faitId });

export const PHRASES_PARTICIPE: readonly PhraseParticipe[] = [
  f(
    'être',
    'Les photos sont ',
    'coller',
    ' dans l’album.',
    ['collé', 'collée', 'collés', 'collées'],
    3,
    ETRE('photos', 'féminin pluriel'),
    'k5-pp-etre',
  ),
  f(
    'être',
    'Ma sœur est ',
    'arriver',
    ' à la gare.',
    ['arrivé', 'arrivée', 'arrivés', 'arrivées'],
    1,
    ETRE('sœur', 'féminin singulier'),
    'k5-pp-etre',
  ),
  f(
    'être',
    'Les livres sont ',
    'ranger',
    ' sur l’étagère.',
    ['rangé', 'rangée', 'rangés', 'rangées'],
    2,
    ETRE('livres', 'masculin pluriel'),
    'k5-pp-etre',
  ),
  f(
    'être',
    'La porte est ',
    'fermer',
    ' par le vent.',
    ['fermé', 'fermée', 'fermés', 'fermées'],
    1,
    ETRE('porte', 'féminin singulier'),
    'k5-pp-etre',
  ),
  f(
    'être',
    'Mes cousins sont ',
    'tomber',
    ' hier soir.',
    ['tombé', 'tombée', 'tombés', 'tombées'],
    2,
    ETRE('cousins', 'masculin pluriel'),
    'k5-pp-etre',
  ),
  f(
    'être',
    'Les voisines sont ',
    'partir',
    ' en vacances.',
    ['parti', 'partie', 'partis', 'parties'],
    3,
    ETRE('voisines', 'féminin pluriel'),
    'k5-pp-etre',
  ),
  f(
    'avoir-après',
    'Les élèves ont ',
    'ranger',
    ' leurs cartables dans le couloir.',
    ['rangé', 'rangée', 'rangés', 'rangées'],
    0,
    APRES('leurs cartables'),
    'k5-pp-apres',
  ),
  f(
    'avoir-après',
    'Elle a ',
    'poser',
    ' les clés sur la table.',
    ['posé', 'posée', 'posés', 'posées'],
    0,
    APRES('les clés'),
    'k5-pp-apres',
  ),
  f(
    'avoir-après',
    'Mes parents ont ',
    'acheter',
    ' une maison.',
    ['acheté', 'achetée', 'achetés', 'achetées'],
    0,
    APRES('une maison'),
    'k5-pp-apres',
  ),
  f(
    'avoir-après',
    'Ma tante a ',
    'préparer',
    ' deux tartes pour le dîner.',
    ['préparé', 'préparée', 'préparés', 'préparées'],
    0,
    APRES('deux tartes'),
    'k5-pp-apres',
  ),
  f(
    'avoir-avant',
    'Les pommes que j’ai ',
    'cueillir',
    ' sont délicieuses.',
    ['cueilli', 'cueillie', 'cueillis', 'cueillies'],
    3,
    AVANT('pommes', 'que', 'féminin pluriel'),
    'k5-pp-avoir',
  ),
  f(
    'avoir-avant',
    'La lettre que tu as ',
    'écrire',
    ' est arrivée.',
    ['écrit', 'écrite', 'écrits', 'écrites'],
    1,
    AVANT('lettre', 'que', 'féminin singulier'),
    'k5-pp-avoir',
  ),
  f(
    'avoir-avant',
    'Les chansons qu’il a ',
    'chanter',
    ' sont connues.',
    ['chanté', 'chantée', 'chantés', 'chantées'],
    3,
    AVANT('chansons', 'qu’', 'féminin pluriel'),
    'k5-pp-avoir',
  ),
  f(
    'avoir-avant',
    'Les jeux que nous avons ',
    'emprunter',
    ' sont à vous.',
    ['emprunté', 'empruntée', 'empruntés', 'empruntées'],
    2,
    AVANT('jeux', 'que', 'masculin pluriel'),
    'k5-pp-avoir',
  ),
  f(
    'avoir-avant',
    'Tes cousines ? Je les ai ',
    'voir',
    ' hier.',
    ['vu', 'vue', 'vus', 'vues'],
    3,
    AVANT('tes cousines', 'les', 'féminin pluriel'),
    'k5-pp-place',
  ),
  f(
    'pronominal',
    'Les chats se sont ',
    'laver',
    ' près du feu.',
    ['lavé', 'lavée', 'lavés', 'lavées'],
    2,
    'Le COD « se » reprend le sujet « chats » (masculin pluriel) et se place avant : le participe s’accorde.',
    'pp-sujet',
  ),
  f(
    'pronominal',
    'Ma sœur s’est ',
    'coiffer',
    ' devant le miroir.',
    ['coiffé', 'coiffée', 'coiffés', 'coiffées'],
    1,
    'Le COD « se » reprend le sujet « sœur » (féminin singulier) et se place avant : le participe s’accorde.',
    'pp-sujet',
  ),
  f(
    'pronominal',
    'Mes frères se sont ',
    'lever',
    ' en retard.',
    ['levé', 'levée', 'levés', 'levées'],
    2,
    'Le COD « se » reprend le sujet « frères » (masculin pluriel) et se place avant : le participe s’accorde.',
    'pp-sujet',
  ),
  f(
    'pronominal',
    'Elles se sont ',
    'laver',
    ' les mains.',
    ['lavé', 'lavée', 'lavés', 'lavées'],
    0,
    'Le COD « les mains » est placé après le participe : il ne s’accorde pas.',
    'pp-invariable',
  ),
  f(
    'pronominal',
    'Elles se sont ',
    'parler',
    ' hier au téléphone.',
    ['parlé', 'parlée', 'parlés', 'parlées'],
    0,
    'Dans « se parler », « se » est un COI (on parle à quelqu’un) : le participe ne s’accorde pas.',
    'pp-parler',
  ),
  f(
    'pronominal',
    'Les deux amies se sont ',
    'écrire',
    ' un message.',
    ['écrit', 'écrite', 'écrits', 'écrites'],
    0,
    'Ici « se » est un COI (écrire à quelqu’un) et le COD « un message » est après : pas d’accord.',
    'pp-invariable',
  ),
];

export const SENS_PARTICIPE_3E: readonly Sens[] = [
  sens(
    'savais-tu',
    'Si « se » est un complément, le participe ne s’accorde qu’avec un COD placé avant : « Elles se sont lavées ».',
    'pp-cod',
  ),
];

// ───────────────────────── 4. Dictée à choix de formes ─────────────────────────

export type TypeTrou = 'homophone' | 'participe' | 'verbe';

export const NOM_TYPE: Readonly<Record<TypeTrou, string>> = {
  homophone: 'homophone',
  participe: 'participe passé',
  verbe: 'accord du verbe',
};

export const SENS_DICTEE_3E: readonly Sens[] = [
  sens('usage', 'En classe, des dictées réemploient régulièrement le vocabulaire étudié.', 'o3-prog-dictee'),
];
