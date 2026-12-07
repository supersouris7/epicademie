/**
 * Données du chapitre « Vocabulaire » (3e) : faits cités (identifiant de source et citation exacte) et phrases écrites
 * pour l'exercice. Aucun prénom. Les définitions de dictionnaire viennent du dictionnaire de l'Académie française
 * (9e édition) et du Trésor de la langue française informatisé, publiés par le CNRTL.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';
import { faitVocabulaire4e } from './vocabulaire-4e.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';

const faits = new Map<string, Fait>();
/** Enregistre un fait et renvoie son identifiant. */
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id, source, citation });
  return id;
};

/** Fait de 3e, ou fait déjà enregistré pour la 4e (mêmes sources, mêmes citations). */
export const faitVocabulaire3e = (id: string): Fait => {
  const f = faits.get(id);
  return f ?? faitVocabulaire4e(id);
};
export const faitsVocabulaire3e = (...ids: readonly string[]): Fait[] => ids.map(faitVocabulaire3e);
const sens = (type: Sens['type'], text: string, faitId: string): Sens => {
  const { source, citation } = faitVocabulaire3e(faitId);
  return { type, text, source, citation };
};
/** Tous les faits de 3e du chapitre (utile aux contrôles). */
export const TOUS_LES_FAITS_VOCABULAIRE_3E = (): readonly Fait[] => [...faits.values()];

// ───────────────────────── Programme ─────────────────────────

fait('v3-prog-formation', PROGRAMME, 'Comprendre et exploiter la formation lexicale.');
fait('v3-prog-style', PROGRAMME, 'Maitriser les outils d’analyse stylistique essentiels.');
fait(
  'v3-prog-connotation',
  PROGRAMME,
  'Distinguer la dénotation et la connotation et comprendre les types de connotations.',
);
fait(
  'v3-prog-lexique',
  PROGRAMME,
  'Compléter son lexique de l’analyse littéraire, en particulier celui de la poésie et de l’argumentation.',
);

// ───────────────────────── 1. Étymologie et formation savante ─────────────────────────

export interface Element {
  readonly forme: string;
  /** Écritures acceptées pour l'élément (avec ou sans trait d'union). */
  readonly ecritures: readonly string[];
  /** Sens, sous la forme montrée dans les propositions. */
  readonly sens: string;
  readonly langue: 'grec' | 'latin';
  readonly faits: readonly string[];
}

export const ELEMENTS: readonly Element[] = [
  {
    forme: 'anthropo-',
    ecritures: ['anthropo-', 'anthropo'],
    sens: 'l’homme',
    langue: 'grec',
    faits: [
      fait('v3-el-anthropo', 'academie-anthropo', 'Élément de composition signifiant Homme.'),
      fait('v3-el-anthropo-grec', 'academie-anthropo', 'Emprunté du grec anthrôpos, « homme ».'),
    ],
  },
  {
    forme: 'philo-',
    ecritures: ['philo-', 'philo', 'phil-', 'phil'],
    sens: 'aimer',
    langue: 'grec',
    faits: [
      fait(
        'v3-el-philo',
        'academie-philo',
        'Élément de composition servant à former des termes marquant l’amour, l’amitié, l’attirance ou simplement l’intérêt.',
      ),
      fait('v3-el-philo-grec', 'academie-philo', 'Tiré du grec phileîn, « aimer ».'),
    ],
  },
  {
    forme: 'omni-',
    ecritures: ['omni-', 'omni'],
    sens: 'tout',
    langue: 'latin',
    faits: [
      fait('v3-el-omni', 'academie-omni', 'Élément de composition signifiant Tout, chacun.'),
      fait('v3-el-omni-latin', 'academie-omni', 'Tiré du latin omnis, omnes, « chaque », « tous ».'),
    ],
  },
  {
    forme: '-vore',
    ecritures: ['-vore', 'vore'],
    sens: 'manger',
    langue: 'latin',
    faits: [fait('v3-el-vore', 'academie-omnivore', 'Composé d’omni- et de -vore, tiré du latin vorare, « manger ».')],
  },
  {
    forme: '-cide',
    ecritures: ['-cide', 'cide'],
    sens: 'tuer',
    langue: 'latin',
    faits: [
      fait(
        'v3-el-cide',
        'academie-insecticide',
        'Composé à l’aide d’insecte et de -cide, tiré du latin caedere, « abattre, tuer ».',
      ),
    ],
  },
  {
    forme: '-logie',
    ecritures: ['-logie', 'logie'],
    sens: 'l’étude, la science',
    langue: 'grec',
    faits: [
      fait(
        'v3-el-logie',
        'academie-anthropologie',
        'Composé d’anthropo- et de -logie, du grec logos, « étude, science ».',
      ),
    ],
  },
  {
    forme: 'poly-',
    ecritures: ['poly-', 'poly'],
    sens: 'nombreux',
    langue: 'grec',
    faits: [fait('v3-el-poly', 'academie-poly', 'Tiré du grec polus, « abondant, nombreux »')],
  },
  {
    forme: 'géo-',
    ecritures: ['géo-', 'géo', 'geo-', 'geo'],
    sens: 'la terre',
    langue: 'grec',
    faits: [
      fait(
        'v3-el-geo',
        'academie-geo',
        'Élément de composition signifiant Terre et servant à former de nombreux mots savants.',
      ),
      fait('v3-el-geo-grec', 'academie-geo', 'Tiré du grec gê, « terre ».'),
    ],
  },
  {
    forme: '-glotte',
    ecritures: ['-glotte', 'glotte'],
    sens: 'la langue',
    langue: 'grec',
    faits: [
      fait(
        'v3-el-glotte',
        'academie-polyglotte',
        'lui-même composé à partir de polus, « abondant, nombreux », et glôtta, « langue ».',
      ),
    ],
  },
];

export interface MotSavant {
  readonly mot: string;
  /** Les deux éléments, dans l'ordre du mot (formes de `ELEMENTS`). */
  readonly parts: readonly [string, string] | readonly [string];
  /** Début du mot quand il ne vient pas d'un élément savant (« insecte »). */
  readonly racine?: string;
  /** Ce que le mot désigne, après « le mot qui désigne… ». */
  readonly designe: string;
  /** Premières lettres données au niveau 4. */
  readonly amorce: string;
  /** Phrase d'exemple, écrite pour l'exercice. */
  readonly phrase: string;
  readonly faits: readonly string[];
}

export const MOTS_SAVANTS: readonly MotSavant[] = [
  {
    mot: 'philanthrope',
    parts: ['philo-', 'anthropo-'],
    designe: 'une personne qui aime les hommes et les aide',
    amorce: 'ph',
    phrase: 'Un philanthrope a financé la bibliothèque du collège.',
    faits: [
      fait('v3-mot-philanthrope', 'academie-philanthrope', 'Personne naturellement portée à aimer son prochain.'),
      fait(
        'v3-mot-philanthrope-etym',
        'academie-philanthrope',
        'Emprunté du grec philanthrôpos, « qui aime les hommes, bienveillant », lui-même composé à l’aide de phileîn, « aimer », et anthrôpos, « être humain, homme ».',
      ),
    ],
  },
  {
    mot: 'omnivore',
    parts: ['omni-', '-vore'],
    designe: 'un animal qui mange de tout',
    amorce: 'om',
    phrase: 'L’ours est un animal omnivore : il mange des baies, du miel et du poisson.',
    faits: [
      fait(
        'v3-mot-omnivore',
        'academie-omnivore',
        'Qui se nourrit d’aliments d’origine animale comme d’origine végétale.',
      ),
    ],
  },
  {
    mot: 'insecticide',
    parts: ['-cide'],
    racine: 'insecte',
    designe: 'un produit qui tue les insectes',
    amorce: 'in',
    phrase: 'Le jardinier choisit un insecticide naturel pour protéger ses rosiers.',
    faits: [fait('v3-mot-insecticide', 'academie-insecticide', 'Qui détruit les insectes.')],
  },
  {
    mot: 'anthropologie',
    parts: ['anthropo-', '-logie'],
    designe: 'la science qui étudie l’homme',
    amorce: 'an',
    phrase: 'En anthropologie, on étudie comment vivent les groupes humains.',
    faits: [
      fait(
        'v3-mot-anthropologie',
        'academie-anthropologie',
        'Étude des traits distinctifs qui caractérisent les populations humaines.',
      ),
    ],
  },
  {
    mot: 'géologie',
    parts: ['géo-', '-logie'],
    designe: 'la science qui étudie la terre',
    amorce: 'géol',
    phrase: 'En géologie, on étudie les roches et le sol.',
    faits: [
      fait(
        'v3-mot-geologie',
        'academie-geologie',
        'Science qui a pour objet l’étude de l’écorce terrestre, de sa formation, de la nature et de la situation des roches et terrains qui la composent.',
      ),
      fait(
        'v3-mot-geologie-etym',
        'academie-geologie',
        'Composé de géo- et de -logie, tiré du grec logos, « discours, traité ».',
      ),
    ],
  },
  {
    mot: 'polyglotte',
    parts: ['poly-', '-glotte'],
    designe: 'une personne qui parle plusieurs langues',
    amorce: 'po',
    phrase: 'Notre guide est polyglotte : il parle quatre langues.',
    faits: [fait('v3-mot-polyglotte', 'academie-polyglotte', 'Qui parle plusieurs langues.')],
  },
];

/** Mots du niveau 5, absents des niveaux précédents : à comprendre grâce à un élément connu. */
export interface MotNouveau {
  readonly mot: string;
  /** Élément connu (forme de `ELEMENTS`) et son écriture dans le mot. */
  readonly element: string;
  readonly lu: string;
  readonly phrase: string;
  /** Phrase d'explication à compléter, et réponses acceptées. */
  readonly explication: string;
  readonly accepte: readonly string[];
  readonly faitId: string;
}

const DETRUIRE = ['détruire', 'tuer', 'éliminer', 'supprimer', 'exterminer', 'éradiquer', 'detruire', 'eliminer'];

export const MOTS_NOUVEAUX: readonly MotNouveau[] = [
  {
    mot: 'herbivore',
    element: '-vore',
    lu: '-vore',
    phrase: 'Au parc animalier, le soigneur prépare à part les repas des animaux herbivores.',
    explication: 'Un animal herbivore se nourrit surtout de (un mot) :',
    accepte: ['végétaux', 'herbe', 'herbes', 'plantes', 'feuilles', 'verdure', 'vegetaux'],
    faitId: fait('v3-nv-herbivore', 'academie-herbivore', 'Qui se nourrit d’herbe, de végétaux.'),
  },
  {
    mot: 'herbicide',
    element: '-cide',
    lu: '-cide',
    phrase: 'La commune n’utilise plus aucun produit herbicide dans ses allées.',
    explication: 'Un produit herbicide sert à (un verbe) les mauvaises herbes :',
    accepte: DETRUIRE,
    faitId: fait('v3-nv-herbicide', 'academie-herbicide', 'Qui détruit les mauvaises herbes.'),
  },
  {
    mot: 'bactéricide',
    element: '-cide',
    lu: '-cide',
    phrase: 'L’infirmière se lave les mains avec un savon bactéricide.',
    explication: 'Un savon bactéricide sert à (un verbe) les bactéries :',
    accepte: DETRUIRE,
    faitId: fait('v3-nv-bactericide', 'academie-bactericide', 'Qui détruit les bactéries.'),
  },
  {
    mot: 'omniscient',
    element: 'omni-',
    lu: 'omni-',
    phrase: 'Dans ce roman, le narrateur est omniscient.',
    explication: 'Un narrateur omniscient sait (un mot) :',
    accepte: ['tout'],
    faitId: fait('v3-nv-omniscient', 'academie-omniscient', 'Qui sait tout, qui possède l’omniscience.'),
  },
  {
    mot: 'omniprésent',
    element: 'omni-',
    lu: 'omni-',
    phrase: 'Pendant la campagne, le visage du candidat est omniprésent.',
    explication: 'Ce visage omniprésent se voit (un mot) :',
    accepte: ['partout'],
    faitId: fait('v3-nv-omnipresent', 'academie-omnipresent', 'Qui est présent partout et en tous lieux.'),
  },
  {
    mot: 'polychrome',
    element: 'poly-',
    lu: 'poly-',
    phrase: 'Le musée expose une statue en bois polychrome.',
    explication: 'Cette statue est peinte de (un mot) couleurs :',
    accepte: ['plusieurs', 'nombreuses', 'diverses', 'différentes', 'multiples', 'differentes'],
    faitId: fait('v3-nv-polychrome', 'academie-polychrome', 'Peint, décoré de plusieurs couleurs.'),
  },
  {
    mot: 'francophile',
    element: 'philo-',
    lu: '-phile',
    phrase: 'Notre correspondante se dit francophile depuis son enfance.',
    explication: 'Une personne francophile (un verbe) la France :',
    accepte: ['aime', 'apprécie', 'adore', 'admire', 'affectionne', 'chérit', 'apprecie', 'cherit'],
    faitId: fait(
      'v3-nv-francophile',
      'academie-francophile',
      'Composé de franco- et de -phile, du grec philos, « qui aime ».',
    ),
  },
];

export const SENS_ETYMOLOGIE: readonly Sens[] = [
  sens('histoire', 'Dans « insecticide », « -cide » vient d’un verbe latin qui veut dire « tuer ».', 'v3-el-cide'),
  sens('savais-tu', 'Dans « omnivore », « -vore » vient d’un verbe latin qui veut dire « manger ».', 'v3-el-vore'),
];

// ───────────────────────── 2. Figures de style ─────────────────────────

export type NomFigure = 'antithèse' | 'hyperbole' | 'anaphore' | 'gradation';
export const FIGURES: readonly NomFigure[] = ['antithèse', 'hyperbole', 'anaphore', 'gradation'];

export const FAITS_FIGURES_3E: Readonly<Record<NomFigure, string>> = {
  antithèse: fait('v3-fig-antithese', 'academie-antithese', 'Figure qui rapproche des mots de sens fortement opposés.'),
  hyperbole: fait(
    'v3-fig-hyperbole',
    'academie-hyperbole',
    'Figure de style utilisant l’exagération pour donner plus de force à l’expression.',
  ),
  anaphore: fait(
    'v3-fig-anaphore',
    'academie-anaphore',
    'Figure de style consistant en la répétition voulue d’un ou de plusieurs mots en tête d’une série de propositions ou de vers qui se suivent.',
  ),
  gradation: fait(
    'v3-fig-gradation',
    'academie-gradation',
    'Figure par laquelle on assemble en une énumération plusieurs termes qui enchérissent les uns sur les autres.',
  ),
};

/** Ce que fait la figure, en peu de mots (suite de « elle… »). */
export const EFFET_FIGURE: Readonly<Record<NomFigure, string>> = {
  antithèse: 'rapproche des mots de sens opposés',
  hyperbole: 'exagère pour donner plus de force',
  anaphore: 'répète des mots en tête de plusieurs propositions',
  gradation: 'enchaîne des termes de plus en plus forts',
};

/** Écritures acceptées pour le nom d'une figure (toutes féminines). */
export const ECRITURES_FIGURE = (f: NomFigure): string[] => {
  const article = f === 'gradation' ? [`la ${f}`] : [`l’${f}`, `l'${f}`];
  const base = [f, `une ${f}`, ...article];
  const sansAccent = base.map((x) => x.normalize('NFD').replace(/\p{M}/gu, ''));
  return [...new Set([...base, ...sansAccent])];
};

export interface PhraseFigure {
  readonly texte: string;
  readonly figure: NomFigure;
  /** Ce qui permet de la reconnaître (pour la bulle d'explication). */
  readonly preuve: string;
  readonly niveau: 'typique' | 'subtil';
}

const ph = (figure: NomFigure, niveau: PhraseFigure['niveau'], texte: string, preuve: string): PhraseFigure => ({
  texte,
  figure,
  preuve,
  niveau,
});

export const PHRASES_FIGURES: readonly PhraseFigure[] = [
  ph(
    'antithèse',
    'typique',
    'Mon frère est petit par la taille, mais grand par le cœur.',
    '« petit » s’oppose à « grand »',
  ),
  ph(
    'antithèse',
    'typique',
    'Le jour, la ville dort ; la nuit, elle s’éveille.',
    '« jour » s’oppose à « nuit », et « dort » à « s’éveille »',
  ),
  ph('antithèse', 'typique', 'Elle rit de ses peines et pleure de ses joies.', '« rit » s’oppose à « pleure »'),
  ph(
    'antithèse',
    'subtil',
    'Les uns vivent dans le luxe, les autres dans la misère.',
    '« luxe » s’oppose à « misère »',
  ),
  ph('antithèse', 'subtil', 'Ils étaient pauvres d’argent, riches d’espoir.', '« pauvres » s’oppose à « riches »'),
  ph('antithèse', 'subtil', 'La victoire des uns fait la défaite des autres.', '« victoire » s’oppose à « défaite »'),
  ph(
    'antithèse',
    'subtil',
    'Ce village, calme le matin, devient bruyant le soir.',
    '« calme » s’oppose à « bruyant », et « matin » à « soir »',
  ),
  ph('hyperbole', 'typique', 'J’ai attendu des siècles devant ce guichet.', '« des siècles » exagère la durée'),
  ph('hyperbole', 'typique', 'Ce sac pèse une tonne !', '« une tonne » exagère le poids'),
  ph('hyperbole', 'typique', 'Je meurs de faim.', '« je meurs » exagère la faim'),
  ph('hyperbole', 'typique', 'Mon petit frère a des millions de jouets.', '« des millions » exagère le nombre'),
  ph('hyperbole', 'subtil', 'Je te l’ai répété mille fois.', '« mille fois » exagère le nombre de répétitions'),
  ph(
    'hyperbole',
    'subtil',
    'On entend ses cris jusqu’au bout du monde.',
    '« jusqu’au bout du monde » exagère la distance',
  ),
  ph(
    'hyperbole',
    'subtil',
    'Elle a mille choses à faire avant ce soir.',
    '« mille choses » exagère le nombre de tâches',
  ),
  ph('hyperbole', 'subtil', 'Ce film est tellement long qu’il dure une éternité.', '« une éternité » exagère la durée'),
  ph(
    'anaphore',
    'typique',
    'Chaque matin, je me lève ; chaque matin, je prends le train ; chaque matin, je rêve de vacances.',
    '« chaque matin » est répété en tête de chaque proposition',
  ),
  ph(
    'anaphore',
    'typique',
    'Pour la liberté, pour la justice, pour la paix, ils ont marché.',
    '« pour » est répété en tête de chaque groupe',
  ),
  ph(
    'anaphore',
    'typique',
    'Nous voulons du pain, nous voulons du travail, nous voulons du respect.',
    '« nous voulons » est répété en tête de chaque proposition',
  ),
  ph(
    'anaphore',
    'typique',
    'Ici on joue, ici on rit, ici on grandit.',
    '« ici » est répété en tête de chaque proposition',
  ),
  ph(
    'anaphore',
    'subtil',
    'Quand le soleil se lève, quand les oiseaux chantent, quand la ville s’éveille, il est déjà parti.',
    '« quand » est répété en tête de chaque proposition',
  ),
  ph(
    'anaphore',
    'subtil',
    'Rien ne les arrête, rien ne les fait douter, rien ne les fait reculer.',
    '« rien ne les » est répété en tête de chaque proposition',
  ),
  ph(
    'anaphore',
    'subtil',
    'Sans bruit, sans éclat, sans témoin, il quitta la salle.',
    '« sans » est répété en tête de chaque groupe',
  ),
  ph(
    'gradation',
    'typique',
    'On entendit d’abord un murmure, puis un cri, enfin un hurlement.',
    'les bruits sont de plus en plus forts : murmure, cri, hurlement',
  ),
  ph(
    'gradation',
    'typique',
    'Le vent souffla, la tempête gronda, l’ouragan dévasta tout.',
    'la force monte : vent, tempête, ouragan',
  ),
  ph(
    'gradation',
    'typique',
    'Il était fatigué, épuisé, à bout de forces.',
    'la fatigue augmente : fatigué, épuisé, à bout de forces',
  ),
  ph('gradation', 'typique', 'Va, cours, vole !', 'la vitesse monte : va, cours, vole'),
  ph(
    'gradation',
    'subtil',
    'Un frisson le saisit, puis la peur, bientôt la panique.',
    'la peur augmente : frisson, peur, panique',
  ),
  ph(
    'gradation',
    'subtil',
    'Elle fut surprise, inquiète, terrorisée.',
    'l’émotion monte : surprise, inquiète, terrorisée',
  ),
  ph(
    'gradation',
    'subtil',
    'La lueur, la flamme, l’incendie gagnèrent la forêt.',
    'le feu grandit : lueur, flamme, incendie',
  ),
  ph(
    'gradation',
    'subtil',
    'Le ruisseau devint rivière, puis fleuve, enfin mer.',
    'la taille augmente : ruisseau, rivière, fleuve, mer',
  ),
];

/** Petits textes du niveau 5, écrits pour l'exercice : une figure différente par ligne. */
export const TEXTES_FIGURES: readonly (readonly Pick<PhraseFigure, 'texte' | 'figure'>[])[] = [
  [
    {
      figure: 'anaphore',
      texte: 'Le matin de la course, personne ne parlait, personne ne souriait, personne ne regardait les autres.',
    },
    { figure: 'gradation', texte: 'Au coup de sifflet, les coureurs marchèrent vite, trottèrent, puis foncèrent.' },
    { figure: 'antithèse', texte: 'À l’arrivée, le premier pleurait et le dernier riait.' },
  ],
  [
    {
      figure: 'gradation',
      texte: 'Dans l’après-midi, quelques gouttes tombèrent, puis une averse, enfin des trombes d’eau.',
    },
    { figure: 'hyperbole', texte: 'En un instant, toute l’eau du ciel s’est déversée dans la rue principale.' },
    {
      figure: 'anaphore',
      texte:
        'Alors les voisins ont apporté des seaux, les voisins ont prêté des bottes, les voisins ont logé des familles.',
    },
  ],
  [
    { figure: 'antithèse', texte: 'Notre salle de lecture paraît silencieuse, mais elle est bruyante d’idées.' },
    { figure: 'anaphore', texte: 'Ici, un élève apprend ; ici, un voisin se repose ; ici, un curieux voyage.' },
    { figure: 'hyperbole', texte: 'Et nos bénévoles y ont rangé des millions de livres.' },
  ],
  [
    { figure: 'hyperbole', texte: 'Au départ du sentier, mon sac pesait au moins une tonne.' },
    {
      figure: 'gradation',
      texte: 'Au fil des heures, mes jambes devinrent lourdes, puis douloureuses, enfin incapables d’avancer.',
    },
    { figure: 'antithèse', texte: 'Pourtant, si la montée fut pénible, la descente fut agréable.' },
  ],
  [
    { figure: 'anaphore', texte: 'Qui ramasse les bouteilles ? Qui surveille les berges ? Qui alerte la mairie ?' },
    { figure: 'antithèse', texte: 'Certains jettent leurs déchets, d’autres les ramassent.' },
    { figure: 'gradation', texte: 'Sans nous, la rivière sera salie, puis empoisonnée, enfin morte.' },
  ],
  [
    { figure: 'hyperbole', texte: 'Avant le concert, mon cœur battait si fort que toute la ville devait l’entendre.' },
    {
      figure: 'anaphore',
      texte: 'J’ai pensé à mes répétitions, j’ai pensé à mon professeur, j’ai pensé à mes parents.',
    },
    {
      figure: 'gradation',
      texte: 'Après la dernière note, les applaudissements furent timides, puis nourris, enfin assourdissants.',
    },
  ],
];

export const SENS_FIGURES_3E: readonly Sens[] = [
  sens('savais-tu', 'Une hyperbole exagère pour donner plus de force à ce qu’on dit.', FAITS_FIGURES_3E.hyperbole),
  sens(
    'histoire',
    'Le mot « hyperbole » vient d’un mot grec qui veut dire « action de lancer par-dessus ».',
    fait(
      'v3-hyperbole-grec',
      'academie-hyperbole',
      'Issu du grec huperbolê, « action de lancer par-dessus ; excès ; exagération de langage ».',
    ),
  ),
];

// ───────────────────────── 3. Connotation ─────────────────────────

export type Valeur = 'neutre' | 'mélioratif' | 'péjoratif';

export interface MotConnote {
  readonly mot: string;
  readonly valeur: Valeur;
  readonly faitId: string;
  /** Phrase écrite pour l'exercice, avec le mot. */
  readonly phrase: string;
}

export interface GroupeConnote {
  /** Ce que désignent tous les mots du groupe, après « ces mots désignent ». */
  readonly designe: string;
  readonly mots: readonly MotConnote[];
}

export const GROUPES_CONNOTES: readonly GroupeConnote[] = [
  {
    designe: 'un logement',
    mots: [
      {
        mot: 'maison',
        valeur: 'neutre',
        faitId: fait('v3-con-maison', 'academie-maison', 'Bâtiment servant de logis, d’habitation, de demeure.'),
        phrase: 'Ils habitent une maison au bord du canal.',
      },
      {
        mot: 'demeure',
        valeur: 'mélioratif',
        faitId: fait('v3-con-demeure', 'academie-demeure', 'Par emphase. Belle maison, château.'),
        phrase: 'Ils habitent une demeure au bord du canal.',
      },
      {
        mot: 'bicoque',
        valeur: 'péjoratif',
        faitId: fait(
          'v3-con-bicoque',
          'academie-bicoque',
          'Familier. et péjoratif. Très petite maison de pauvre apparence.',
        ),
        phrase: 'Ils habitent une bicoque au bord du canal.',
      },
    ],
  },
  {
    designe: 'un grand nombre de personnes réunies',
    mots: [
      {
        mot: 'foule',
        valeur: 'neutre',
        faitId: fait('v3-con-foule', 'academie-foule', 'Presse, multitude de personnes rassemblées en un même lieu.'),
        phrase: 'Devant le stade, une foule attendait l’ouverture des portes.',
      },
      {
        mot: 'cohue',
        valeur: 'péjoratif',
        faitId: fait('v3-con-cohue', 'academie-cohue', 'Foule où règnent le tumulte et la confusion.'),
        phrase: 'Devant le stade, une cohue attendait l’ouverture des portes.',
      },
    ],
  },
  {
    designe: 'de jeunes enfants',
    mots: [
      {
        mot: 'enfants',
        valeur: 'neutre',
        faitId: fait(
          'v3-con-enfant',
          'academie-enfant',
          'Garçon ou fille qui n’a pas encore atteint l’âge de l’adolescence.',
        ),
        phrase: 'Les enfants jouent dans le jardin.',
      },
      {
        mot: 'marmaille',
        valeur: 'péjoratif',
        faitId: fait('v3-con-marmaille', 'academie-marmaille', 'Se dit parfois en mauvaise part.'),
        phrase: 'La marmaille joue dans le jardin.',
      },
    ],
  },
  {
    designe: 'un bateau',
    mots: [
      {
        mot: 'bateau',
        valeur: 'neutre',
        faitId: fait('v3-con-bateau', 'academie-bateau', 'Nom générique de toutes sortes de navires.'),
        phrase: 'Un bateau est amarré au port.',
      },
      {
        mot: 'rafiot',
        valeur: 'péjoratif',
        faitId: fait('v3-con-rafiot', 'academie-rafiot', 'Familier. Bateau en mauvais état.'),
        phrase: 'Un rafiot est amarré au port.',
      },
    ],
  },
  {
    designe: 'une personne qui dépense peu',
    mots: [
      {
        mot: 'économe',
        valeur: 'mélioratif',
        faitId: 'v4-con-econome',
        phrase: 'Mon voisin est économe : il compte chaque centime avant de dépenser.',
      },
      {
        mot: 'avare',
        valeur: 'péjoratif',
        faitId: 'v4-con-avare',
        phrase: 'Mon voisin est avare : il compte chaque centime avant de dépenser.',
      },
    ],
  },
];

/** Écritures acceptées pour la valeur d'un mot connoté (« connotation … »). */
export const ECRITURES_VALEUR: Readonly<Record<'mélioratif' | 'péjoratif', readonly string[]>> = {
  mélioratif: ['méliorative', 'mélioratif', 'positive', 'positif', 'favorable', 'valorisante', 'valorisant'],
  péjoratif: [
    'péjorative',
    'péjoratif',
    'négative',
    'négatif',
    'dépréciative',
    'dépréciatif',
    'défavorable',
    'dévalorisante',
    'dévalorisant',
  ],
};

export const FAITS_CONNOTATION: readonly string[] = [
  'v4-def-denotation',
  'v4-def-connotation',
  'v4-def-pejoratif',
  'v4-def-melioratif',
];

const ENFANTS = ['enfants', 'enfant', 'les enfants'];
const LOGEMENT = ['maison', 'logement', 'habitation', 'logis', 'une maison', 'un logement'];
const BATEAU = ['bateau', 'navire', 'embarcation', 'un bateau', 'un navire'];
const FOULE = ['foule', 'multitude', 'la foule', 'une foule'];

/** Textes du niveau 5, écrits pour l'exercice : un mot qui valorise, un mot qui rabaisse. */
export const TEXTES_CONNOTES: readonly {
  readonly texte: string;
  readonly melioratif: string;
  readonly pejoratif: string;
  readonly neutres: readonly string[];
}[] = [
  {
    texte:
      'La famille nous reçoit dans sa demeure. Soudain, un voisin crie par-dessus la haie : « Faites taire cette marmaille ! »',
    melioratif: 'demeure',
    pejoratif: 'marmaille',
    neutres: ENFANTS,
  },
  {
    texte:
      'Le propriétaire nous fait visiter sa demeure. Puis il montre la rue d’en face : « Mon rival, lui, vit dans une bicoque. »',
    melioratif: 'demeure',
    pejoratif: 'bicoque',
    neutres: LOGEMENT,
  },
  {
    texte: 'Depuis sa demeure, le vieux marin regarde le port. « Je ne monterai jamais sur ce rafiot », dit-il.',
    melioratif: 'demeure',
    pejoratif: 'rafiot',
    neutres: BATEAU,
  },
  {
    texte:
      'Les invités arrivent devant la demeure du maire. À la grille, c’est la cohue : chacun pousse pour passer le premier.',
    melioratif: 'demeure',
    pejoratif: 'cohue',
    neutres: FOULE,
  },
  {
    texte:
      'Ma tante est économe : elle compare les prix avant d’acheter. Le jour des soldes, elle préfère éviter la cohue.',
    melioratif: 'économe',
    pejoratif: 'cohue',
    neutres: FOULE,
  },
  {
    texte:
      'Mon père se dit économe : il éteint chaque lampe en sortant. « Et cette marmaille laisse tout allumé ! » soupire-t-il.',
    melioratif: 'économe',
    pejoratif: 'marmaille',
    neutres: ENFANTS,
  },
  {
    texte:
      'Le pêcheur est économe : il répare ses filets au lieu d’en racheter. Un touriste se moque pourtant de son rafiot.',
    melioratif: 'économe',
    pejoratif: 'rafiot',
    neutres: BATEAU,
  },
];

export const SENS_CONNOTATION_3E: readonly Sens[] = [
  sens(
    'savais-tu',
    'Un mot a un sens de base, et la connotation est un sens second qui s’y ajoute.',
    'v4-def-connotation',
  ),
];

// ───────────────────────── 4. Lexique de l'engagement et des émotions ─────────────────────────

export interface MotLexique {
  readonly mot: string;
  /** Domaine du mot. */
  readonly domaine: 'engagement' | 'émotion';
  /** Forme montrée dans les propositions (avec article pour un nom). */
  readonly gn: string;
  /** Définition courte, en mots simples. */
  readonly definition: string;
  /** Définition en quelques mots, pour rappeler la réponse d'une association. */
  readonly court: string;
  /** Écritures acceptées en saisie. */
  readonly ecritures: readonly string[];
  /** Phrase à trou (le trou est « ___ ») où seul ce mot convient parmi ses voisins. */
  readonly phrase: string;
  /** Mots qui ne doivent pas être proposés avec celui-ci (sens trop proches). */
  readonly proches: readonly string[];
  readonly faits: readonly string[];
}

export const LEXIQUE: readonly MotLexique[] = [
  {
    mot: 'militer',
    domaine: 'engagement',
    gn: 'militer',
    definition: 's’engager activement pour défendre une cause',
    court: 'défendre une cause',
    ecritures: ['militer'],
    phrase: 'Elle a décidé de ___ dans une association pour défendre les droits des enfants.',
    proches: [],
    faits: [
      fait(
        'v3-lex-militer',
        'academie-militer',
        'S’engager activement pour défendre une cause, une idée, ou pour gagner à une doctrine de nouveaux adeptes',
      ),
    ],
  },
  {
    mot: 'revendiquer',
    domaine: 'engagement',
    gn: 'revendiquer',
    definition: 'réclamer publiquement un droit',
    court: 'réclamer un droit',
    ecritures: ['revendiquer'],
    phrase: 'Les élèves vont ___ publiquement le droit d’avoir une salle de sport.',
    proches: [],
    faits: [
      fait(
        'v3-lex-revendiquer',
        'academie-revendiquer',
        'Réclamer, de manière publique et pressante, la jouissance de ce que l’on regarde comme un droit ou un dû',
      ),
    ],
  },
  {
    mot: 'dénoncer',
    domaine: 'engagement',
    gn: 'dénoncer',
    definition: 'faire connaître un acte que l’on juge mauvais',
    court: 'faire connaître un abus',
    ecritures: ['dénoncer', 'denoncer'],
    phrase: 'Le journaliste veut ___ les abus qu’il a découverts dans cette usine.',
    proches: [],
    faits: [fait('v3-lex-denoncer', 'academie-denoncer', 'Par extension. Faire connaître un acte répréhensible.')],
  },
  {
    mot: 'plaidoyer',
    domaine: 'engagement',
    gn: 'un plaidoyer',
    definition: 'discours ou écrit qui défend une cause',
    court: 'défend une cause',
    ecritures: ['plaidoyer', 'un plaidoyer'],
    phrase: 'L’avocate a prononcé ___ vibrant pour défendre sa cliente.',
    proches: ['pamphlet'],
    faits: [
      fait(
        'v3-lex-plaidoyer',
        'academie-plaidoyer',
        'Discours ou écrit qui prend la défense d’une personne, qui soutient une idée ou une cause.',
      ),
    ],
  },
  {
    mot: 'pamphlet',
    domaine: 'engagement',
    gn: 'un pamphlet',
    definition: 'petit écrit au ton vif et piquant qui attaque',
    court: 'écrit qui attaque',
    ecritures: ['pamphlet', 'un pamphlet'],
    phrase: 'L’écrivain a publié ___ au ton mordant pour attaquer le pouvoir du roi.',
    proches: ['plaidoyer'],
    faits: [fait('v3-lex-pamphlet', 'academie-pamphlet', 'un petit ouvrage de circonstance d’un ton vif et mordant')],
  },
  {
    mot: 'indignation',
    domaine: 'émotion',
    gn: 'l’indignation',
    definition: 'colère qu’on ressent devant une injustice',
    court: 'colère devant l’injustice',
    ecritures: ['indignation', 'l’indignation', "l'indignation"],
    phrase: 'Devant le sort réservé aux innocents, elle a laissé éclater ___ : « C’est injuste ! »',
    proches: [],
    faits: [
      fait(
        'v3-lex-indignation',
        'academie-indignation',
        'Sentiment de colère qui peut être mêlé de mépris, qu’excite une injustice criante',
      ),
    ],
  },
  {
    mot: 'compassion',
    domaine: 'émotion',
    gn: 'la compassion',
    definition: 'sentiment qui pousse à partager la douleur d’autrui',
    court: 'partager la douleur',
    ecritures: ['compassion', 'la compassion'],
    phrase: 'En voyant ce malade souffrir, elle a éprouvé ___ pour lui.',
    proches: ['empathie'],
    faits: [
      fait(
        'v3-lex-compassion',
        'academie-compassion',
        'Sentiment qui porte à prendre part à la douleur et aux souffrances d’autrui.',
      ),
    ],
  },
  {
    mot: 'effroi',
    domaine: 'émotion',
    gn: 'l’effroi',
    definition: 'frayeur très forte',
    court: 'grande frayeur',
    ecritures: ['effroi', 'l’effroi', "l'effroi"],
    phrase: 'Le promeneur est resté figé par ___ devant l’ombre qui grandissait derrière la porte.',
    proches: [],
    faits: [fait('v3-lex-effroi', 'academie-effroi', 'Frayeur intense, éprouvante.')],
  },
  {
    mot: 'ferveur',
    domaine: 'émotion',
    gn: 'la ferveur',
    definition: 'élan enthousiaste et passionné',
    court: 'élan passionné',
    ecritures: ['ferveur', 'la ferveur'],
    phrase: 'Les spectateurs ont applaudi avec enthousiasme : on sentait ___ de la salle.',
    proches: [],
    faits: [fait('v3-lex-ferveur', 'academie-ferveur', 'Élan enthousiaste, passionné.')],
  },
  {
    mot: 'empathie',
    domaine: 'émotion',
    gn: 'l’empathie',
    definition: 'capacité de ressentir ce que ressent l’autre',
    court: 'ressentir comme l’autre',
    ecritures: ['empathie', 'l’empathie', "l'empathie"],
    phrase: 'Un bon médecin sait écouter : ___ lui permet de se mettre à la place du malade.',
    proches: ['compassion'],
    faits: [
      fait('v3-lex-empathie', 'academie-empathie', 'Capacité de s’identifier à autrui, d’éprouver ce qu’il éprouve.'),
    ],
  },
];

export const SENS_LEXIQUE_3E: readonly Sens[] = [
  sens('usage', 'Un plaidoyer est un discours ou un écrit qui prend la défense d’une cause.', 'v3-lex-plaidoyer'),
  sens(
    'histoire',
    'Le mot « empathie » est composé d’un préfixe grec qui veut dire « dans ».',
    fait(
      'v3-empathie-grec',
      'academie-empathie',
      'Composé du préfixe grec em-, de en, « dans », et de -pathie, d’après sympathie.',
    ),
  ),
];

/** Passages du niveau 5 : trois phrases à trous, une seule réponse juste par trou. */
export interface TrouLexique {
  readonly avant: string;
  readonly apres: string;
  readonly options: readonly string[];
  readonly bon: string;
}

export const PASSAGES_LEXIQUE: readonly (readonly TrouLexique[])[] = [
  [
    {
      avant: 'Dans son article, le journaliste veut ',
      apres: ' les abus de cette usine qui pollue la rivière.',
      options: ['dénoncer', 'militer', 'revendiquer'],
      bon: 'dénoncer',
    },
    {
      avant: 'Il a aussi écrit ',
      apres: ' pour défendre les familles qui vivent au bord de l’eau.',
      options: ['un plaidoyer', 'un pamphlet'],
      bon: 'un plaidoyer',
    },
    {
      avant: 'Les habitants, eux, éprouvent ',
      apres: ' devant cette pollution : cette injustice les révolte.',
      options: ['de l’indignation', 'de la compassion', 'de l’effroi', 'de la ferveur'],
      bon: 'de l’indignation',
    },
  ],
  [
    {
      avant: 'Une élève a décidé de ',
      apres: ' dans une association de défense des animaux.',
      options: ['militer', 'dénoncer', 'revendiquer'],
      bon: 'militer',
    },
    {
      avant: 'Avec ses camarades, elle veut ',
      apres: ' le droit de manger des repas végétariens à la cantine.',
      options: ['revendiquer', 'militer', 'dénoncer'],
      bon: 'revendiquer',
    },
    {
      avant: 'En voyant les images, elle a ressenti ',
      apres: ' pour les animaux qui souffraient.',
      options: ['de la compassion', 'de l’indignation', 'de l’effroi', 'de la ferveur'],
      bon: 'de la compassion',
    },
  ],
  [
    {
      avant: 'L’auteur a publié ',
      apres: ' au ton mordant pour attaquer le pouvoir en place.',
      options: ['un pamphlet', 'un plaidoyer'],
      bon: 'un pamphlet',
    },
    {
      avant: 'Dans son récit, il décrit ',
      apres: ' d’un enfant qui découvre une violente tempête en pleine nuit.',
      options: ['l’effroi', 'la ferveur', 'la compassion', 'l’indignation'],
      bon: 'l’effroi',
    },
    {
      avant: 'Le public a applaudi avec ',
      apres: ' cette lecture passionnée.',
      options: ['ferveur', 'effroi', 'indignation', 'compassion'],
      bon: 'ferveur',
    },
  ],
  [
    {
      avant: 'Une avocate prononce ',
      apres: ' pour défendre une famille sans logement.',
      options: ['un plaidoyer', 'un pamphlet'],
      bon: 'un plaidoyer',
    },
    {
      avant: 'Un bon médecin fait preuve ',
      apres: ' : il se met à la place de son patient pour comprendre ce qu’il ressent.',
      options: ['d’empathie', 'd’indignation', 'd’effroi', 'de ferveur'],
      bon: 'd’empathie',
    },
    {
      avant: 'Les voisins veulent ',
      apres: ' ensemble un jardin partagé auprès de la mairie.',
      options: ['revendiquer', 'militer', 'dénoncer'],
      bon: 'revendiquer',
    },
  ],
];
