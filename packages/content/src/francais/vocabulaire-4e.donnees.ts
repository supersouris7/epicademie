/**
 * Données du chapitre « Vocabulaire » (4e) : faits cités et phrases écrites pour l'exercice. Chaque fait porte
 * l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Aucun prénom d'élève réel.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';

const faits = new Map<string, Fait>();
/** Enregistre un fait et renvoie son identifiant. */
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id, source, citation });
  return id;
};

export const faitVocabulaire4e = (id: string): Fait => {
  const f = faits.get(id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};
export const faitsVocabulaire4e = (...ids: readonly string[]): Fait[] => ids.map(faitVocabulaire4e);
const sens = (type: Sens['type'], text: string, faitId: string): Sens => {
  const { source, citation } = faitVocabulaire4e(faitId);
  return { type, text, source, citation };
};
/** Tous les faits du chapitre (utile aux contrôles). */
export const TOUS_LES_FAITS_VOCABULAIRE_4E = (): readonly Fait[] => [...faits.values()];

// ───────────────────────── Programme ─────────────────────────

fait(
  'v4-prog-lexique',
  PROGRAMME,
  'Enrichir son lexique de l’analyse littéraire, en particulier celui du théâtre et du roman.',
);
fait(
  'v4-prog-locutions',
  PROGRAMME,
  'Consolider la connaissance des relations de sens entre les mots (glissements et variations de sens, locutions).',
);
fait(
  'v4-prog-composition',
  PROGRAMME,
  'Consolider la connaissance des relations de forme entre les mots (composition).',
);
fait(
  'v4-prog-intensite',
  PROGRAMME,
  'Maitriser le classement par degré d’intensité et de généralité, et les utiliser à l’écrit et à l’oral.',
);
fait(
  'v4-prog-polysemie',
  PROGRAMME,
  'Analyser en contexte le sens des mots : polysémie et synonymie, antonymie et homonymie, dénotation et connotation.',
);

// ───────────────────────── 1. Lexique du théâtre et du roman ─────────────────────────

export type Domaine = 'théâtre' | 'roman';

export interface Terme {
  readonly mot: string;
  readonly genre: 'm' | 'f';
  readonly domaine: Domaine;
  /** Définition simple, à compléter dans la consigne (« … : ce que dit… »). */
  readonly definition: string;
  /** Définition très courte, pour rappeler la réponse d'une association. */
  readonly court: string;
  /** Explication donnée à l'élève qui l'a choisi à tort. */
  readonly piege: string;
  /** Une situation où le mot est la seule bonne réponse (sans article : il se place avant le trou). */
  readonly situation: { readonly avant: string; readonly apres: string };
  readonly faitId: string;
}

const terme = (t: Terme): Terme => t;

export const TERMES: readonly Terme[] = [
  terme({
    mot: 'réplique',
    court: 'ce que dit un personnage à son tour',
    genre: 'f',
    domaine: 'théâtre',
    definition: 'ce que dit un personnage quand vient son tour de parler, dans un dialogue',
    piege: 'Une réplique, c’est ce que dit un personnage quand vient son tour de parler dans un dialogue.',
    situation: {
      avant: 'Dans le dialogue, un acteur répond en trois mots à son partenaire : c’est sa ',
      apres: ', courte et rapide.',
    },
    faitId: fait('v4-replique', 'academie-replique', 'partie du texte que doit prononcer un acteur dans un dialogue'),
  }),
  terme({
    mot: 'monologue',
    court: 'un personnage seul se parle',
    genre: 'm',
    domaine: 'théâtre',
    definition: 'longue parole d’un personnage seul sur scène, qui se parle à lui-même',
    piege: 'Un monologue, c’est un personnage seul qui se parle longuement à lui-même.',
    situation: {
      avant: 'Seul sur scène, le roi se confie à voix haute à lui-même : on entend son ',
      apres: ' pendant deux minutes.',
    },
    faitId: fait(
      'v4-monologue',
      'academie-monologue',
      'Scène d’une pièce de théâtre où un personnage se parle longuement à lui-même',
    ),
  }),
  terme({
    mot: 'aparté',
    court: 'dit à part soi',
    genre: 'm',
    domaine: 'théâtre',
    definition: 'ce qu’un personnage dit à part soi : le public l’entend, mais pas les autres personnages',
    piege: 'Un aparté, c’est ce qu’un personnage dit à part soi : le public l’entend, mais pas les autres personnages.',
    situation: {
      avant: 'Le valet murmure « Quel menteur ! » vers la salle sans que son maître l’entende : c’est un ',
      apres: '.',
    },
    faitId: fait(
      'v4-aparte',
      'academie-aparte',
      'Ce qu’un acteur dit à part soi et que les personnages en scène sont censés ne pas entendre, mais que le public comprend parfaitement.',
    ),
  }),
  terme({
    mot: 'tirade',
    court: 'longue suite de phrases',
    genre: 'f',
    domaine: 'théâtre',
    definition: 'longue suite de phrases dite par un personnage sans être interrompu',
    piege: 'Une tirade, c’est une longue suite de phrases dite par un personnage que personne n’interrompt.',
    situation: {
      avant:
        'Le héros parle sans s’arrêter pendant deux minutes devant les autres, qui n’osent pas l’interrompre : c’est une ',
      apres: '.',
    },
    faitId: fait(
      'v4-tirade',
      'cnrtl-tirade',
      'Longue suite de phrases ou de vers débitée par un personnage sans qu’il soit interrompu par un de ses interlocuteurs.',
    ),
  }),
  terme({
    mot: 'didascalie',
    court: 'indication aux acteurs',
    genre: 'f',
    domaine: 'théâtre',
    definition: 'indication de l’auteur qui explique aux acteurs comment jouer',
    piege: 'Une didascalie, c’est une indication de l’auteur adressée aux acteurs : elle n’est pas prononcée.',
    situation: {
      avant: 'Dans le texte de la pièce, l’auteur a écrit en italique « Il sort en claquant la porte » : c’est une ',
      apres: ', que l’acteur ne prononce pas.',
    },
    faitId: fait(
      'v4-didascalie',
      'cnrtl-didascalie',
      'Instructions données par un auteur dramatique aux acteurs sur la manière d’interpréter leur rôle',
    ),
  }),
  terme({
    mot: 'quiproquo',
    court: 'malentendu',
    genre: 'm',
    domaine: 'théâtre',
    definition: 'malentendu où l’on prend une personne ou une chose pour une autre',
    piege: 'Un quiproquo, c’est un malentendu : on prend une personne ou une chose pour une autre.',
    situation: {
      avant: 'Le valet prend le roi pour un cuisinier et lui donne des ordres : le public rit de ce ',
      apres: '.',
    },
    faitId: fait(
      'v4-quiproquo',
      'academie-quiproquo',
      'Méprise qui consiste à prendre une personne, une chose pour une autre et crée une situation confuse, embrouillée.',
    ),
  }),
  terme({
    mot: 'narrateur',
    court: 'celui qui raconte',
    genre: 'm',
    domaine: 'roman',
    definition: 'celui qui raconte l’histoire, souvent à la première personne',
    piege: 'Le narrateur, c’est celui qui raconte l’histoire, souvent à la première personne.',
    situation: {
      avant: 'Dans ce roman, un vieux marin raconte l’histoire en disant « je » : c’est le ',
      apres: '.',
    },
    faitId: fait('v4-narrateur', 'academie-narrateur', 'celui ou celle qui mène le récit à la première personne'),
  }),
  terme({
    mot: 'intrigue',
    court: 'les incidents de l’histoire',
    genre: 'f',
    domaine: 'roman',
    definition: 'ensemble des incidents qui forment l’action d’une histoire et mènent à sa fin',
    piege: 'L’intrigue, c’est l’ensemble des incidents qui forment l’action et mènent à la fin de l’histoire.',
    situation: {
      avant: 'Les fausses pistes, les rencontres et les disparitions s’enchaînent : l’',
      apres: ' de ce roman est difficile à suivre.',
    },
    faitId: fait(
      'v4-intrigue',
      'academie-intrigue',
      'Ensemble des incidents et des péripéties qui forment la trame d’une pièce de théâtre, en constituent l’action et conduisent au dénouement.',
    ),
  }),
  terme({
    mot: 'péripétie',
    court: 'évènement imprévu',
    genre: 'f',
    domaine: 'roman',
    definition: 'évènement imprévu qui change la situation du héros',
    piege: 'Une péripétie, c’est un évènement imprévu qui change la situation du héros.',
    situation: {
      avant: 'Au milieu du voyage, une tempête imprévue change le sort du héros : c’est une ',
      apres: '.',
    },
    faitId: fait(
      'v4-peripetie',
      'academie-peripetie',
      'Dans une œuvre narrative, circonstance imprévue, fait inattendu qui modifie la situation du héros',
    ),
  }),
  terme({
    mot: 'dénouement',
    court: 'fin de l’histoire',
    genre: 'm',
    domaine: 'roman',
    definition: 'fin de l’histoire, où le nœud de l’action se démêle',
    piege: 'Le dénouement, c’est la fin de l’histoire, où le nœud de l’action se démêle.',
    situation: {
      avant: 'À la dernière page, le mystère est enfin résolu et tout s’arrange : c’est le ',
      apres: '.',
    },
    faitId: fait(
      'v4-denouement',
      'academie-denouement',
      'Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l’action',
    ),
  }),
];

export const SENS_LEXIQUE_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « péripétie » vient d’un mot grec qui veut dire « évènement imprévu ».',
    fait('v4-peripetie-grec', 'academie-peripetie', 'Emprunté du grec peripeteia, « évènement imprévu »'),
  ),
];

// ───────────────────────── 2. Locutions et glissements de sens ─────────────────────────

export interface Locution {
  /** Locution à l'infinitif, telle qu'on la lit dans un dictionnaire. */
  readonly forme: string;
  /** Sens figuré. */
  readonly sens: string;
  /** Sens qu'on imagine à tort en lisant les mots un par un. */
  readonly litteral: string;
  /** Phrase d'emploi où la locution est soulignée. */
  readonly phrase: string;
  /** Phrase dont le mot clé est à écrire (« … »), avec l'indice de sens, et le mot attendu. */
  readonly trou: {
    readonly avant: string;
    readonly apres: string;
    readonly mot: string;
    /** Autres mots qui complètent aussi bien la phrase. */
    readonly aussi?: readonly string[];
  };
  readonly faitId: string;
}

export const LOCUTIONS: readonly Locution[] = [
  {
    forme: 'prendre la mouche',
    sens: 'se fâcher sans raison',
    litteral: 'attraper un insecte',
    phrase: 'Pour une simple remarque, ma cousine a pris la mouche.',
    trou: { avant: 'Pour un rien, il se fâche : il prend la ', apres: '.', mot: 'mouche' },
    faitId: fait(
      'v4-loc-mouche',
      'academie-mouche',
      'Prendre la mouche, se piquer, se fâcher mal à propos, ou sans motif.',
    ),
  },
  {
    forme: 'avoir le cafard',
    sens: 'être triste, avoir le moral bas',
    litteral: 'avoir un insecte chez soi',
    phrase: 'Depuis le départ de son ami, mon voisin a le cafard.',
    trou: { avant: 'Elle est triste ce soir : elle a le ', apres: '.', mot: 'cafard', aussi: ['bourdon', 'blues'] },
    faitId: fait('v4-loc-cafard', 'academie-cafard', 'Accès de tristesse, de mélancolie. Avoir le cafard.'),
  },
  {
    forme: 'poser un lapin',
    sens: 'ne pas venir à un rendez-vous',
    litteral: 'offrir un animal',
    phrase: 'Sans prévenir, mon cousin m’a posé un lapin devant le cinéma.',
    trou: { avant: 'Il n’est pas venu au rendez-vous : il m’a posé un ', apres: '.', mot: 'lapin' },
    faitId: fait('v4-loc-lapin', 'academie-lapin', 'Poser un lapin à quelqu’un, ne pas venir à un rendez-vous.'),
  },
  {
    forme: 'mettre les pieds dans le plat',
    sens: 'dire sans précaution ce qu’il fallait taire',
    litteral: 'poser ses pieds sur la table',
    phrase: 'En parlant de la surprise devant l’intéressé, mon oncle a mis les pieds dans le plat.',
    trou: {
      avant: 'Il aborde sans précaution un sujet délicat : il met les pieds dans le ',
      apres: '.',
      mot: 'plat',
    },
    faitId: fait(
      'v4-loc-plat',
      'academie-pied',
      'Mettre les pieds dans le plat, dire ce qu’il faudrait taire, aborder sans précaution un sujet délicat',
    ),
  },
  {
    forme: 'avoir la langue bien pendue',
    sens: 'parler beaucoup, avec facilité',
    litteral: 'avoir la langue qui sort de la bouche',
    phrase: 'Notre voisine a la langue bien pendue : elle raconte tout en dix minutes.',
    trou: { avant: 'Elle parle beaucoup et sans effort : elle a la ', apres: ' bien pendue.', mot: 'langue' },
    faitId: fait(
      'v4-loc-langue',
      'academie-langue',
      'Avoir la langue bien pendue, avoir une grande facilité à parler ; parler beaucoup ou avec excès.',
    ),
  },
  {
    forme: 'donner un coup de main',
    sens: 'aider quelqu’un',
    litteral: 'frapper quelqu’un avec la main',
    phrase: 'Samedi, ma voisine m’a donné un coup de main pour déménager.',
    trou: { avant: 'Pour t’aider à déménager, je te donne un coup de ', apres: '.', mot: 'main', aussi: ['pouce'] },
    faitId: fait(
      'v4-loc-main',
      'academie-coup',
      'Donner un coup de main à un ami, lui porter assistance, lui venir en aide.',
    ),
  },
  {
    forme: 'faire mouche',
    sens: 'frapper juste',
    litteral: 'tuer un insecte',
    phrase: 'La réponse de la gardienne a fait mouche : tout le monde a compris.',
    trou: { avant: 'Sa remarque frappe juste : elle fait ', apres: '.', mot: 'mouche' },
    faitId: fait(
      'v4-loc-faire-mouche',
      'academie-mouche',
      'figuré, dans une conversation, un écrit, frapper juste, toucher le point sensible',
    ),
  },
];

export const FAIT_LOCUTION = fait(
  'v4-locution',
  'academie-locution',
  'Groupe de mots réunis par l’usage en une formule dont le sens ou l’emploi sont nettement déterminés.',
);

export interface Glissement {
  readonly mot: string;
  /** Sens d'autrefois et sens d'aujourd'hui, en quelques mots. */
  readonly ancien: string;
  readonly actuel: string;
  /** Phrases (écrites pour l'exercice) où le contexte impose chacun des deux sens. */
  readonly phraseAncienne: string;
  readonly phraseActuelle: string;
  readonly faitAncien: string;
  readonly faitActuel: string;
}

export const GLISSEMENTS: readonly Glissement[] = [
  {
    mot: 'formidable',
    ancien: 'qui fait très peur',
    actuel: 'extraordinaire, très bien',
    phraseAncienne: 'Le chevalier s’avança vers le dragon au regard formidable, et chacun trembla de peur.',
    phraseActuelle: 'Quelle idée formidable : toute la classe a applaudi !',
    faitAncien: fait(
      'v4-gl-formidable-ancien',
      'cnrtl-formidable',
      'Qui est à craindre ou qui inspire une grande crainte',
    ),
    faitActuel: fait(
      'v4-gl-formidable-actuel',
      'cnrtl-formidable',
      'Extraordinaire, qui impressionne par sa force, sa puissance, sa masse ou sa taille.',
    ),
  },
  {
    mot: 'étonner',
    ancien: 'frapper de stupeur, comme un coup de tonnerre',
    actuel: 'surprendre vivement',
    phraseAncienne: 'Le fracas du canon étonna les soldats : ils restèrent immobiles, sans voix, sans geste.',
    phraseActuelle: 'Sa réponse a étonné toute la classe.',
    faitAncien: fait(
      'v4-gl-etonner-ancien',
      'academie-etonner',
      'Frapper de stupeur, de saisissement comme sous l’effet d’un coup de tonnerre.',
    ),
    faitActuel: fait('v4-gl-etonner-actuel', 'academie-etonner', 'Surprendre vivement.'),
  },
  {
    mot: 'ennui',
    ancien: 'peine très vive, tourment',
    actuel: 'lassitude, manque d’intérêt',
    phraseAncienne: 'Elle vivait dans un grand ennui : son fils était parti à la guerre et elle pleurait chaque nuit.',
    phraseActuelle: 'Quel ennui, ce long trajet en voiture sans rien à faire !',
    faitAncien: fait('v4-gl-ennui-ancien', 'academie-ennui', 'Peine très vive, tourment de l’âme, désespoir.'),
    faitActuel: fait(
      'v4-gl-ennui-actuel',
      'academie-ennui',
      'Langueur, lassitude d’esprit causée par le désœuvrement ou par une occupation dépourvue d’intérêt.',
    ),
  },
  {
    mot: 'gêne',
    ancien: 'torture pour arracher des aveux',
    actuel: 'embarras, malaise',
    phraseAncienne: 'Le juge ordonna de mettre le prisonnier à la gêne pour lui arracher des aveux.',
    phraseActuelle: 'Il a rougi de gêne devant tout le monde.',
    faitAncien: fait(
      'v4-gl-gene-ancien',
      'academie-gene',
      'Torture à laquelle on soumettait un suspect ou un accusé pour lui arracher des aveux.',
    ),
    faitActuel: fait(
      'v4-gl-gene-actuel',
      'academie-gene',
      'Embarras ; confusion liée à quelque situation fâcheuse ou troublante.',
    ),
  },
  {
    mot: 'boulevard',
    ancien: 'rempart, ouvrage de défense d’une ville',
    actuel: 'large rue plantée d’arbres',
    phraseAncienne: 'Les habitants se réfugièrent derrière le boulevard, haut rempart qui protégeait la ville.',
    phraseActuelle: 'Nous marchons sur le boulevard, bordé de platanes et de magasins.',
    faitAncien: fait(
      'v4-gl-boulevard-ancien',
      'academie-boulevard',
      'Anciennement. Terre-plein d’un rempart, terrain occupé par un bastion ou une courtine.',
    ),
    faitActuel: fait(
      'v4-gl-boulevard-actuel',
      'academie-boulevard',
      'Promenade plantée d’arbres, qui fait le tour d’une ville',
    ),
  },
  {
    mot: 'bureau',
    ancien: 'étoffe grossière',
    actuel: 'table pour écrire ou travailler',
    phraseAncienne: 'Les paysans portaient des vêtements de bureau, une étoffe grossière et épaisse.',
    phraseActuelle: 'Elle s’assoit à son bureau pour écrire une lettre.',
    faitAncien: fait('v4-gl-bureau-ancien', 'academie-bureau', 'burel, puis buriaux, « étoffe grossière »'),
    faitActuel: fait(
      'v4-gl-bureau-actuel',
      'academie-bureau',
      'Table, munie ou non de tiroirs, de tablettes, devant laquelle on s’assoit pour lire, pour écrire',
    ),
  },
];

export const SENS_LOCUTIONS_4E: readonly Sens[] = [
  sens(
    'savais-tu',
    'Autrefois, « étonner » voulait dire « frapper comme un coup de tonnerre ».',
    'v4-gl-etonner-ancien',
  ),
];

// ───────────────────────── 3. Composition des mots ─────────────────────────

export interface Element {
  /** Forme écrite : « micro- » (premier élément) ou « -phone » (second élément). */
  readonly forme: string;
  readonly place: 'debut' | 'fin';
  /** Sens en un mot (ou deux) ; la première forme est montrée à l'élève. */
  readonly sens: readonly string[];
  readonly faitId: string;
}

const el = (forme: string, place: Element['place'], sens: readonly string[], faitId: string): Element => ({
  forme,
  place,
  sens,
  faitId,
});

export const ELEMENTS: readonly Element[] = [
  el(
    'micro-',
    'debut',
    ['petit', 'petite'],
    fait('v4-el-micro', 'academie-micro', 'Élément de composition signifiant Petit'),
  ),
  el(
    'méga-',
    'debut',
    ['grand', 'grande'],
    fait('v4-el-mega', 'academie-mega', 'Élément de composition signifiant Grand'),
  ),
  el('télé-', 'debut', ['loin', 'à distance', 'distance'], fait('v4-el-tele', 'cnrtl-tele', '« loin, à distance »')),
  el(
    'photo-',
    'debut',
    ['lumière', 'la lumière'],
    fait('v4-el-photo', 'academie-photo', 'Élément de composition signifiant Lumière'),
  ),
  el('bio-', 'debut', ['vie', 'la vie'], fait('v4-el-bio', 'academie-bio', 'Élément de composition signifiant Vie')),
  el(
    'géo-',
    'debut',
    ['terre', 'la terre'],
    fait('v4-el-geo', 'academie-geo', 'Élément de composition signifiant Terre'),
  ),
  el(
    'chrono-',
    'debut',
    ['temps', 'le temps'],
    fait('v4-el-chrono', 'academie-chrono', 'Élément de composition signifiant Temps'),
  ),
  el(
    'hydro-',
    'debut',
    ['eau', 'l’eau', "l'eau"],
    fait('v4-el-hydro', 'academie-hydro', 'Élément de composition évoquant ce qui a trait à l’eau'),
  ),
  el(
    'aéro-',
    'debut',
    ['air', 'l’air', "l'air"],
    fait('v4-el-aero', 'academie-aero', 'Élément de composition évoquant tout ce qui a trait à l’air'),
  ),
  el('-phone', 'fin', ['voix', 'son', 'la voix', 'le son'], fait('v4-el-phone', 'cnrtl-phone', '«voix, son, langage»')),
  el('-graphe', 'fin', ['écrire', 'écrit'], fait('v4-el-graphe', 'cnrtl-graphe', '« écrire »')),
  el('-scope', 'fin', ['observer', 'examiner'], fait('v4-el-scope', 'cnrtl-scope', '« observer, examiner »')),
];

export const element = (forme: string): Element => {
  const e = ELEMENTS.find((x) => x.forme === forme);
  if (!e) throw new Error(`élément inconnu : ${forme}`);
  return e;
};

export interface MotCompose {
  readonly mot: string;
  readonly debut: string;
  readonly fin: string;
  /** Sens du mot en une expression (construite avec les deux sens ; sans mot de la définition). */
  readonly definition: string;
}

export const MOTS_SAVANTS: readonly MotCompose[] = [
  { mot: 'téléphone', debut: 'télé-', fin: '-phone', definition: 'un appareil qui transmet la voix à distance' },
  { mot: 'microphone', debut: 'micro-', fin: '-phone', definition: 'un appareil qui capte les sons' },
  { mot: 'mégaphone', debut: 'méga-', fin: '-phone', definition: 'un appareil qui rend la voix plus forte' },
  {
    mot: 'photographe',
    debut: 'photo-',
    fin: '-graphe',
    definition: 'une personne qui fait des images avec la lumière',
  },
  { mot: 'biographe', debut: 'bio-', fin: '-graphe', definition: 'une personne qui écrit la vie de quelqu’un' },
  { mot: 'géographe', debut: 'géo-', fin: '-graphe', definition: 'une personne qui décrit la Terre' },
  {
    mot: 'microscope',
    debut: 'micro-',
    fin: '-scope',
    definition: 'un instrument pour observer ce qui est très petit',
  },
  { mot: 'télescope', debut: 'télé-', fin: '-scope', definition: 'un instrument pour observer ce qui est loin' },
];

export const SENS_COMPOSITION_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « micro » vient d’un mot grec qui veut dire « petit ».',
    fait('v4-micro-grec', 'academie-micro', 'Tiré du grec mikros, « petit »'),
  ),
];

// ───────────────────────── 4. Degrés d'intensité ─────────────────────────

export interface Serie {
  readonly id: string;
  /** Domaine, pour la consigne : « la colère ». */
  readonly theme: string;
  /** Du plus faible au plus fort. */
  readonly mots: readonly [string, string, string];
  /** Phrases à trous : une par mot, dans le même ordre. L'article se place avant le trou. */
  readonly phrases: readonly [
    { readonly avant: string; readonly apres: string },
    { readonly avant: string; readonly apres: string },
    { readonly avant: string; readonly apres: string },
  ];
  readonly faits: readonly [string, string, string];
}

export const SERIES: readonly Serie[] = [
  {
    id: 'colere',
    theme: 'la colère',
    mots: ['irritation', 'colère', 'fureur'],
    phrases: [
      { avant: 'Le garçon garde son calme et se contente de soupirer : on sent seulement un peu d’', apres: '.' },
      {
        avant: 'Le garçon hausse la voix et claque la porte, mais il garde le contrôle de lui-même : il est en ',
        apres: '.',
      },
      { avant: 'Le garçon ne se possède plus : il hurle et jette tout par terre, pris d’un accès de ', apres: '.' },
    ],
    faits: [
      fait('v4-int-irritation', 'academie-irritation', 'colère plus ou moins contenue et mêlée d’impatience'),
      fait(
        'v4-int-colere',
        'academie-colere',
        'Émotion violente, sentiment de fureur provoqué par ce qui irrite ou contrecarre.',
      ),
      fait('v4-int-fureur', 'academie-fureur', 'Colère extrême où l’on ne se possède plus'),
    ],
  },
  {
    id: 'peur',
    theme: 'la peur',
    mots: ['crainte', 'frayeur', 'épouvante'],
    phrases: [
      { avant: 'Avant l’examen, une élève s’inquiète un peu de rater : elle ressent de la ', apres: '.' },
      {
        avant: 'Un chien surgit brusquement dans le couloir : une élève sursaute et pousse un cri de ',
        apres: ', puis se ressaisit aussitôt.',
      },
      {
        avant: 'Face au monstre, une élève reste paralysée, impuissante, sans pouvoir fuir : elle hurle d’',
        apres: '.',
      },
    ],
    faits: [
      fait(
        'v4-int-crainte',
        'academie-crainte',
        'Trouble mêlé d’inquiétude et d’appréhension devant ce qu’on se représente comme néfaste, dangereux, menaçant.',
      ),
      fait(
        'v4-int-frayeur',
        'academie-frayeur',
        'Peur brusque et violente, causée par la menace d’un mal véritable ou imaginaire.',
      ),
      fait(
        'v4-int-epouvante',
        'academie-epouvante',
        'Frayeur extrême, terreur soudaine provoquée par une menace, un danger devant lesquels on se sent impuissant.',
      ),
    ],
  },
  {
    id: 'froid',
    theme: 'le froid',
    mots: ['frais', 'froid', 'glacial'],
    phrases: [
      { avant: 'Ce matin, l’air est un peu ', apres: ' : un simple gilet suffit.' },
      { avant: 'Le thermomètre est bas : il fait ', apres: ', on met un manteau, mais les doigts ne souffrent pas.' },
      { avant: 'Dehors, un vent ', apres: ' nous transperce jusqu’aux os et gèle nos doigts.' },
    ],
    faits: [
      fait(
        'v4-int-frais',
        'cnrtl-frais',
        'Qui est à une température relativement basse, qui est presque froid ou un peu froid.',
      ),
      fait(
        'v4-int-froid',
        'cnrtl-froid',
        'Qui a, où règne une température sensiblement inférieure à celle du corps humain.',
      ),
      fait('v4-int-glacial', 'academie-glacial', 'Qui glace, qui pénètre d’un froid très vif.'),
    ],
  },
  {
    id: 'beaute',
    theme: 'la beauté',
    mots: ['joli', 'beau', 'magnifique'],
    phrases: [
      { avant: 'Ce petit jardin est agréable, sans plus : il est ', apres: '.' },
      {
        avant: 'Ce tableau plaît aux visiteurs et suscite leur admiration, sans être somptueux : il est ',
        apres: '.',
      },
      { avant: 'Le palais, avec ses ors éclatants et son luxe somptueux, est ', apres: '.' },
    ],
    faits: [
      fait(
        'v4-int-joli',
        'academie-joli',
        'Qui, sans atteindre à la beauté ni même à la grâce, a de l’agrément extérieur et charme par son apparence.',
      ),
      fait(
        'v4-int-beau',
        'academie-beau',
        'Qui suscite, par l’impression d’harmonie, de perfection qu’il produit, un plaisir mêlé d’admiration.',
      ),
      fait('v4-int-magnifique', 'academie-magnifique', 'Qui est d’une beauté somptueuse, d’un luxe éclatant.'),
    ],
  },
  {
    id: 'tristesse',
    theme: 'la tristesse',
    mots: ['déception', 'chagrin', 'désespoir'],
    phrases: [
      { avant: 'Le match est annulé : une élève ressent un peu de ', apres: ', rien de plus.' },
      {
        avant: 'Son meilleur ami déménage : une élève a beaucoup de ',
        apres: ' et pleure en secret, mais elle garde l’espoir de le revoir.',
      },
      { avant: 'Tout semble perdu : une élève ressent du ', apres: ', car plus aucun espoir ne lui reste.' },
    ],
    faits: [
      fait('v4-int-deception', 'academie-deception', 'Le fait d’être déçu ; désappointement.'),
      fait('v4-int-chagrin', 'academie-chagrin', 'Peine, souffrance morale, vive tristesse.'),
      fait(
        'v4-int-desespoir',
        'academie-desespoir',
        'Perte de l’espoir ; état d’une personne qui a perdu toute espérance.',
      ),
    ],
  },
];

export const SENS_INTENSITE_4E: readonly Sens[] = [
  sens('usage', 'Dire « fureur » plutôt que « colère », c’est annoncer une colère extrême.', 'v4-int-fureur'),
];

// ───────────────────────── 5. Polysémie, homonymie, connotation ─────────────────────────

export interface SensMot {
  readonly definition: string;
  readonly phrase: string;
  readonly faitId: string;
}

export interface Polysemique {
  readonly mot: string;
  readonly sens: readonly [SensMot, SensMot];
}

export const POLYSEMIQUES: readonly Polysemique[] = [
  {
    mot: 'règle',
    sens: [
      {
        definition: 'un instrument long et droit pour tracer des lignes',
        phrase: 'Je trace un trait bien droit avec ma règle.',
        faitId: fait(
          'v4-pol-regle-1',
          'academie-regle',
          'Instrument rigide, long et droit, qui sert à guider la main pour tracer des lignes et à mesurer des longueurs.',
        ),
      },
      {
        definition: 'ce qu’il faut respecter, une consigne de conduite',
        phrase: 'Dans la cour, chacun doit respecter la règle du jeu.',
        faitId: fait(
          'v4-pol-regle-2',
          'academie-regle',
          'Usage, pratique reconnus et constitués en norme dans une société.',
        ),
      },
    ],
  },
  {
    mot: 'pile',
    sens: [
      {
        definition: 'des objets posés les uns sur les autres',
        phrase: 'Une pile d’assiettes attend sur la table.',
        faitId: fait('v4-pol-pile-1', 'academie-pile', 'Ensemble d’objets semblables, placés les uns sur les autres.'),
      },
      {
        definition: 'un appareil qui fournit de l’énergie électrique',
        phrase: 'Je change la pile de ma lampe de poche.',
        faitId: fait(
          'v4-pol-pile-2',
          'academie-pile',
          'Appareil, dispositif qui fournit de l’énergie électrique à partir de l’énergie chimique.',
        ),
      },
    ],
  },
  {
    mot: 'bouton',
    sens: [
      {
        definition: 'un bourgeon qui va donner une fleur',
        phrase: 'Au soleil, un bouton de rose s’ouvre doucement.',
        faitId: fait(
          'v4-pol-bouton-1',
          'academie-bouton',
          'Bourgeon non épanoui pouvant donner naissance à une fleur, à une feuille, à un rameau.',
        ),
      },
      {
        definition: 'une petite grosseur qui apparaît sur la peau',
        phrase: 'Un bouton rouge est apparu sur son front.',
        faitId: fait('v4-pol-bouton-2', 'academie-bouton', 'Petite grosseur inflammatoire qui se forme sous la peau.'),
      },
    ],
  },
  {
    mot: 'carte',
    sens: [
      {
        definition: 'un petit rectangle de carton',
        phrase: 'Il tire une carte dans le paquet pour jouer.',
        faitId: fait('v4-pol-carte-1', 'academie-carte', 'Petit rectangle constitué de cette matière.'),
      },
      {
        definition: 'la liste des plats proposés au restaurant',
        phrase: 'Le serveur apporte la carte et conseille le plat du jour.',
        faitId: fait(
          'v4-pol-carte-2',
          'academie-carte',
          'Liste des mets, des vins, proposés au choix du client, avec leur prix.',
        ),
      },
    ],
  },
  {
    mot: 'feuille',
    sens: [
      {
        definition: 'la partie verte et plate d’un arbre ou d’une plante',
        phrase: 'En automne, une feuille tombe de l’arbre.',
        faitId: fait(
          'v4-pol-feuille-1',
          'academie-feuille',
          'Organe végétal, généralement mince et plat, naissant d’un bourgeon à l’extrémité ou sur le côté d’une tige',
        ),
      },
      {
        definition: 'un morceau de papier sur lequel on écrit',
        phrase: 'Je prends une feuille pour faire mon dessin.',
        faitId: fait(
          'v4-pol-feuille-2',
          'academie-feuille',
          'Morceau de papier généralement rectangulaire, sur lequel on écrit, on dessine.',
        ),
      },
    ],
  },
  {
    mot: 'plume',
    sens: [
      {
        definition: 'ce qui recouvre le corps d’un oiseau',
        phrase: 'Une plume blanche flotte dans l’air.',
        faitId: fait('v4-pol-plume-1', 'academie-plume', 'qui recouvrent l’épiderme des oiseaux'),
      },
      {
        definition: 'un outil pour écrire, avec de l’encre',
        phrase: 'Autrefois, il écrivait ses lettres à la plume.',
        faitId: fait(
          'v4-pol-plume-2',
          'academie-plume',
          'Plume d’oiseau, taillée en pointe à une extrémité et fendue, dont on se servait pour écrire',
        ),
      },
    ],
  },
];

export const FAITS_RELATIONS = {
  polysemie: fait('v4-def-polysemie', 'academie-polysemie', 'Caractère d’un mot qui présente plusieurs sens.'),
  homonymie: fait(
    'v4-def-homonymie',
    'cnrtl-homonymie',
    'ayant le même signifiant graphique et/ou phonique et des signifiés totalement différents',
  ),
  homonyme: fait(
    'v4-def-homonyme',
    'cnrtl-homonyme',
    'qui a une prononciation et/ou une graphie identique à celle d’un autre mais un signifié différent',
  ),
  denotation: fait(
    'v4-def-denotation',
    'academie-denotation',
    'Élément stable et objectif contenu dans le concept d’un mot et qui permet d’appliquer ce mot à un objet.',
  ),
  connotation: fait(
    'v4-def-connotation',
    'academie-connotation',
    'Signification seconde qui s’ajoute au sens conceptuel, ou dénotatif, d’un mot.',
  ),
  pejoratif: fait(
    'v4-def-pejoratif',
    'academie-pejoratif',
    'avec une nuance dépréciative, qui implique un jugement défavorable',
  ),
  melioratif: fait('v4-def-melioratif', 'cnrtl-melioratif', 'Qui a une connotation favorable.'),
};

export interface Famille {
  /** Mots qui se prononcent de la même façon. */
  readonly mots: readonly string[];
  readonly phrases: readonly { readonly avant: string; readonly apres: string; readonly mot: string }[];
  readonly faits: readonly string[];
}

export const HOMONYMES: readonly Famille[] = [
  {
    mots: ['mer', 'mère', 'maire'],
    phrases: [
      { avant: 'Les vagues de la ', apres: ' sont très hautes aujourd’hui.', mot: 'mer' },
      { avant: 'Ma ', apres: ' prépare le dîner pour toute la famille.', mot: 'mère' },
      { avant: 'Le ', apres: ' de la ville coupe le ruban devant la mairie.', mot: 'maire' },
    ],
    faits: [
      fait(
        'v4-hom-mer',
        'academie-mer',
        'La vaste étendue d’eau salée qui couvre la majeure partie de la surface du globe.',
      ),
      fait('v4-hom-mere', 'academie-mere', 'Femme qui a mis un ou plusieurs enfants au monde.'),
      fait('v4-hom-maire', 'academie-maire', 'Premier magistrat communal, élu par le conseil municipal.'),
    ],
  },
  {
    mots: ['compte', 'conte', 'comte'],
    phrases: [
      { avant: 'Ma sœur fait le ', apres: ' de ses billes avant de les ranger.', mot: 'compte' },
      { avant: 'Avant de dormir, grand-père lit un ', apres: ' merveilleux.', mot: 'conte' },
      { avant: 'Le ', apres: ' vivait dans un château avec ses serviteurs.', mot: 'comte' },
    ],
    faits: [
      fait('v4-hom-compte', 'academie-compte', 'Dénombrement, calcul opéré sur un ensemble quelconque.'),
      fait('v4-hom-conte', 'academie-conte', 'Court récit d’aventures imaginaires, de caractère souvent merveilleux.'),
      fait(
        'v4-hom-comte',
        'academie-comte',
        'titre donné à un dignitaire exerçant une charge importante auprès du souverain',
      ),
    ],
  },
  {
    mots: ['cour', 'court', 'cours'],
    phrases: [
      { avant: 'Les élèves jouent dans la ', apres: ' de récréation.', mot: 'cour' },
      { avant: 'Les joueurs entrent sur le ', apres: ' de tennis en terre battue.', mot: 'court' },
      { avant: 'Le ', apres: ' de la rivière est lent en été.', mot: 'cours' },
    ],
    faits: [
      fait('v4-hom-cour', 'academie-cour', 'Espace découvert entouré de bâtiments ou de murs.'),
      fait('v4-hom-court', 'academie-court', 'Terrain de tennis.'),
      fait(
        'v4-hom-cours',
        'academie-cours',
        'Flux, écoulement, mouvement, le plus souvent continu, de l’eau qui suit sa pente.',
      ),
    ],
  },
  {
    mots: ['chant', 'champ'],
    phrases: [
      { avant: 'La chorale répète un ', apres: ' de Noël.', mot: 'chant' },
      { avant: 'Le paysan laboure son ', apres: ' avant les semis.', mot: 'champ' },
    ],
    faits: [
      fait('v4-hom-chant', 'academie-chant', 'Suite musicale de sons émis par la voix.'),
      fait('v4-hom-champ', 'academie-champ', 'Pièce de terre cultivable.'),
    ],
  },
  {
    mots: ['verre', 'ver', 'vert'],
    phrases: [
      { avant: 'Elle boit de l’eau dans un ', apres: ' propre.', mot: 'verre' },
      { avant: 'Un ', apres: ' de terre se tortille sur le chemin.', mot: 'ver' },
      { avant: 'Le feu passe au ', apres: ' : on peut traverser.', mot: 'vert' },
    ],
    faits: [
      fait('v4-hom-verre', 'cnrtl-verre', 'Substance solide, transparente et cassante'),
      fait(
        'v4-hom-ver',
        'cnrtl-ver',
        'Petit animal rampant de forme allongée et cylindrique, au corps sans vertèbres et sans membres',
      ),
      fait('v4-hom-vert', 'cnrtl-vert', 'Qui se trouve entre le bleu et le jaune'),
    ],
  },
];

export interface PaireConnotee {
  /** Mot favorable (ou neutre) et mot défavorable, de sens voisin. */
  readonly positif: string;
  readonly negatif: string;
  /** Situation commune aux deux mots, sans aucun des deux. */
  readonly situation: string;
  readonly faits: readonly [string, string];
}

export const PAIRES: readonly PaireConnotee[] = [
  {
    positif: 'économe',
    negatif: 'avare',
    situation: 'Mon voisin compte chaque centime avant de dépenser son argent.',
    faits: [
      fait('v4-con-econome', 'academie-econome', 'Qui sait dépenser avec mesure et discernement, qui ne gaspille pas.'),
      fait(
        'v4-con-avare',
        'academie-avare',
        'Qui a un attachement excessif pour les richesses et se complaît à les amasser au lieu de les dépenser.',
      ),
    ],
  },
  {
    positif: 'curieux',
    negatif: 'indiscret',
    situation: 'Mon cousin pose des questions sur la vie de tout le monde.',
    faits: [
      fait(
        'v4-con-curieux',
        'academie-curieux',
        'qui a un grand désir d’apprendre, de connaître, de découvrir des choses nouvelles',
      ),
      fait(
        'v4-con-indiscret',
        'academie-indiscret',
        'Qui manque de retenue, de réserve, dans les relations avec autrui.',
      ),
    ],
  },
  {
    positif: 'audacieux',
    negatif: 'téméraire',
    situation: 'Ce grimpeur se lance sans hésiter sur une paroi difficile.',
    faits: [
      fait(
        'v4-con-audacieux',
        'cnrtl-audacieux',
        'Qui fait preuve de détermination, de hardiesse, qui va plus loin que les autres.',
      ),
      fait(
        'v4-con-temeraire',
        'cnrtl-temeraire',
        'Dont l’excessive hardiesse pousse à des actes irréfléchis et risqués.',
      ),
    ],
  },
  {
    positif: 'prudent',
    negatif: 'peureux',
    situation: 'Mon petit frère regarde toujours deux fois avant de traverser la rue.',
    faits: [
      fait('v4-con-prudent', 'cnrtl-prudent', 'Qui a de la prudence, qui fait preuve de prudence.'),
      fait(
        'v4-con-peureux',
        'cnrtl-peureux',
        'Qui prend facilement peur (même dans des situations ou devant des objets peu effrayants).',
      ),
    ],
  },
];

export const SENS_POLYSEMIE_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « homonymie » vient d’un mot grec qui veut dire « similitude de nom ».',
    fait('v4-homonymie-grec', 'academie-homonymie', 'du grec homônumia, « similitude de nom »'),
  ),
];

// ───────────────────────── 6. Figures de style ─────────────────────────

export type Figure = 'comparaison' | 'métaphore' | 'personnification';

export interface PhraseFigure {
  readonly texte: string;
  readonly figure: Figure | 'aucune';
  /** Ce qu'on compare et ce à quoi on le compare (comparaison et métaphore). */
  readonly compare?: string;
  readonly comparant?: string;
  /** Outil de comparaison (comparaison seulement). */
  readonly outil?: string;
}

const ph = (
  figure: PhraseFigure['figure'],
  texte: string,
  compare?: string,
  comparant?: string,
  outil?: string,
): PhraseFigure => ({
  texte,
  figure,
  ...(compare ? { compare } : {}),
  ...(comparant ? { comparant } : {}),
  ...(outil ? { outil } : {}),
});

export const PHRASES_FIGURES: readonly PhraseFigure[] = [
  ph('comparaison', 'Ses yeux brillent comme des étoiles.', 'ses yeux', 'des étoiles', 'comme'),
  ph('comparaison', 'Le vieux chêne se dressait tel un géant.', 'le chêne', 'un géant', 'tel'),
  ph('comparaison', 'Ce garçon court aussi vite qu’un lièvre.', 'ce garçon', 'un lièvre', 'aussi vite que'),
  ph(
    'comparaison',
    'Les nuages avancent comme un troupeau de moutons.',
    'les nuages',
    'un troupeau de moutons',
    'comme',
  ),
  ph('comparaison', 'Sa voix, douce comme du velours, me rassure.', 'sa voix', 'du velours', 'comme'),
  ph(
    'comparaison',
    'La neige recouvre le toit comme une couverture blanche.',
    'la neige',
    'une couverture blanche',
    'comme',
  ),
  ph('métaphore', 'Cette ville est une fourmilière.', 'cette ville', 'une fourmilière'),
  ph('métaphore', 'Le soleil est une pièce d’or posée sur la mer.', 'le soleil', 'une pièce d’or'),
  ph('métaphore', 'Ses mots étaient des flèches empoisonnées.', 'ses mots', 'des flèches empoisonnées'),
  ph('métaphore', 'La nuit est un manteau noir jeté sur la ville.', 'la nuit', 'un manteau noir'),
  ph('métaphore', 'Mon chat est un tigre endormi sur le canapé.', 'mon chat', 'un tigre endormi'),
  ph('métaphore', 'Cette bibliothèque est un trésor pour les curieux.', 'cette bibliothèque', 'un trésor'),
  ph('personnification', 'La pluie pleure doucement sur les toits.'),
  ph('personnification', 'La lune sourit aux enfants endormis.'),
  ph('personnification', 'Le vieux moulin soupire quand le vent se lève.'),
  ph('personnification', 'Le soleil se lève et salue les montagnes.'),
  ph('personnification', 'Le chêne se penche pour écouter la rivière.'),
  ph('personnification', 'La tempête se met en colère et gronde contre les bateaux.'),
  ph('aucune', 'Le vent souffle fort sur la plage.'),
  ph('aucune', 'Le soleil se lève à sept heures.'),
  ph('aucune', 'La pluie tombe sur les toits depuis ce matin.'),
  ph('aucune', 'Ce chat dort sur le canapé.'),
];

export const FAITS_FIGURES = {
  comparaison: fait(
    'v4-fig-comparaison',
    'academie-comparaison',
    'Figure de style qui consiste à comparer une personne ou une chose à une autre pour orner le discours ou pour y apporter de la clarté.',
  ),
  metaphore: fait(
    'v4-fig-metaphore',
    'academie-metaphore',
    'Figure par laquelle, se fondant sur une comparaison implicite, on use, pour désigner quelque chose, d’un terme, d’une expression qui, au sens propre, s’applique à une autre réalité.',
  ),
  personnification: fait(
    'v4-fig-personnification',
    'academie-personnification',
    'Figure de style consistant à évoquer, à représenter une abstraction, une chose ou un animal sous les traits d’une personne, ou à lui en donner certains attributs.',
  ),
};

export const SENS_FIGURES_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « métaphore » vient d’un mot grec qui veut dire « transport ».',
    fait('v4-metaphore-grec', 'academie-metaphore', 'du grec metaphora, proprement « transport »'),
  ),
];
