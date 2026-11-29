/**
 * Données du chapitre « Orthographe » (5e) : faits cités et mots écrits pour l'exercice. Les écritures sont celles de
 * l'orthographe traditionnelle ; aucun mot retenu n'est modifié par les rectifications de 1990.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';
import { faitVocabulaire5e } from './vocabulaire-5e.donnees.ts';

const faits = new Map<string, Fait>();
const slug = (mot: string): string => mot.normalize('NFD').replace(/\p{M}/gu, '').replaceAll(' ', '-');
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id, source, citation });
  return id;
};
const acad = (article: string, citation: string, id: string = slug(article)) =>
  fait(`o5-${id}`, `academie-${slug(article)}`, citation);

for (const id of ['v5-prog-derivation', 'v5-prog-radical', 'v5-prog-regularites']) {
  const f = faitVocabulaire5e(id);
  faits.set(f.id, f);
}

// ───────────────────────── 1. Dérivation et orthographe ─────────────────────────

fait('o5-in', 'academie-pref-in', 'IN- (variantes : il-, im-, ir-).');
fait(
  'o5-re-s',
  'academie-pref-re',
  'Quand le préfixe est suivi d’un s, celui-ci se redouble le plus souvent, comme dans Ressasser, Ressemblance, Ressentir',
);
fait('o5-re-voyelle', 'academie-pref-re', 'devient ré- devant une voyelle ou un h muet');
fait(
  'o5-de',
  'academie-pref-de',
  'Élément de composition utilisé comme préfixe pour exprimer l’idée de cessation ou de privation',
);

const tlfPrefixe = (id: string, source: 'in' | 'de', citation: string) =>
  fait(`o5-${id}`, `cnrtl-prefixe-${source}`, citation);
tlfPrefixe('in-l', 'in', 'In- + l > ill-');
tlfPrefixe('in-bp', 'in', 'In- + b ou p > imb-, imp-');
tlfPrefixe('in-m', 'in', 'In- + m a) > imm-');
tlfPrefixe('in-r', 'in', 'in- + r > irr-');
tlfPrefixe('de-voyelle', 'de', 'par euphonie devant voyelle et h muet : désagréable');
tlfPrefixe(
  'de-s',
  'de',
  'Devant la consonne s, quand elle fait partie du rad. et qu’elle se trouve en position intervocalique il y a redoublement de s',
);

export type Regle = 'negation' | 'double-s' | 'des' | 'liaison';

export interface Prefixe {
  readonly base: string;
  readonly mot: string;
  /** Préfixe ajouté, tel qu'on le nomme dans l'énoncé. */
  readonly ajout: 'in-' | 'dé-' | 're-';
  readonly regle: Regle;
  /** Écritures fautives typiques. */
  readonly fautes: readonly [string, string, string];
  readonly phrase: string;
  readonly faitId: string;
}

const pref = (donnees: Omit<Prefixe, 'faitId'>, citation: string): Prefixe => ({
  ...donnees,
  faitId: acad(donnees.mot, citation, `derive-${slug(donnees.mot)}`),
});

export const PREFIXES: readonly Prefixe[] = [
  pref(
    {
      base: 'lisible',
      mot: 'illisible',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['ilisible', 'inlisible', 'illisibe'],
      phrase: 'Ce message est {}.',
    },
    'Dérivé de lisible.',
  ),
  pref(
    {
      base: 'logique',
      mot: 'illogique',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['ilogique', 'inlogique', 'illogic'],
      phrase: 'Ce calcul est {}.',
    },
    'Dérivé de logique.',
  ),
  pref(
    {
      base: 'réel',
      mot: 'irréel',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['iréel', 'inréel', 'irrél'],
      phrase: 'Le décor paraît {}.',
    },
    'Dérivé de réel.',
  ),
  pref(
    {
      base: 'responsable',
      mot: 'irresponsable',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['iresponsable', 'inresponsable', 'irresponsible'],
      phrase: 'Ce choix est {}.',
    },
    'Dérivé de responsable.',
  ),
  pref(
    {
      base: 'réfléchi',
      mot: 'irréfléchi',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['iréfléchi', 'inréfléchi', 'irrefléchi'],
      phrase: 'Son geste est {}.',
    },
    'Dérivé de réfléchi.',
  ),
  pref(
    {
      base: 'respirable',
      mot: 'irrespirable',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['irespirable', 'inrespirable', 'irrespirible'],
      phrase: 'L’air devient {}.',
    },
    'Dérivé de respirable.',
  ),
  pref(
    {
      base: 'réalisable',
      mot: 'irréalisable',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['iréalisable', 'inréalisable', 'irréalisible'],
      phrase: 'Ce projet semble {}.',
    },
    'Dérivé de réalisable.',
  ),
  pref(
    {
      base: 'mangeable',
      mot: 'immangeable',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['imangeable', 'inmangeable', 'immangable'],
      phrase: 'Ce plat brûlé est {}.',
    },
    'Dérivé de mangeable.',
  ),
  pref(
    {
      base: 'buvable',
      mot: 'imbuvable',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['inbuvable', 'immbuvable', 'imbuvabe'],
      phrase: 'Ce sirop est {}.',
    },
    'Dérivé de buvable.',
  ),
  pref(
    {
      base: 'poli',
      mot: 'impoli',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['inpoli', 'immpoli', 'impolli'],
      phrase: 'Ce client est {}.',
    },
    'Dérivé de poli.',
  ),
  pref(
    {
      base: 'actif',
      mot: 'inactif',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['innactif', 'imactif', 'inactife'],
      phrase: 'Le volcan reste {}.',
    },
    'Dérivé d’actif.',
  ),
  pref(
    {
      base: 'exact',
      mot: 'inexact',
      ajout: 'in-',
      regle: 'negation',
      fautes: ['innexact', 'inexat', 'inegzact'],
      phrase: 'Le résultat est {}.',
    },
    'Dérivé d’exact.',
  ),
  pref(
    {
      base: 'ordre',
      mot: 'désordre',
      ajout: 'dé-',
      regle: 'des',
      fautes: ['déordre', 'dessordre', 'désorde'],
      phrase: 'Quel {} dans ce placard !',
    },
    'Dérivé d’ordre.',
  ),
  pref(
    {
      base: 'habiller',
      mot: 'déshabiller',
      ajout: 'dé-',
      regle: 'des',
      fautes: ['déhabiller', 'désabiller', 'dessabiller'],
      phrase: 'Il faut {} la poupée.',
    },
    'Dérivé d’habiller.',
  ),
  pref(
    {
      base: 'obéir',
      mot: 'désobéir',
      ajout: 'dé-',
      regle: 'des',
      fautes: ['déobéir', 'dessobéir', 'désobéïr'],
      phrase: 'Personne ne veut {}.',
    },
    'Dérivé d’obéir.',
  ),
  pref(
    {
      base: 'saler',
      mot: 'dessaler',
      ajout: 'dé-',
      regle: 'double-s',
      fautes: ['désaler', 'déssaler', 'dessaller'],
      phrase: 'Il faut {} la morue.',
    },
    'Dérivé de saler.',
  ),
  pref(
    {
      base: 'sécher',
      mot: 'dessécher',
      ajout: 'dé-',
      regle: 'double-s',
      fautes: ['désécher', 'déssécher', 'dessècher'],
      phrase: 'Le vent va {} la terre.',
    },
    'Dérivé de sécher.',
  ),
  pref(
    {
      base: 'servir',
      mot: 'desservir',
      ajout: 'dé-',
      regle: 'double-s',
      fautes: ['déservir', 'désservir', 'desserver'],
      phrase: 'Aide-moi à {} la table.',
    },
    'Dérivé de servir.',
  ),
  pref(
    {
      base: 'souder',
      mot: 'dessouder',
      ajout: 'dé-',
      regle: 'double-s',
      fautes: ['désouder', 'déssouder', 'dessoudder'],
      phrase: 'La chaleur peut {} le tuyau.',
    },
    'Dérivé de souder.',
  ),
  pref(
    {
      base: 'sortir',
      mot: 'ressortir',
      ajout: 're-',
      regle: 'double-s',
      fautes: ['resortir', 'réssortir', 'ressortire'],
      phrase: 'Je dois {} ce soir.',
    },
    'Dérivé de sortir.',
  ),
  pref(
    {
      base: 'saisir',
      mot: 'ressaisir',
      ajout: 're-',
      regle: 'double-s',
      fautes: ['resaisir', 'réssaisir', 'ressaisire'],
      phrase: 'Il veut {} la corde.',
    },
    'Dérivé de saisir.',
  ),
  pref(
    {
      base: 'sentir',
      mot: 'ressentir',
      ajout: 're-',
      regle: 'double-s',
      fautes: ['resentir', 'réssentir', 'ressentire'],
      phrase: 'On peut {} le froid.',
    },
    'Dérivé de sentir.',
  ),
  pref(
    {
      base: 'souder',
      mot: 'ressouder',
      ajout: 're-',
      regle: 'double-s',
      fautes: ['resouder', 'réssouder', 'ressoudder'],
      phrase: 'Il faut {} la pièce.',
    },
    'Dérivé de souder.',
  ),
  pref(
    {
      base: 'écrire',
      mot: 'réécrire',
      ajout: 're-',
      regle: 'liaison',
      fautes: ['reécrire', 'rééecrire', 'réécrir'],
      phrase: 'Tu vas {} la fin.',
    },
    'Dérivé d’écrire.',
  ),
  pref(
    {
      base: 'organiser',
      mot: 'réorganiser',
      ajout: 're-',
      regle: 'liaison',
      fautes: ['reorganiser', 'rorganiser', 'réorganisser'],
      phrase: 'Nous devons {} la salle.',
    },
    'Dérivé d’organiser.',
  ),
];

/** Écritures justes d'un mot dérivé (« récrire » est aussi une écriture reçue de « réécrire »). */
export const AUTRES_ECRITURES: Readonly<Record<string, readonly string[]>> = { réécrire: ['récrire'] };
acad('réécrire', 'On dit aussi Récrire.', 'variante-recrire');

// ───────────────────────── 2. Mots de même radical ─────────────────────────

export interface Radical {
  readonly mot: string;
  readonly parent: string;
  /** Forme latine ou ancienne qui garde la lettre. */
  readonly latin: string;
  /** Le mot commencé, sans sa lettre difficile (niveau 4). */
  readonly masque: string;
  /** Phrase avec « {} » à la place du mot. */
  readonly phrase: string;
  readonly fautes: readonly [string, string, string];
  /** Mots qui se ressemblent mais n'aident pas : ils ne sont pas de la famille. */
  readonly intrus: readonly [string, string, string];
  readonly faitId: string;
  readonly faitParent: string;
}

const radical = (r: Omit<Radical, 'faitId' | 'faitParent'>, citation: string, citationParent: string): Radical => ({
  ...r,
  faitId: acad(r.mot, citation, `radical-${slug(r.mot)}`),
  faitParent: acad(r.parent, citationParent, `parent-${slug(r.parent)}`),
});

export const RADICAUX: readonly Radical[] = [
  radical(
    {
      mot: 'dent',
      parent: 'dentiste',
      latin: 'dentis',
      masque: 'den…',
      phrase: 'Il a mal à une {}.',
      fautes: ['dant', 'den', 'dens'],
      intrus: ['danse', 'dans', 'daim'],
    },
    'Du latin dens, dentis',
    'Dérivé de dent.',
  ),
  radical(
    {
      mot: 'doigt',
      parent: 'digital',
      latin: 'digitus',
      masque: 'doi…',
      phrase: 'Il lève un {} pour parler.',
      fautes: ['doit', 'doig', 'doi'],
      intrus: ['droit', 'dos', 'drôle'],
    },
    'digitus, en latin classique',
    'Emprunté du latin digitalis',
  ),
  radical(
    {
      mot: 'corps',
      parent: 'corporel',
      latin: 'corpus',
      masque: 'cor…',
      phrase: 'Le sportif échauffe tout son {}.',
      fautes: ['cors', 'corp', 'cor'],
      intrus: ['corde', 'corne', 'cordial'],
    },
    'Du latin corpus.',
    'Emprunté du latin corporalis, de corpus, corporis, « corps ».',
  ),
  radical(
    {
      mot: 'grand',
      parent: 'grandeur',
      latin: 'grandis',
      masque: 'gran…',
      phrase: 'Mon frère est {} pour son âge.',
      fautes: ['grant', 'gran', 'grans'],
      intrus: ['grange', 'grain', 'granit'],
    },
    'Issu du latin grandis',
    'Dérivé de grand.',
  ),
  radical(
    {
      mot: 'long',
      parent: 'longueur',
      latin: 'longus',
      masque: 'lon…',
      phrase: 'Le chemin est {} de trois kilomètres.',
      fautes: ['lon', 'lont', 'lonc'],
      intrus: ['loup', 'lorgner', 'loin'],
    },
    'Issu du latin longus',
    'Dérivé de long.',
  ),
  radical(
    {
      mot: 'plomb',
      parent: 'plombier',
      latin: 'plumbum',
      masque: 'plom…',
      phrase: 'Ce vieux tuyau est en {}.',
      fautes: ['plom', 'plon', 'plont'],
      intrus: ['plonger', 'plume', 'plat'],
    },
    'Issu du latin plumbum',
    'Dérivé de plomb.',
  ),
  radical(
    {
      mot: 'drap',
      parent: 'draper',
      latin: 'drappus',
      masque: 'dra…',
      phrase: 'Elle change le {} du lit.',
      fautes: ['dra', 'drat', 'dras'],
      intrus: ['drame', 'dragon', 'drôle'],
    },
    'Du bas latin drappus',
    'Dérivé de drap.',
  ),
  radical(
    {
      mot: 'front',
      parent: 'frontal',
      latin: 'frontis',
      masque: 'fron…',
      phrase: 'La sueur coule sur son {}.',
      fautes: ['fron', 'frond', 'frons'],
      intrus: ['fronde', 'froid', 'fruit'],
    },
    'Dérivé du latin frons, frontis',
    'Relatif au front ou proche du front.',
  ),
  radical(
    {
      mot: 'art',
      parent: 'artiste',
      latin: 'artis',
      masque: 'ar…',
      phrase: 'La danse est un {}.',
      fautes: ['ar', 'ard', 'are'],
      intrus: ['arc', 'arbre', 'arme'],
    },
    'Emprunté du latin ars, artis',
    'dérivé de ars, artis, « art ».',
  ),
  radical(
    {
      mot: 'port',
      parent: 'portuaire',
      latin: 'portus',
      masque: 'por…',
      phrase: 'Le navire entre au {}.',
      fautes: ['por', 'porc', 'pord'],
      intrus: ['porc', 'pore', 'pot'],
    },
    'Emprunté du latin portus',
    'Dérivé de port I.',
  ),
  radical(
    {
      mot: 'lait',
      parent: 'laitage',
      latin: 'lactis',
      masque: 'lai…',
      phrase: 'Le chaton boit du {}.',
      fautes: ['lai', 'laid', 'lé'],
      intrus: ['laine', 'laisse', 'laid'],
    },
    'Issu du latin lac, lactis',
    'Dérivé de lait.',
  ),
  radical(
    {
      mot: 'champ',
      parent: 'champêtre',
      latin: 'campus',
      masque: 'cham…',
      phrase: 'Le blé pousse dans le {}.',
      fautes: ['chan', 'chant', 'cham'],
      intrus: ['chant', 'chance', 'chambre'],
    },
    'Du latin campus, « plaine »',
    'Relatif aux champs, à la campagne.',
  ),
  radical(
    {
      mot: 'compter',
      parent: 'comptable',
      latin: 'computare',
      masque: 'com…er',
      phrase: 'Mon petit frère sait {} jusqu’à dix.',
      fautes: ['conter', 'comter', 'compté'],
      intrus: ['conte', 'comte', 'content'],
    },
    'Du latin computare, « compter, calculer »',
    'Dérivé de compter.',
  ),
];

// ───────────────────────── 3. Régularités orthographiques ─────────────────────────

acad(
  'cédille',
  'qu’on met sous la lettre c quand elle précède un a, un o, ou un u, pour indiquer qu’elle se prononce comme un s sourd.',
  'cedille',
);
fait(
  'o5-s-double',
  'academie-lettre-s',
  'lorsqu’il est soit redoublé, soit précédé ou suivi d’une consonne, ou encore à la fin d’un mot lorsqu’il se fait entendre, s se prononce « ss »',
);
fait(
  'o5-s-seul',
  'academie-lettre-s',
  'Dans le corps d’un mot, lorsqu’il est placé entre deux voyelles ou entre une voyelle et un h muet ou, dans le cas d’une liaison avec un autre mot commençant par une voyelle ou un h muet, s se sonorise en « z »',
);
fait(
  'o5-gu',
  'academie-lettre-g',
  'Pour obtenir la même prononciation devant les voyelles e, i, y, on intercale un u entre le g et cette voyelle',
);
fait(
  'o5-ge',
  'academie-lettre-g',
  'Pour obtenir la même prononciation devant les voyelles a, o, u, on intercale un e entre le g et cette voyelle',
);

export type Reflexe = 'cedille' | 'double-s' | 'gu' | 'ge';

export interface MotRegulier {
  readonly mot: string;
  readonly reflexe: Reflexe;
  /** Mot masqué autour de la difficulté, et son sens. */
  readonly masque: string;
  readonly sens: string;
  readonly fautes: readonly [string, string];
}

const regulier = (
  mot: string,
  reflexe: Reflexe,
  masque: string,
  sens: string,
  fautes: MotRegulier['fautes'],
): MotRegulier => ({ mot, reflexe, masque, sens, fautes });

export const REGULIERS: readonly MotRegulier[] = [
  regulier('garçon', 'cedille', 'gar…on', 'un enfant de sexe masculin', ['garcon', 'garsson']),
  regulier('leçon', 'cedille', 'le…on', 'ce qu’on apprend en classe', ['lecon', 'lesson']),
  regulier('façade', 'cedille', 'fa…ade', 'le devant d’une maison', ['facade', 'fassade']),
  regulier('glaçon', 'cedille', 'gla…on', 'un petit cube d’eau gelée', ['glacon', 'glasson']),
  regulier('maçon', 'cedille', 'ma…on', 'l’ouvrier qui bâtit des murs', ['macon', 'masson']),
  regulier('poisson', 'double-s', 'poi…on', 'un animal qui nage avec des nageoires', ['poison', 'poiçon']),
  regulier('coussin', 'double-s', 'cou…in', 'un petit sac rembourré pour s’appuyer', ['cousin', 'couçin']),
  regulier('assiette', 'double-s', 'a…iette', 'la pièce de vaisselle où l’on mange', ['asiette', 'açiette']),
  regulier('boisson', 'double-s', 'boi…on', 'un liquide que l’on boit', ['boison', 'boiçon']),
  regulier('chaussure', 'double-s', 'chau…ure', 'ce qu’on met aux pieds', ['chausure', 'chauçure']),
  regulier('guitare', 'gu', '…itare', 'un instrument à cordes', ['gitare', 'guittare']),
  regulier('guêpe', 'gu', '…êpe', 'un insecte jaune et noir qui pique', ['gêpe', 'guèpe']),
  regulier('guide', 'gu', '…ide', 'la personne qui montre le chemin', ['gide', 'guidde']),
  regulier('bague', 'gu', 'ba…e', 'un anneau porté au doigt', ['bage', 'baggue']),
  regulier('pigeon', 'ge', 'pi…on', 'un oiseau gris des villes', ['pigon', 'pijjon']),
  regulier('plongeon', 'ge', 'plon…on', 'un saut la tête la première dans l’eau', ['plongon', 'plonjon']),
  regulier('bourgeon', 'ge', 'bour…on', 'la future feuille au bout d’une branche', ['bourgon', 'bourjon']),
  regulier('nageoire', 'ge', 'na…oire', 'ce qui permet au poisson d’avancer', ['nagoire', 'najoire']),
];

export interface VerbeRegulier {
  readonly infinitif: string;
  /** Forme avec « nous » au présent. */
  readonly forme: string;
  readonly suite: string;
}

const conj = (infinitif: string, forme: string, suite: string): VerbeRegulier => ({ infinitif, forme, suite });

/** Verbes en -cer et -ger : la lettre s'adapte devant « o ». */
export const VERBES_REGULIERS: readonly VerbeRegulier[] = [
  conj('avancer', 'avançons', 'vers la sortie'),
  conj('lancer', 'lançons', 'le ballon'),
  conj('commencer', 'commençons', 'le travail'),
  conj('placer', 'plaçons', 'les chaises'),
  conj('tracer', 'traçons', 'un cercle'),
  conj('plonger', 'plongeons', 'dans le bassin'),
  conj('manger', 'mangeons', 'à midi'),
  conj('voyager', 'voyageons', 'en train'),
  conj('ranger', 'rangeons', 'la salle'),
  conj('nager', 'nageons', 'vers la rive'),
];

// ───────────────────────── Faits et sources ─────────────────────────

export const FAITS_ORTHOGRAPHE_5E: readonly Fait[] = [...faits.values()];

export const faitOrthographe5e = (id: string): Fait => {
  const x = faits.get(id);
  if (!x) throw new RangeError(`fait inconnu : ${id}`);
  return x;
};

export const SENS_ORTHOGRAPHE_5E = {
  derivation: {
    type: 'usage',
    text: 'Pour écrire « ressentir » avec deux s, pense au préfixe « re- » placé devant « sentir ».',
    source: 'academie-pref-re',
    citation:
      'Quand le préfixe est suivi d’un s, celui-ci se redouble le plus souvent, comme dans Ressasser, Ressemblance, Ressentir',
  },
  radical: {
    type: 'histoire',
    text: 'Le p de « compter » rappelle le latin « computare », « calculer ».',
    source: 'academie-compter',
    citation: 'Du latin computare, « compter, calculer »',
  },
  regularites: {
    type: 'histoire',
    text: 'Le mot « cédille » vient de l’espagnol et voulait dire « petit z ».',
    source: 'academie-cedille',
    citation: 'Emprunté de l’espagnol cerilla, puis cedilla, proprement « petit z ».',
  },
} as const satisfies Record<string, Sens>;
