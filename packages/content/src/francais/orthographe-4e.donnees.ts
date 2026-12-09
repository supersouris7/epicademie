/**
 * Données du chapitre « Orthographe » (4e) : faits cités et phrases écrites pour l'exercice. Chaque fait porte
 * l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Dans les phrases, « … » marque la place
 * du mot à écrire ; un seul mot de la série convient. Aucun prénom d'élève réel.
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

export const faitOrthographe4e = (id: string): Fait => {
  const f = faits.get(id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};
export const faitsOrthographe4e = (...ids: readonly string[]): Fait[] => ids.map(faitOrthographe4e);
export const TOUS_LES_FAITS_ORTHOGRAPHE_4E = (): readonly Fait[] => [...faits.values()];

const sens = (type: Sens['type'], text: string, faitId: string): Sens => {
  const { source, citation } = faitOrthographe4e(faitId);
  return { type, text, source, citation };
};

// ───────────────────────── Programme ─────────────────────────

fait(
  'o4-prog-homophones',
  PROGRAMME,
  'Construire des réflexes orthographiques : les conjonctions et leurs homophones.',
);
fait('o4-prog-morphologie', PROGRAMME, 'S’appuyer sur la morphologie des mots pour en déduire leur orthographe.');
fait(
  'o4-prog-participes',
  PROGRAMME,
  'Mémoriser les particularités orthographiques des participes passés en -é, -i, -u ainsi que les formes avec une consonne finale muette.',
);

// ───────────────────────── 1. Homophones grammaticaux ─────────────────────────

export interface Homophone {
  readonly mot: string;
  /** Ce que c'est, pour expliquer l'erreur (« un verbe, il met »). */
  readonly nature: string;
  /** Comment le reconnaître, à dire à l'élève qui s'est trompé. */
  readonly test: string;
  readonly faitId: string;
}

export interface PhraseHomophone {
  /** Phrase avec « … » à la place du mot. */
  readonly avant: string;
  readonly apres: string;
  readonly mot: string;
  /** Cas où l'indice est moins direct (niveaux 4 et 5). */
  readonly dur: boolean;
  /** Autres mots de la liste affichée qui conviennent aussi (par exemple « or » pour « mais »). */
  readonly aussi: readonly string[];
}

export interface FamilleHomophones {
  readonly id: string;
  readonly mots: readonly Homophone[];
  readonly phrases: readonly PhraseHomophone[];
}

const h = (mot: string, nature: string, test: string, faitId: string): Homophone => ({ mot, nature, test, faitId });
const p = (avant: string, mot: string, apres: string, dur = false, aussi: readonly string[] = []): PhraseHomophone => ({
  avant,
  mot,
  apres,
  dur,
  aussi,
});

export const HOMOPHONES: readonly FamilleHomophones[] = [
  {
    id: 'mais',
    mots: [
      h(
        'mais',
        'une conjonction de coordination qui oppose deux idées',
        'on peut le remplacer par « pourtant »',
        fait(
          'o4-mais',
          'academie-mais-conj',
          'Permet d’opposer deux termes ou deux membres de phrase pour introduire une restriction, une objection, une explication',
        ),
      ),
      h(
        'mets',
        'le verbe « mettre » à la 1re ou à la 2e personne du singulier',
        'on peut dire « je mettais » ou « tu mettais »',
        fait('o4-mets', 'academie-mettre', 'je mets, tu mets, il met, nous mettons'),
      ),
      h(
        'met',
        'le verbe « mettre » à la 3e personne du singulier',
        'on peut dire « il mettait » ou « elle mettait »',
        'o4-mets',
      ),
    ],
    phrases: [
      p('Je voulais sortir, ', 'mais', ' il pleuvait trop.', false, ['or']),
      p('Mon frère est calme, ', 'mais', ' sa sœur est très bavarde.', false, ['or']),
      p('Chaque matin, je ', 'mets', ' mon manteau avant de partir.'),
      p('Tu ', 'mets', ' la table avant le dîner.', true),
      p('Mon père ', 'met', ' toujours ses clés dans la même poche.', true),
      p('Elle ', 'met', ' un chapeau pour aller au soleil.', true),
    ],
  },
  {
    id: 'donc',
    mots: [
      h(
        'donc',
        'une conjonction de coordination qui annonce une conséquence',
        'on peut le remplacer par « par conséquent »',
        fait(
          'o4-donc',
          'academie-donc',
          'Marque la conclusion nécessaire d’un raisonnement ou la constatation d’une évidence.',
        ),
      ),
      h(
        'dont',
        'un pronom relatif qui équivaut à « de qui », « duquel » ou « de laquelle »',
        'on peut le remplacer par « de qui » ou « duquel »',
        fait(
          'o4-dont',
          'cnrtl-dont',
          'Il est l’équivalent de de qui, duquel, de laquelle, desquels, desquelles lorsque l’antécédent, substantif ou pronom, désigne un être animé',
        ),
      ),
    ],
    phrases: [
      p('Il pleut, ', 'donc', ' j’emporte un parapluie.'),
      p('Tu es en retard, ', 'donc', ' tu cours.'),
      p('Voici le jeu ', 'dont', ' tu as envie.'),
      p('Les voisins ', 'dont', ' le chat est malade arrivent.', true),
      p('Le livre ', 'dont', ' je te parle est sur la table.', true),
      p('Il fait nuit, ', 'donc', ' nous rentrons.', true),
    ],
  },
  {
    id: 'or',
    mots: [
      h(
        'or',
        'une conjonction de coordination qui ajoute un fait nouveau au récit',
        'on peut la remplacer par « cependant »',
        fait(
          'o4-or',
          'academie-or',
          'Sert à introduire un élément nouveau dans le discours, un fait nouveau dans la narration',
        ),
      ),
      h(
        'hors',
        'une préposition qui veut dire « à l’extérieur de »',
        'on peut la remplacer par « à l’extérieur de »',
        fait('o4-hors', 'academie-hors', 'À l’extérieur de. Hors la ville, hors Paris.'),
      ),
    ],
    phrases: [
      p('Nous pensions arriver tôt ; ', 'or', ' un embouteillage nous a retardés.', false, ['mais']),
      p('Le chat dormait ; ', 'or', ' le téléphone a sonné.', true, ['mais']),
      p('Le ballon est tombé ', 'hors', ' du terrain.'),
      p('Ce devoir est ', 'hors', ' sujet.'),
      p('Le chien reste ', 'hors', ' de la maison.'),
    ],
  },
  {
    id: 'car',
    mots: [
      h(
        'car',
        'une conjonction de coordination qui donne une explication',
        'on peut la remplacer par « parce que »',
        fait('o4-car', 'academie-car', 'Sert à introduire l’explication de ce qui vient d’être énoncé.'),
      ),
      h(
        'quart',
        'un nom : une des quatre parties égales d’un tout',
        'on peut dire « le quart de » ou « un quart d’heure »',
        fait('o4-quart', 'academie-quart', 'Une des quatre parties égales d’un tout.'),
      ),
    ],
    phrases: [
      p('Prends un parapluie, ', 'car', ' il va pleuvoir.'),
      p('Je ne sors pas, ', 'car', ' j’ai trop de devoirs.'),
      p('Un ', 'quart', ' d’heure s’est écoulé.'),
      p('Il a mangé le ', 'quart', ' de la tarte.'),
      p('Elle reste au lit, ', 'car', ' elle a de la fièvre.', true),
      p('Nous avons fait le ', 'quart', ' du chemin.'),
    ],
  },
];

export const SENS_HOMOPHONES_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « car » vient d’un mot latin qui voulait dire « pourquoi ? ».',
    fait('o4-car-latin', 'academie-car', 'Du latin classique quare, adverbe interrogatif, « pourquoi ? »'),
  ),
];

// ───────────────────────── 2. Participe passé ou infinitif ─────────────────────────

export interface PhraseVerbe {
  readonly inf: string;
  readonly part: string;
  readonly avant: string;
  readonly apres: string;
  /** Forme attendue. */
  readonly forme: 'inf' | 'part';
}

const v = (inf: string, part: string, forme: PhraseVerbe['forme'], avant: string, apres: string): PhraseVerbe => ({
  inf,
  part,
  forme,
  avant,
  apres,
});

export const PHRASES_VERBES: readonly PhraseVerbe[] = [
  v('laver', 'lavé', 'inf', 'Avant de manger, il faut ', ' les mains.'),
  v('laver', 'lavé', 'part', 'Après le jeu, il a ', ' ses mains.'),
  v('marcher', 'marché', 'inf', 'Nous allons ', ' dans la forêt.'),
  v('marcher', 'marché', 'part', 'Le randonneur a ', ' toute la nuit.'),
  v('dessiner', 'dessiné', 'inf', 'Mon frère aime ', ' des dragons.'),
  v('dessiner', 'dessiné', 'part', 'Le dessin est ', ' avec soin.'),
  v('ranger', 'rangé', 'inf', 'Tu peux ', ' ton sac ici.'),
  v('ranger', 'rangé', 'part', 'Le sac est ', ' sous le banc.'),
  v('chanter', 'chanté', 'inf', 'Elle va ', ' devant la classe.'),
  v('chanter', 'chanté', 'part', 'Elle a ', ' devant la classe.'),
  v('oublier', 'oublié', 'inf', 'Ils vont ', ' leurs clés au vestiaire.'),
  v('oublier', 'oublié', 'part', 'Ils ont ', ' leurs clés au vestiaire.'),
  v('regarder', 'regardé', 'inf', 'Papa aime ', ' les étoiles.'),
  v('regarder', 'regardé', 'part', 'Papa a ', ' les étoiles toute la soirée.'),
  v('fermer', 'fermé', 'inf', 'Pense à ', ' la porte en sortant.'),
  v('fermer', 'fermé', 'part', 'Le magasin est ', ' le dimanche.'),
  v('préparer', 'préparé', 'inf', 'Nous allons ', ' un gâteau.'),
  v('préparer', 'préparé', 'part', 'Nous avons ', ' un gâteau.'),
  v('trouver', 'trouvé', 'inf', 'Il espère ', ' la solution.'),
  v('trouver', 'trouvé', 'part', 'Il a ', ' la solution.'),
  v('visiter', 'visité', 'inf', 'Ils rêvent de ', ' le musée.'),
  v('visiter', 'visité', 'part', 'Ils ont ', ' le musée.'),
  v('jouer', 'joué', 'inf', 'Les enfants viennent ', ' dehors.'),
  v('jouer', 'joué', 'part', 'Les enfants ont ', ' dehors.'),
];

export interface PhraseDouble {
  readonly avant: string;
  /** Premier verbe (participe passé) puis second verbe (infinitif) : infinitif et forme attendue. */
  readonly a: readonly [inf: string, forme: string];
  readonly milieu: string;
  readonly b: readonly [inf: string, forme: string];
  readonly apres: string;
}

export const PHRASES_DOUBLES: readonly PhraseDouble[] = [
  { avant: 'Elle a ', a: ['décider', 'décidé'], milieu: ' de ', b: ['ranger', 'ranger'], apres: ' sa chambre.' },
  { avant: 'Il a ', a: ['oublier', 'oublié'], milieu: ' de ', b: ['fermer', 'fermer'], apres: ' la porte.' },
  {
    avant: 'Papa a ',
    a: ['préparer', 'préparé'],
    milieu: ' le repas : viens le ',
    b: ['goûter', 'goûter'],
    apres: ' !',
  },
  {
    avant: 'Nous avons ',
    a: ['trouver', 'trouvé'],
    milieu: ' le moyen de ',
    b: ['visiter', 'visiter'],
    apres: ' le musée.',
  },
];

export const FAITS_PARTICIPE = {
  participe: fait(
    'o4-participe',
    'academie-participe',
    'On obtient le participe passé par l’adjonction au radical de la terminaison -é ou -i, pour les verbes des premier et deuxième groupes',
  ),
  infinitif: fait(
    'o4-infinitif',
    'academie-infinitif',
    'Mode impersonnel du verbe qui exprime l’action ou l’état d’une façon abstraite et sans détermination de nombre ni de personne.',
  ),
};

export const SENS_PARTICIPE_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « participe » vient d’un mot latin qui veut dire « participation ».',
    fait('o4-participe-latin', 'academie-participe', 'Emprunté du latin participium, « participation ; participe »'),
  ),
];

// ───────────────────────── 3. Mots de même famille ─────────────────────────

export interface Famille {
  readonly racine: string;
  /** Lettre finale muette du radical (« grand » → d), si elle existe. */
  readonly muette?: string;
  /** Mots de la famille, avec leur fait. */
  readonly membres: readonly { readonly mot: string; readonly faitId: string }[];
  /** Mot qui ressemble à la famille mais n'en est pas, avec ce que dit sa source. */
  readonly intrus?: { readonly mot: string; readonly pourquoi: string; readonly faitId: string };
  /** Phrase avec le radical incomplet (sans sa lettre muette) : avant, après. */
  readonly phrase?: { readonly avant: string; readonly apres: string };
}

const m = (mot: string, source: string, citation: string) => ({ mot, faitId: fait(`o4-fam-${mot}`, source, citation) });

export const FAMILLES: readonly Famille[] = [
  {
    racine: 'camp',
    muette: 'p',
    membres: [
      m('camper', 'academie-camper', 'Dérivé de camp.'),
      m('campement', 'academie-campement', 'Dérivé de camper.'),
    ],
    phrase: { avant: 'Les scouts installent leur cam', apres: ' près du lac.' },
  },
  {
    racine: 'grand',
    muette: 'd',
    membres: [
      m('grandir', 'academie-grandir', 'Dérivé de grand.'),
      m('agrandir', 'academie-agrandir', 'Dérivé de grand.'),
    ],
    intrus: {
      mot: 'grange',
      pourquoi: 'vient du latin « granum », le grain : un bâtiment pour les récoltes, sans rapport avec « grand »',
      faitId: fait('o4-fam-grange', 'academie-grange', 'dérivé du latin classique granum, « grain, graine »'),
    },
    phrase: { avant: 'Un gran', apres: ' arbre ombrage la cour.' },
  },
  {
    racine: 'lait',
    muette: 't',
    membres: [
      m('laitage', 'academie-laitage', 'Dérivé de lait.'),
      m('laiterie', 'academie-laiterie', 'Dérivé de lait.'),
    ],
    phrase: { avant: 'Je bois un verre de lai', apres: ' chaud.' },
  },
  {
    racine: 'dent',
    muette: 't',
    membres: [
      m('dentiste', 'academie-dentiste', 'Dérivé de dent.'),
      m('denture', 'academie-denture', 'Dérivé de dent.'),
    ],
    phrase: { avant: 'Elle a mal à une den', apres: ' depuis ce matin.' },
  },
  {
    racine: 'bois',
    muette: 's',
    membres: [
      m('boiserie', 'academie-boiserie', 'Dérivé de bois.'),
      m('reboiser', 'academie-reboiser', 'Dérivé de boiser.'),
    ],
    intrus: {
      mot: 'boisson',
      pourquoi: 'vient d’un mot latin qui veut dire « action de boire », sans rapport avec « bois »',
      faitId: fait('o4-fam-boisson', 'academie-boisson', 'action de boire'),
    },
    phrase: { avant: 'Nous ramassons du boi', apres: ' dans la forêt.' },
  },
  {
    racine: 'lent',
    muette: 't',
    membres: [
      m('lentement', 'academie-lentement', 'Dérivé de lent.'),
      m('lenteur', 'academie-lenteur', 'Dérivé de lent.'),
    ],
    intrus: {
      mot: 'lentille',
      pourquoi: 'vient du latin « lenticula » : une graine, sans rapport avec « lent »',
      faitId: fait('o4-fam-lentille', 'academie-lentille', 'Issu du latin lenticula, de même sens.'),
    },
    phrase: { avant: 'Le train est très len', apres: ' ce matin.' },
  },
  {
    racine: 'terre',
    membres: [
      m('enterrer', 'academie-enterrer', 'Dérivé de terre.'),
      m('atterrir', 'academie-atterrir', 'Dérivé de terre.'),
    ],
    intrus: {
      mot: 'terrible',
      pourquoi: 'vient d’un mot latin qui veut dire « qui inspire la terreur », sans rapport avec « terre »',
      faitId: fait('o4-fam-terrible', 'cnrtl-terrible', '« qui inspire la terreur »'),
    },
  },
  {
    racine: 'mer',
    membres: [m('marée', 'academie-maree', 'Dérivé de mer')],
    intrus: {
      mot: 'marteau',
      pourquoi: 'vient du latin « martulus » : un outil, sans rapport avec « mer »',
      faitId: fait(
        'o4-fam-marteau',
        'academie-marteau',
        'Issu du latin martulus, marculus, diminutif de marcus, « marteau ».',
      ),
    },
  },
  {
    racine: 'sable',
    membres: [m('ensabler', 'academie-ensabler', 'Dérivé de sable.')],
  },
];

export const SENS_FAMILLE_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Autrefois, « atterrir » voulait dire « se remplir de terre ».',
    fait('o4-atterrir-sens', 'academie-atterrir', 'comme pronominal, au sens de « se remplir de terre »'),
  ),
];

// ───────────────────────── 4. Accords complexes en dictée ─────────────────────────

export const SENS_ACCORDS_DICTEE_4E: readonly Sens[] = [
  sens(
    'histoire',
    'Le mot « dictée » est le participe passé de « dicter », devenu un nom.',
    fait('o4-dictee', 'academie-dictee', 'Forme féminine substantivée du participe passé de dicter.'),
  ),
];
