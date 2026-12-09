/**
 * Données du chapitre « Paroles rapportées et registres » (3e) : faits cités et textes écrits pour l'exercice (aucun
 * prénom, aucune œuvre citée). Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation
 * exacte. Les mots familiers et soutenus viennent du chapitre de 5e, avec leur article de dictionnaire.
 */
import type { Sens } from '../types.ts';
import { faitParoles, MOTS } from './paroles-5e.donnees.ts';
import { faitParoles4e } from './paroles-4e.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

const prog = (id: string, citation: string): Fait => ({ id, source: 'francais-cycle4-2026', citation });

const REGLES: readonly Fait[] = [
  prog(
    'p3-dil-programme',
    'Identifier des paroles rapportées au discours indirect libre et en apprécier les effets littéraires.',
  ),
  prog('p3-alternance-programme', 'Comprendre l’alternance de différentes formes de paroles rapportées dans un récit.'),
  prog(
    'p3-registres-programme',
    'Comprendre que les écrivains peuvent employer tous les registres de langue selon les effets recherchés sur le lecteur.',
  ),
  {
    id: 'p3-dil',
    source: 'cnrtl-indirect',
    citation:
      "les propositions du discours indirect se présentent comme indépendantes, sans que de subordination, le verbe dire étant implicitement contenu dans ce qui précède : c'est le style indirect libre, qui présente les formes du style indirect, mais garde le ton du style direct",
  },
  {
    id: 'p3-dil-rapidite',
    source: 'cnrtl-indirect',
    citation:
      'pour plus de rapidité et de légèreté, les propositions du discours indirect se présentent comme indépendantes',
  },
];

export const FAITS_PAROLES_3E: readonly Fait[] = REGLES;

/** Fait de 3e, ou fait déjà enregistré en 4e ou en 5e (paroles rapportées, registres). */
export const faitParoles3e = (id: string): Fait => FAITS_PAROLES_3E.find((f) => f.id === id) ?? faitParoles4e(id);
export const faitsParoles3e = (...ids: readonly string[]): Fait[] => ids.map(faitParoles3e);

/** Faits des mots de registre employés dans les questions (une fois chacun). */
export const FAITS_MOTS: readonly Fait[] = [...new Set(MOTS.map((m) => m.fait))].map(faitParoles);

const sens = (type: Sens['type'], text: string, id: string): Sens => {
  const { source, citation } = faitParoles3e(id);
  return { type, text, source, citation };
};

export const SENS_PAROLES_3E = {
  libre: [
    sens(
      'savais-tu',
      'Le discours indirect libre a les formes du discours indirect, mais garde le ton du discours direct.',
      'p3-dil',
    ),
  ],
  alternance: [
    sens('histoire', 'Flaubert conseillait de réserver le style direct aux scènes principales.', 'f4-flaubert'),
    sens('savais-tu', 'Le discours indirect libre donne au récit de la rapidité et de la légèreté.', 'p3-dil-rapidite'),
  ],
  registres: [
    sens(
      'savais-tu',
      'Dans un roman, l’écrivain peut employer tous les registres de langue pour produire un effet sur le lecteur.',
      'p3-registres-programme',
    ),
  ],
} as const;

// ───────────────────────── Les trois formes de paroles rapportées ─────────────────────────

export type Forme = 'direct' | 'indirect' | 'libre';
export const FORMES: readonly Forme[] = ['direct', 'indirect', 'libre'];
export const NOM_FORME: Readonly<Record<Forme, string>> = {
  direct: 'discours direct',
  indirect: 'discours indirect',
  libre: 'discours indirect libre',
};

/** Une même parole, rapportée de trois façons. */
export interface Parole {
  /** Phrase de récit qui précède. */
  readonly debut: string;
  readonly direct: string;
  readonly indirect: string;
  readonly libre: string;
  /** Phrase de récit sans aucune parole ni pensée. */
  readonly narre: string;
  /** Petit mot de subordination du discours indirect, qui disparaît au discours indirect libre. */
  readonly lien: 'que' | 'si';
}

export const PAROLES: readonly Parole[] = [
  {
    debut: 'La jeune femme regardait la pluie tomber.',
    direct: '« Je ne sortirai pas aujourd’hui ! » se dit-elle.',
    indirect: 'Elle se dit qu’elle ne sortirait pas ce jour-là.',
    libre: 'Non, elle ne sortirait pas aujourd’hui !',
    narre: 'Elle posa sa tasse sur la table.',
    lien: 'que',
  },
  {
    debut: 'Le capitaine scrutait l’horizon.',
    direct: '« Nous arriverons demain », murmura-t-il.',
    indirect: 'Il murmura qu’ils arriveraient le lendemain.',
    libre: 'Oui, ils arriveraient demain !',
    narre: 'Le vent forcit soudain.',
    lien: 'que',
  },
  {
    debut: 'Le garçon fixait la porte de la classe.',
    direct: '« Mon frère viendra-t-il me chercher ? » se demanda-t-il.',
    indirect: 'Il se demanda si son frère viendrait le chercher.',
    libre: 'Son frère viendrait-il le chercher ?',
    narre: 'La cloche sonna à midi.',
    lien: 'si',
  },
  {
    debut: 'La vieille dame ouvrit sa fenêtre.',
    direct: '« Quel beau matin ! » pensa-t-elle.',
    indirect: 'Elle pensa que le matin était très beau.',
    libre: 'Quel beau matin il faisait !',
    narre: 'Un oiseau chantait dans le jardin.',
    lien: 'que',
  },
  {
    debut: 'Le jardinier arrosait les rosiers.',
    direct: '« Il pleuvra demain », affirma-t-il.',
    indirect: 'Il affirma qu’il pleuvrait le lendemain.',
    libre: 'Il pleuvrait demain, c’était certain !',
    narre: 'Il rangea son arrosoir dans la cabane.',
    lien: 'que',
  },
  {
    debut: 'La fillette attendait devant la boulangerie.',
    direct: '« Je veux une brioche ! » s’écria-t-elle.',
    indirect: 'Elle s’écria qu’elle voulait une brioche.',
    libre: 'Une brioche, elle en voulait une, tout de suite !',
    narre: 'Le boulanger sortit une plaque du four.',
    lien: 'que',
  },
  {
    debut: 'Le voyageur consultait l’horaire.',
    direct: '« Le train partira-t-il à l’heure ? » demanda-t-il.',
    indirect: 'Il demanda si le train partirait à l’heure.',
    libre: 'Le train partirait-il à l’heure ?',
    narre: 'Le quai était presque désert.',
    lien: 'si',
  },
  {
    debut: 'Le menuisier mesurait la planche.',
    direct: '« Elle est trop courte ! » grogna-t-il.',
    indirect: 'Il grogna qu’elle était trop courte.',
    libre: 'Zut, elle était trop courte !',
    narre: 'Il reposa son mètre sur l’établi.',
    lien: 'que',
  },
  {
    debut: 'L’élève relisait son devoir.',
    direct: '« J’ai oublié la conclusion ! » s’inquiéta-t-il.',
    indirect: 'Il se dit qu’il avait oublié la conclusion.',
    libre: 'Quelle étourderie ! Il avait oublié la conclusion !',
    narre: 'La pendule marquait dix heures.',
    lien: 'que',
  },
  {
    debut: 'La randonneuse regardait le sommet.',
    direct: '« Nous y serons avant la nuit », promit-elle.',
    indirect: 'Elle promit qu’ils y seraient avant la nuit.',
    libre: 'Ils y seraient avant la nuit, elle en était sûre !',
    narre: 'Un nuage cacha le soleil.',
    lien: 'que',
  },
  {
    debut: 'Le boulanger comptait la monnaie.',
    direct: '« Il manque deux euros ! » remarqua-t-il.',
    indirect: 'Il remarqua qu’il manquait deux euros.',
    libre: 'Il manquait deux euros, quelle histoire !',
    narre: 'La caisse resta ouverte un instant.',
    lien: 'que',
  },
  {
    debut: 'La musicienne accordait son violon.',
    direct: '« Je jouerai ce soir devant toute la salle », se promit-elle.',
    indirect: 'Elle se promit qu’elle jouerait ce soir-là devant toute la salle.',
    libre: 'Elle jouerait ce soir devant toute la salle !',
    narre: 'Une corde vibra doucement.',
    lien: 'que',
  },
  {
    debut: 'La gardienne regardait le ciel gris.',
    direct: '« Le match aura-t-il lieu demain ? » s’interrogea-t-elle.',
    indirect: 'Elle se demanda si le match aurait lieu le lendemain.',
    libre: 'Le match aurait-il lieu demain ?',
    narre: 'Une goutte tomba sur le gazon.',
    lien: 'si',
  },
  {
    debut: 'Le pêcheur relevait son filet.',
    direct: '« Le poisson est énorme ! » s’exclama-t-il.',
    indirect: 'Il s’exclama que le poisson était énorme.',
    libre: 'Le poisson était énorme, vraiment énorme !',
    narre: 'Le filet dégoutta sur le pont.',
    lien: 'que',
  },
];

/** Écritures acceptées pour chaque forme (saisie sans proposition). */
export const ECRITURES_FORME: Readonly<Record<Forme, readonly string[]>> = {
  direct: ['discours direct', 'le discours direct', 'direct', 'style direct'],
  indirect: ['discours indirect', 'le discours indirect', 'indirect', 'style indirect'],
  libre: ['discours indirect libre', 'le discours indirect libre', 'indirect libre', 'style indirect libre', 'dil'],
};

/** Mots de liaison acceptés (élision comprise). */
export const LIENS_ACCEPTES: Readonly<Record<Parole['lien'], readonly string[]>> = {
  que: ['que', 'qu’', "qu'"],
  si: ['si'],
};

export const POURQUOI_FORME: Readonly<Record<Forme, string>> = {
  direct:
    'Cette phrase a des guillemets et rapporte les paroles telles qu’elles ont été dites : c’est le discours direct.',
  indirect: 'Cette phrase a un verbe introducteur suivi de « que » ou de « si » : c’est le discours indirect.',
  libre:
    'Cette phrase n’a ni guillemets, ni verbe introducteur, ni « que » : elle garde le ton du personnage, c’est le discours indirect libre.',
};

// ───────────────────────── Récits qui alternent les formes ─────────────────────────

export type Ligne = Forme | 'narration';

export interface Scene {
  readonly lignes: readonly { readonly texte: string; readonly forme: Ligne }[];
}

const n = (texte: string) => ({ texte, forme: 'narration' as const });
const d = (texte: string) => ({ texte, forme: 'direct' as const });
const i = (texte: string) => ({ texte, forme: 'indirect' as const });
const l = (texte: string) => ({ texte, forme: 'libre' as const });

/** Chaque scène compte cinq lignes : une ligne de chaque forme de paroles, et deux lignes de récit. */
export const SCENES: readonly Scene[] = [
  {
    lignes: [
      n('Le vent secouait la barque depuis une heure.'),
      d('« Nous allons chavirer ! » cria le plus jeune marin.'),
      i('Le capitaine répondit qu’ils tiendraient jusqu’à l’aube.'),
      l('Oui, ils tiendraient, il le fallait bien !'),
      n('La barque monta sur une vague immense.'),
    ],
  },
  {
    lignes: [
      n('La jeune pianiste attendait derrière le rideau.'),
      i('Son professeur lui avait dit qu’elle jouerait la dernière.'),
      d('« Respire lentement », lui souffla-t-il.'),
      l('Non, elle ne tremblerait pas, elle jouerait bien !'),
      n('Le rideau s’ouvrit enfin.'),
    ],
  },
  {
    lignes: [
      n('Au marché, le vendeur de fruits remplissait son étal.'),
      d('« Mes pommes sont les meilleures de la région ! » clamait-il.'),
      l('Personne n’en goûterait de plus sucrées, c’était sûr !'),
      i('Une cliente lui répondit qu’elle les achèterait volontiers.'),
      n('Le vendeur remplit un grand sac.'),
    ],
  },
  {
    lignes: [
      n('Le collégien courait vers l’arrêt de bus.'),
      l('Il serait en retard, encore une fois, quelle honte !'),
      d('« Attendez-moi ! » hurla-t-il au chauffeur.'),
      i('Le chauffeur répliqua que le bus partait déjà.'),
      n('Les portes se refermèrent devant lui.'),
    ],
  },
  {
    lignes: [
      n('La bibliothécaire rangeait les albums.'),
      d('« Ce livre est très rare », expliqua-t-elle à un visiteur.'),
      i('Le visiteur demanda s’il pouvait l’emprunter.'),
      n('Elle hésita un long moment.'),
      l('Un livre si rare, le prêterait-elle jamais ?'),
    ],
  },
  {
    lignes: [
      n('Les coureurs s’alignèrent sur la piste.'),
      i('L’entraîneur lui avait dit qu’elle devait partir doucement.'),
      l('Mais non, elle partirait vite, elle voulait gagner !'),
      d('« Prêts ? Partez ! » lança l’arbitre.'),
      n('La plus jeune bondit en tête.'),
    ],
  },
  {
    lignes: [
      n('Dans la cuisine, le père goûtait la soupe.'),
      d('« Il manque du sel », déclara-t-il.'),
      n('Sa fille sortit la salière.'),
      i('Elle ajouta qu’elle avait oublié d’en mettre.'),
      l('Quelle étourderie, la soupe serait fade pour le dîner !'),
    ],
  },
  {
    lignes: [
      n('Le groupe approchait du refuge.'),
      l('Enfin, ils dormiraient au chaud ce soir !'),
      i('Le guide annonça que le repas serait servi à sept heures.'),
      d('« Posez vos sacs ici », ajouta-t-il.'),
      n('Les randonneurs s’installèrent près du feu.'),
    ],
  },
  {
    lignes: [
      n('Dans la cour, la sonnerie retentit.'),
      i('Le surveillant rappela que les élèves devaient se mettre en rang.'),
      n('Les élèves se pressèrent devant la porte.'),
      d('« Plus vite ! » cria le surveillant.'),
      l('Quelle bousculade, ils n’arriveraient jamais à l’heure !'),
    ],
  },
  {
    lignes: [
      n('Le grand-père bêchait le potager.'),
      d('« Les tomates seront mûres dans huit jours », assura-t-il.'),
      l('Quel régal ce serait, à la fin de l’été !'),
      n('Il s’appuya sur sa bêche.'),
      i('Il dit à sa petite-fille qu’elle les cueillerait avec lui.'),
    ],
  },
  {
    lignes: [
      n('Le ferry accostait lentement.'),
      d('« Les passagers peuvent descendre », annonça le matelot.'),
      n('Un voyageur s’approcha de la passerelle.'),
      l('Enfin la terre ferme, il n’en pouvait plus !'),
      i('Il demanda au matelot si le prochain départ était à midi.'),
    ],
  },
  {
    lignes: [
      n('La nuit tombait sur la vieille maison.'),
      i('La gardienne avait promis qu’elle fermerait tous les volets.'),
      d('« Les volets du grenier battent encore ! » remarqua-t-elle.'),
      l('Elle monterait les fermer, tant pis pour la fatigue !'),
      n('Elle prit sa lampe et grimpa l’escalier.'),
    ],
  },
];

export const EFFETS_DIRECT: Readonly<Record<'bonne' | 'resume' | 'pensees' | 'decor', string>> = {
  bonne: 'les scènes principales du récit',
  resume: 'le résumé des paroles en une phrase',
  pensees: 'les pensées sans guillemets',
  decor: 'la description du décor de l’histoire',
};

export const POURQUOI_LIGNE: Readonly<Record<Forme | 'narration', string>> = {
  direct: 'Cette ligne a des guillemets : ce sont les paroles telles qu’elles ont été dites, au discours direct.',
  indirect: 'Cette ligne a un verbe introducteur suivi de « que » ou de « si » : c’est le discours indirect.',
  libre: 'Cette ligne n’a ni guillemets ni verbe introducteur, mais le ton du personnage : discours indirect libre.',
  narration: 'Cette ligne raconte les gestes ou le décor : aucune parole ni pensée n’y est rapportée.',
};

// ───────────────────────── Registres chez les écrivains ─────────────────────────

export type Marque = 'familier' | 'soutenu';

/** Narration de récit (registre courant) qui précède une réplique. */
export const CADRES_REPLIQUE: readonly string[] = [
  'La nuit tombait sur le village. Un homme s’arrêta devant la porte et dit :',
  'Dans la salle, tout le monde se tut. Une voix s’éleva :',
  'Le facteur posa son sac sur le seuil et lança :',
  'La voisine sortit sur le balcon et déclara :',
  'Le conducteur ouvrit la portière et s’écria :',
];

export const ECRITURES_REGISTRE: Readonly<Record<'familier' | 'courant' | 'soutenu', readonly string[]>> = {
  familier: ['familier', 'le registre familier', 'registre familier', 'familière', 'langue familière'],
  courant: ['courant', 'le registre courant', 'registre courant', 'langue courante'],
  soutenu: ['soutenu', 'le registre soutenu', 'registre soutenu', 'langue soutenue', 'soutenue'],
};

type Registre = 'familier' | 'courant' | 'soutenu';

/** Explication de l'erreur : `ERREUR_REGISTRE[bon][choisi]`. */
export const ERREUR_REGISTRE: Readonly<Record<Registre, Readonly<Record<Registre, string>>>> = {
  familier: {
    familier: '',
    courant:
      'Un mot familier appartient à la langue de tous les jours, surtout à l’oral : ce n’est pas le registre courant.',
    soutenu: 'Un mot soutenu est recherché, surtout à l’écrit : ici le mot est de l’oral de tous les jours.',
  },
  courant: {
    familier: 'Aucun mot n’est familier : tous les mots sont de la langue de tous les jours.',
    courant: '',
    soutenu: 'Aucun mot n’est recherché : tous les mots sont de la langue de tous les jours.',
  },
  soutenu: {
    familier: 'Un mot familier appartient à l’oral de tous les jours : ici le mot est recherché.',
    courant: 'Un mot soutenu est plus recherché qu’un mot courant : ce n’est pas le registre courant.',
    soutenu: '',
  },
};

/** Scènes où un personnage parle dans un registre marqué : l'effet cherché par l'écrivain. */
export interface ScenePersonnage {
  readonly lignes: readonly string[];
  readonly registre: Marque;
}

export const SCENES_REGISTRE: readonly ScenePersonnage[] = [
  {
    registre: 'familier',
    lignes: [
      'Dans la cour, un enfant court vers ses amis.',
      '« Mon copain a rafistolé mon vélo, on va bien rigoler ! » crie-t-il.',
    ],
  },
  {
    registre: 'familier',
    lignes: ['Le marchand ferme son stand.', '« J’ai fini mon boulot, je vais roupiller ! » lance-t-il.'],
  },
  {
    registre: 'familier',
    lignes: ['Une fille sort de l’école.', '« Prête-moi ton bouquin, j’ai eu la frousse de l’oublier ! » dit-elle.'],
  },
  {
    registre: 'familier',
    lignes: ['Le gardien regarde la route.', '« Cette bagnole roule dans la gadoue, quel gâchis ! » soupire-t-il.'],
  },
  {
    registre: 'soutenu',
    lignes: [
      'Le vieux roi se lève devant toute la cour.',
      '« Mon courroux est grand, que chacun regagne sa nef ! » dit-il.',
    ],
  },
  {
    registre: 'soutenu',
    lignes: [
      'Le chevalier salue son seigneur.',
      '« Mon destrier est las, mais je reprendrai mon labeur demain », dit-il.',
    ],
  },
  {
    registre: 'soutenu',
    lignes: ['Le poète contemple le ciel.', '« Une nuée couvre la montagne et mon cœur s’apaise », murmure-t-il.'],
  },
  {
    registre: 'soutenu',
    lignes: [
      'La reine entre dans la salle du trône.',
      '« Votre coursier est fier, je l’honore par ce discours », déclare-t-elle.',
    ],
  },
];

export const EFFETS_REGISTRE: Readonly<Record<Marque, string>> = {
  familier: 'Il rend la parole du personnage vivante et proche de l’oral.',
  soutenu: 'Il donne à la parole du personnage un ton élevé, solennel.',
};

export const AUTRES_EFFETS: Readonly<Record<Marque, readonly (readonly [string, string])[]>> = {
  familier: [
    [
      'Il montre que l’écrivain fait des fautes de langue.',
      'Un écrivain peut choisir le registre familier pour un effet : ce n’est pas une faute.',
    ],
    [
      'Il est interdit : le registre familier n’a pas sa place dans un livre.',
      'Le programme dit que les écrivains peuvent employer tous les registres de langue.',
    ],
    [
      'Il donne à la parole du personnage un ton élevé, solennel.',
      'Un ton élevé est l’effet du registre soutenu, pas du familier.',
    ],
  ],
  soutenu: [
    [
      'Il rend la parole du personnage plus simple et plus rapide.',
      'Un mot soutenu est plus recherché qu’un mot courant : il n’allège pas la parole.',
    ],
    [
      'Il est interdit : le registre soutenu n’a pas sa place dans une conversation.',
      'Le programme dit que les écrivains peuvent employer tous les registres de langue.',
    ],
    [
      'Il rend la parole du personnage vivante et proche de l’oral.',
      'Un ton proche de l’oral est l’effet du registre familier, pas du soutenu.',
    ],
  ],
};
