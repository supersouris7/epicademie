/**
 * Données du chapitre « Modes et valeurs » (4e) : faits cités, formes relevées sur les pages de conjugaison du CNRTL
 * et phrases écrites pour l'exercice. Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa
 * citation exacte. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');
const tlfiCond = fait('cnrtl-f4-conditionnel');

// ───────────────────────── Formes des verbes irréguliers ─────────────────────────

export type Temps = 'present' | 'imparfait' | 'passeSimple' | 'futur' | 'conditionnel';
export const NOM_TEMPS: Readonly<Record<Temps, string>> = {
  present: 'présent',
  imparfait: 'imparfait',
  passeSimple: 'passé simple',
  futur: 'futur simple',
  conditionnel: 'conditionnel présent',
};

/** Six formes par temps (je, tu, il, nous, vous, ils), sans le pronom. */
export const FORMES_4E = {
  être: {
    present: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
    imparfait: ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'],
    passeSimple: ['fus', 'fus', 'fut', 'fûmes', 'fûtes', 'furent'],
    futur: ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'],
    conditionnel: ['serais', 'serais', 'serait', 'serions', 'seriez', 'seraient'],
  },
  avoir: {
    present: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    imparfait: ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'],
    passeSimple: ['eus', 'eus', 'eut', 'eûmes', 'eûtes', 'eurent'],
    futur: ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'],
    conditionnel: ['aurais', 'aurais', 'aurait', 'aurions', 'auriez', 'auraient'],
  },
  aller: {
    present: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    imparfait: ['allais', 'allais', 'allait', 'allions', 'alliez', 'allaient'],
    passeSimple: ['allai', 'allas', 'alla', 'allâmes', 'allâtes', 'allèrent'],
    futur: ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'],
    conditionnel: ['irais', 'irais', 'irait', 'irions', 'iriez', 'iraient'],
  },
  faire: {
    present: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
    imparfait: ['faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'],
    passeSimple: ['fis', 'fis', 'fit', 'fîmes', 'fîtes', 'firent'],
    futur: ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'],
    conditionnel: ['ferais', 'ferais', 'ferait', 'ferions', 'feriez', 'feraient'],
  },
  dire: {
    present: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
    imparfait: ['disais', 'disais', 'disait', 'disions', 'disiez', 'disaient'],
    passeSimple: ['dis', 'dis', 'dit', 'dîmes', 'dîtes', 'dirent'],
    futur: ['dirai', 'diras', 'dira', 'dirons', 'direz', 'diront'],
    conditionnel: ['dirais', 'dirais', 'dirait', 'dirions', 'diriez', 'diraient'],
  },
  venir: {
    present: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
    imparfait: ['venais', 'venais', 'venait', 'venions', 'veniez', 'venaient'],
    passeSimple: ['vins', 'vins', 'vint', 'vînmes', 'vîntes', 'vinrent'],
    futur: ['viendrai', 'viendras', 'viendra', 'viendrons', 'viendrez', 'viendront'],
    conditionnel: ['viendrais', 'viendrais', 'viendrait', 'viendrions', 'viendriez', 'viendraient'],
  },
  tenir: {
    present: ['tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'],
    imparfait: ['tenais', 'tenais', 'tenait', 'tenions', 'teniez', 'tenaient'],
    passeSimple: ['tins', 'tins', 'tint', 'tînmes', 'tîntes', 'tinrent'],
    futur: ['tiendrai', 'tiendras', 'tiendra', 'tiendrons', 'tiendrez', 'tiendront'],
    conditionnel: ['tiendrais', 'tiendrais', 'tiendrait', 'tiendrions', 'tiendriez', 'tiendraient'],
  },
  voir: {
    present: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
    imparfait: ['voyais', 'voyais', 'voyait', 'voyions', 'voyiez', 'voyaient'],
    passeSimple: ['vis', 'vis', 'vit', 'vîmes', 'vîtes', 'virent'],
    futur: ['verrai', 'verras', 'verra', 'verrons', 'verrez', 'verront'],
    conditionnel: ['verrais', 'verrais', 'verrait', 'verrions', 'verriez', 'verraient'],
  },
  pouvoir: {
    present: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
    imparfait: ['pouvais', 'pouvais', 'pouvait', 'pouvions', 'pouviez', 'pouvaient'],
    passeSimple: ['pus', 'pus', 'put', 'pûmes', 'pûtes', 'purent'],
    futur: ['pourrai', 'pourras', 'pourra', 'pourrons', 'pourrez', 'pourront'],
    conditionnel: ['pourrais', 'pourrais', 'pourrait', 'pourrions', 'pourriez', 'pourraient'],
  },
  vouloir: {
    present: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
    imparfait: ['voulais', 'voulais', 'voulait', 'voulions', 'vouliez', 'voulaient'],
    passeSimple: ['voulus', 'voulus', 'voulut', 'voulûmes', 'voulûtes', 'voulurent'],
    futur: ['voudrai', 'voudras', 'voudra', 'voudrons', 'voudrez', 'voudront'],
    conditionnel: ['voudrais', 'voudrais', 'voudrait', 'voudrions', 'voudriez', 'voudraient'],
  },
  savoir: {
    present: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
    imparfait: ['savais', 'savais', 'savait', 'savions', 'saviez', 'savaient'],
    passeSimple: ['sus', 'sus', 'sut', 'sûmes', 'sûtes', 'surent'],
    futur: ['saurai', 'sauras', 'saura', 'saurons', 'saurez', 'sauront'],
    conditionnel: ['saurais', 'saurais', 'saurait', 'saurions', 'sauriez', 'sauraient'],
  },
  devoir: {
    present: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
    imparfait: ['devais', 'devais', 'devait', 'devions', 'deviez', 'devaient'],
    passeSimple: ['dus', 'dus', 'dut', 'dûmes', 'dûtes', 'durent'],
    futur: ['devrai', 'devras', 'devra', 'devrons', 'devrez', 'devront'],
    conditionnel: ['devrais', 'devrais', 'devrait', 'devrions', 'devriez', 'devraient'],
  },
  prendre: {
    present: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
    imparfait: ['prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'],
    passeSimple: ['pris', 'pris', 'prit', 'prîmes', 'prîtes', 'prirent'],
    futur: ['prendrai', 'prendras', 'prendra', 'prendrons', 'prendrez', 'prendront'],
    conditionnel: ['prendrais', 'prendrais', 'prendrait', 'prendrions', 'prendriez', 'prendraient'],
  },
  mettre: {
    present: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'],
    imparfait: ['mettais', 'mettais', 'mettait', 'mettions', 'mettiez', 'mettaient'],
    passeSimple: ['mis', 'mis', 'mit', 'mîmes', 'mîtes', 'mirent'],
    futur: ['mettrai', 'mettras', 'mettra', 'mettrons', 'mettrez', 'mettront'],
    conditionnel: ['mettrais', 'mettrais', 'mettrait', 'mettrions', 'mettriez', 'mettraient'],
  },
  recevoir: {
    present: ['reçois', 'reçois', 'reçoit', 'recevons', 'recevez', 'reçoivent'],
    imparfait: ['recevais', 'recevais', 'recevait', 'recevions', 'receviez', 'recevaient'],
    passeSimple: ['reçus', 'reçus', 'reçut', 'reçûmes', 'reçûtes', 'reçurent'],
    futur: ['recevrai', 'recevras', 'recevra', 'recevrons', 'recevrez', 'recevront'],
    conditionnel: ['recevrais', 'recevrais', 'recevrait', 'recevrions', 'recevriez', 'recevraient'],
  },
  courir: {
    present: ['cours', 'cours', 'court', 'courons', 'courez', 'courent'],
    imparfait: ['courais', 'courais', 'courait', 'courions', 'couriez', 'couraient'],
    passeSimple: ['courus', 'courus', 'courut', 'courûmes', 'courûtes', 'coururent'],
    futur: ['courrai', 'courras', 'courra', 'courrons', 'courrez', 'courront'],
    conditionnel: ['courrais', 'courrais', 'courrait', 'courrions', 'courriez', 'courraient'],
  },
  mourir: {
    present: ['meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'],
    imparfait: ['mourais', 'mourais', 'mourait', 'mourions', 'mouriez', 'mouraient'],
    passeSimple: ['mourus', 'mourus', 'mourut', 'mourûmes', 'mourûtes', 'moururent'],
    futur: ['mourrai', 'mourras', 'mourra', 'mourrons', 'mourrez', 'mourront'],
    conditionnel: ['mourrais', 'mourrais', 'mourrait', 'mourrions', 'mourriez', 'mourraient'],
  },
  envoyer: {
    present: ['envoie', 'envoies', 'envoie', 'envoyons', 'envoyez', 'envoient'],
    imparfait: ['envoyais', 'envoyais', 'envoyait', 'envoyions', 'envoyiez', 'envoyaient'],
    passeSimple: ['envoyai', 'envoyas', 'envoya', 'envoyâmes', 'envoyâtes', 'envoyèrent'],
    futur: ['enverrai', 'enverras', 'enverra', 'enverrons', 'enverrez', 'enverront'],
    conditionnel: ['enverrais', 'enverrais', 'enverrait', 'enverrions', 'enverriez', 'enverraient'],
  },
} as const satisfies Record<string, Record<Temps, readonly string[]>>;

export type Irregulier = keyof typeof FORMES_4E;
export const IRREGULIERS = Object.keys(FORMES_4E) as Irregulier[];

export const formeDe = (v: Irregulier, t: Temps, personne: number): string => {
  const f = FORMES_4E[v][t][personne];
  if (f === undefined) throw new RangeError(`forme inconnue : ${v} ${t} ${personne}`);
  return f;
};

const sansAccent: Readonly<Record<string, string>> = { é: 'e', è: 'e', ê: 'e', ç: 'c' };
export const sourceVerbe = (v: string): string => `cnrtl-conj-${v.replace(/[éèêç]/g, (c) => sansAccent[c] ?? c)}`;

const voyelle = /^[aàâeéèêiîoôuûh]/;
/** « je » s'écrit « j’ » devant une voyelle. */
export const avecPronom = (pronom: string, forme: string): string =>
  pronom === 'je' && voyelle.test(forme) ? `j’${forme}` : `${pronom} ${forme}`;

/** Une ligne citée par verbe : les formes telles qu'elles se lisent sur la page (pronoms compris). */
const PRONOMS_PAGE = ['je', 'tu', 'il/elle/on', 'nous', 'vous', 'ils/elles'] as const;
const CONJUGAISONS: readonly Fait[] = IRREGULIERS.map((v) =>
  fait(sourceVerbe(v))(
    `conj-${v}`,
    (Object.keys(NOM_TEMPS) as Temps[])
      .flatMap((t) => PRONOMS_PAGE.map((p, i) => avecPronom(p, formeDe(v, t, i))))
      .join(' … '),
  ),
);

// ───────────────────────── Faits ─────────────────────────

const REGLES: readonly Fait[] = [
  prog('cond-programme', 'Étudier la valeur temporelle et les valeurs modales du conditionnel.'),
  gram(
    'cond-indicatif',
    'le conditionnel, en dépit d’une tradition encore vivace, doit bien être considéré comme un temps de l’indicatif',
  ),
  gram(
    'cond-futur-passe',
    'le passage d’un énoncé du type Je dis qu’elle viendra à Je disais qu’elle viendrait montre bien que le conditionnel ne constitue qu’une variante du futur dans un contexte au passé',
  ),
  gram(
    'cond-hypothese',
    'le conditionnel s’emploie pour indiquer la conséquence d’une hypothèse exclue dans le présent (irréel du présent : Si je le pouvais, je viendrais)',
  ),
  gram('cond-eventualite', 'Le Président aurait quitté le pays. (valeur d’éventualité)'),
  gram('cond-doute', 'cet emploi du conditionnel exprime le doute du locuteur sur l’événement décrit'),
  tlfiCond(
    'cond-temporelle',
    'En relation avec l’expression d’un moment du passé, il évoque le futur par rapport à ce passé',
  ),
  tlfiCond('cond-attenuation', 'en dehors d’un tel système, il est le mode de l’imaginaire ou de l’atténuation'),
  gram('cond-latin', 'le conditionnel, inconnu du latin, voit ses emplois exprimés notamment par le subjonctif'),

  prog(
    'aspect-programme',
    'Approfondir l’emploi des valeurs aspectuelles des temps étudiés précédemment : borné et non borné, accompli et non accompli.',
  ),
  gram('aspect-duree', 'le temps aspectuel (ou « aspect ») : ce temps est celui de la durée interne de l’action'),
  gram(
    'aspect-borne',
    'certains temps, comme le passé simple, incluent les bornes du procès et en donnent une vue globale (François Ier régna trente-deux ans) tandis que d’autres, comme l’imparfait, n’incluent pas les bornes du procès et le présentent dans son déroulement',
  ),
  gram(
    'aspect-accompli',
    'les temps composés signifient l’aspect accompli des temps simples : Elle dort (aspect non accompli : l’action de dormir est en cours de déroulement) ; Elle a dormi (aspect accompli : l’action de dormir est achevée)',
  ),
  gram(
    'aspect-latin',
    'la langue avait hérité d’un système où l’aspect de l’action (action unique, action répétée, action envisagée en son début, action envisagée en son achèvement, etc.) était plus important que le système temporel',
  ),

  prog('subj-programme', 'Identifier les valeurs du mode subjonctif.'),
  gram(
    'subj-modales',
    'Il n’a donc que des valeurs modales, c’est-à-dire exprimant l’attitude du locuteur sur son propos, sa subjectivité (souhait, regret, doute, etc.).',
  ),
  gram(
    'subj-liste',
    'souhait (Je désire qu’elle vienne), regret (Je regrette qu’elle ait fait cette erreur), ordre (Qu’elle entre !)',
  ),
  gram('subj-anticipation', 'anticipation (Je dois partir avant qu’il pleuve)'),
  gram(
    'subj-independante',
    'avec ou sans que, le subjonctif s’emploie aussi en propositions indépendantes (Vive la République ! Qu’elle s’en aille !)',
  ),
  gram('subj-latin', 'le latin a fondu les emplois du subjonctif et de l’optatif en un seul mode, le subjonctif'),

  prog(
    'irr-programme',
    'Maitriser la conjugaison des verbes réguliers et des principaux verbes irréguliers en fonction de la variation de leur radical, sans viser l’exhaustivité.',
  ),
  gram('irr-radicaux', 'la conjugaison du verbe mobilise plusieurs formes du radical'),
  gram('irr-trois', 'verbes à plus de trois radicaux : auxiliaires être, avoir et aller'),
];

export const FAITS_MODES_4E: readonly Fait[] = [...REGLES, ...CONJUGAISONS];

export const faitModes4e = (id: string): Fait => {
  const f = FAITS_MODES_4E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsModes4e = (...ids: readonly string[]): Fait[] => ids.map(faitModes4e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitModes4e(f);
  return { type, text, source, citation };
};

export const SENS_MODES_4E = {
  conditionnel: [
    sens(
      'histoire',
      'Le conditionnel n’existait pas en latin : le subjonctif jouait notamment son rôle.',
      'cond-latin',
    ),
  ],
  aspect: [
    sens(
      'histoire',
      'Le latin a hérité d’un système où l’aspect de l’action comptait plus que le temps.',
      'aspect-latin',
    ),
  ],
  subjonctif: [
    sens('histoire', 'Le latin a réuni deux anciens modes, le subjonctif et l’optatif, en un seul.', 'subj-latin'),
  ],
  irreguliers: [sens('savais-tu', '« Être », « avoir » et « aller » ont chacun plus de trois radicaux.', 'irr-trois')],
} as const;

// ───────────────────────── 1. Valeurs du conditionnel ─────────────────────────

export type ValeurCond = 'futur' | 'hypothese' | 'information' | 'politesse' | 'imaginaire';

export const LABEL_COND: Readonly<Record<ValeurCond, string>> = {
  futur: 'un futur vu depuis le passé',
  hypothese: 'la conséquence d’une hypothèse',
  information: 'une information non confirmée',
  politesse: 'une demande polie (atténuation)',
  imaginaire: 'un monde imaginaire',
};

export interface PhraseCond {
  readonly phrase: string;
  /** Le verbe au conditionnel, tel qu'il est écrit dans la phrase. */
  readonly verbe: string;
  readonly valeur: ValeurCond;
}

const cond =
  (valeur: ValeurCond) =>
  (phrase: string, verbe: string): PhraseCond => ({ phrase, verbe, valeur });
const futur = cond('futur');
const hypo = cond('hypothese');
const info = cond('information');
const poli = cond('politesse');
const imag = cond('imaginaire');

export const CONDITIONNELS: readonly PhraseCond[] = [
  futur('Elle a promis qu’elle viendrait samedi.', 'viendrait'),
  futur('Le guide annonçait que la visite durerait une heure.', 'durerait'),
  futur('Je savais que tu réussirais.', 'réussirais'),
  futur('Il a dit qu’il rangerait sa chambre.', 'rangerait'),
  futur('La météo prévoyait qu’il pleuvrait.', 'pleuvrait'),
  futur('Nous pensions que le match commencerait tôt.', 'commencerait'),
  futur('Mon voisin a affirmé qu’il reviendrait lundi.', 'reviendrait'),
  futur('Les élèves croyaient que la sortie serait annulée.', 'serait'),
  hypo('Si j’avais un vélo, je viendrais plus vite.', 'viendrais'),
  hypo('Si tu écoutais, tu comprendrais.', 'comprendrais'),
  hypo('Si nous étions riches, nous achèterions un bateau.', 'achèterions'),
  hypo('S’il faisait beau, nous mangerions dehors.', 'mangerions'),
  hypo('Si elle pouvait, elle dormirait toute la matinée.', 'dormirait'),
  hypo('Si la salle était libre, nous répéterions.', 'répéterions'),
  hypo('Si vous veniez, nous serions contents.', 'serions'),
  hypo('Si le bus passait ici, je le prendrais.', 'prendrais'),
  info('Selon la radio, la route serait fermée.', 'serait'),
  info('D’après un voisin, le magasin ouvrirait bientôt.', 'ouvrirait'),
  info('Selon des témoins, un renard se promènerait dans le parc.', 'promènerait'),
  info('Selon le journal, le musée recevrait une nouvelle statue.', 'recevrait'),
  info('D’après les premières images, le record serait battu.', 'serait'),
  info('D’après une rumeur, le directeur partirait l’an prochain.', 'partirait'),
  info('Selon certains passants, la fumée viendrait de la cuisine.', 'viendrait'),
  info('Selon la presse, les deux équipes se rencontreraient en mars.', 'rencontreraient'),
  poli('Je voudrais un verre d’eau, s’il vous plaît.', 'voudrais'),
  poli('Pourriez-vous m’indiquer la gare ?', 'Pourriez'),
  poli('Auriez-vous un stylo à me prêter ?', 'Auriez'),
  poli('J’aimerais vous poser une question.', 'aimerais'),
  poli('Pourrais-tu fermer la fenêtre, s’il te plaît ?', 'Pourrais'),
  poli('Nous souhaiterions réserver une table, s’il vous plaît.', 'souhaiterions'),
  poli('Sauriez-vous où se trouve la mairie ?', 'Sauriez'),
  poli('Voudriez-vous patienter un instant ?', 'Voudriez'),
  imag('On serait des pirates et ce banc serait notre navire.', 'serait'),
  imag('Pour jouer, tu serais la reine et moi le garde.', 'serais'),
  imag('Jouons : le salon serait une jungle.', 'serait'),
  imag('Dans notre jeu, je serais astronaute et tu piloterais la fusée.', 'piloterais'),
  imag('Dans mon rêve, nous habiterions un château au milieu des nuages.', 'habiterions'),
  imag('Pour notre jeu, le tapis serait la mer et les coussins seraient des îles.', 'seraient'),
  imag('Imagine : cette cabane serait un temple et nous chercherions un trésor.', 'chercherions'),
];

export interface Passage {
  /** La phrase au présent, qui contient un futur. */
  readonly present: string;
  /** La phrase au passé, avec un trou noté « … ». */
  readonly debut: string;
  readonly fin: string;
  readonly forme: string;
  readonly futur: string;
  readonly imparfait: string;
}

const passage = (
  present: string,
  [debut, fin]: readonly [string, string],
  forme: string,
  [futurFaux, imparfait]: readonly [string, string],
): Passage => ({ present, debut, fin, forme, futur: futurFaux, imparfait });

export const PASSAGES_COND: readonly Passage[] = [
  passage('Je dis qu’elle viendra.', ['Je disais qu’elle', '.'], 'viendrait', ['viendra', 'venait']),
  passage('Il annonce qu’il partira.', ['Il annonçait qu’il', '.'], 'partirait', ['partira', 'partait']),
  passage('Tu sais que je serai là.', ['Tu savais que je', 'là.'], 'serais', ['serai', 'étais']),
  passage('Elle croit que nous aurons le temps.', ['Elle croyait que nous', 'le temps.'], 'aurions', [
    'aurons',
    'avions',
  ]),
  passage('Ils disent qu’ils iront au parc.', ['Ils disaient qu’ils', 'au parc.'], 'iraient', ['iront', 'allaient']),
  passage('Je pense que tu feras ce gâteau.', ['Je pensais que tu', 'ce gâteau.'], 'ferais', ['feras', 'faisais']),
  passage('Il promet qu’il pourra aider.', ['Il promettait qu’il', 'aider.'], 'pourrait', ['pourra', 'pouvait']),
  passage('Nous espérons que vous verrez le film.', ['Nous espérions que vous', 'le film.'], 'verriez', [
    'verrez',
    'voyiez',
  ]),
  passage('Elle jure qu’elle finira ce soir.', ['Elle jurait qu’elle', 'ce soir.'], 'finirait', [
    'finira',
    'finissait',
  ]),
  passage('Vous dites que vous prendrez le train.', ['Vous disiez que vous', 'le train.'], 'prendriez', [
    'prendrez',
    'preniez',
  ]),
];

/** Phrases au futur simple : ce ne sont pas des conditionnels. */
export const FUTURS: readonly { readonly phrase: string; readonly verbe: string }[] = [
  { phrase: 'Demain, je viendrai avec mon vélo.', verbe: 'viendrai' },
  { phrase: 'Ce soir, nous mangerons dehors.', verbe: 'mangerons' },
  { phrase: 'Samedi, tu verras la mer.', verbe: 'verras' },
  { phrase: 'Plus tard, le magasin ouvrira ses portes.', verbe: 'ouvrira' },
  { phrase: 'La semaine prochaine, ils partiront tôt.', verbe: 'partiront' },
  { phrase: 'Dans une heure, vous aurez la réponse.', verbe: 'aurez' },
];

// ───────────────────────── 2. Aspect ─────────────────────────

export interface Action {
  readonly phrase: string;
  readonly verbe: string;
}

const action = (phrase: string, verbe: string): Action => ({ phrase, verbe });

/** Passé simple : l'action est vue en entier, avec ses limites (aspect borné). */
export const BORNEES: readonly Action[] = [
  action('Le roi régna trente ans.', 'régna'),
  action('Le navire traversa l’océan en un mois.', 'traversa'),
  action('Elle marcha jusqu’au sommet de la colline.', 'marcha'),
  action('Il lut la lettre d’une traite.', 'lut'),
  action('Les cavaliers franchirent le pont.', 'franchirent'),
  action('La tempête dura toute la nuit.', 'dura'),
  action('Le peintre acheva son tableau.', 'acheva'),
  action('Nous restâmes deux jours dans ce village.', 'restâmes'),
  action('La troupe joua la pièce jusqu’au bout.', 'joua'),
  action('Il vécut là pendant dix ans.', 'vécut'),
  action('Le coureur fit trois fois le tour du lac.', 'fit'),
  action('Les voyageurs dormirent à l’auberge.', 'dormirent'),
];

/** Imparfait : l'action est en cours, sans limites montrées (aspect non borné). */
export const NON_BORNEES: readonly Action[] = [
  action('Le roi invitait des artistes à sa cour.', 'invitait'),
  action('Le navire avançait sur les vagues.', 'avançait'),
  action('Elle marchait le long de la rivière.', 'marchait'),
  action('Il lisait près de la fenêtre.', 'lisait'),
  action('Les cavaliers galopaient dans la plaine.', 'galopaient'),
  action('La pluie tombait sur les toits.', 'tombait'),
  action('Le peintre mélangeait ses couleurs.', 'mélangeait'),
  action('Nous cherchions des coquillages sur le sable.', 'cherchions'),
  action('La troupe répétait dans la grange.', 'répétait'),
  action('Les oiseaux chantaient dans le jardin.', 'chantaient'),
  action('Le vent soufflait sur la mer.', 'soufflait'),
  action('Les voyageurs bavardaient au coin du feu.', 'bavardaient'),
];

export interface VerbeMelange {
  /** La forme écrite dans la phrase. */
  readonly forme: string;
  readonly infinitif: string;
  /** La forme du même sujet à l'autre temps (erreur typique). */
  readonly autre: string;
}

export interface Melange {
  readonly phrase: string;
  /** Verbe à l'imparfait (non borné). */
  readonly cours: VerbeMelange;
  /** Verbe au passé simple (borné). */
  readonly entier: VerbeMelange;
}

type Triplet = readonly [forme: string, infinitif: string, autre: string];
const verbeMelange = ([forme, infinitif, autre]: Triplet): VerbeMelange => ({ forme, infinitif, autre });
const melange = (phrase: string, cours: Triplet, entier: Triplet): Melange => ({
  phrase,
  cours: verbeMelange(cours),
  entier: verbeMelange(entier),
});

export const MELANGES: readonly Melange[] = [
  melange('La pluie tombait quand le car arriva.', ['tombait', 'tomber', 'tomba'], ['arriva', 'arriver', 'arrivait']),
  melange('Il lisait quand la cloche sonna.', ['lisait', 'lire', 'lut'], ['sonna', 'sonner', 'sonnait']),
  melange(
    'Nous marchions lorsque le loup hurla.',
    ['marchions', 'marcher', 'marchâmes'],
    ['hurla', 'hurler', 'hurlait'],
  ),
  melange('Le roi dormait quand le messager entra.', ['dormait', 'dormir', 'dormit'], ['entra', 'entrer', 'entrait']),
  melange(
    'Les enfants jouaient lorsque l’orage éclata.',
    ['jouaient', 'jouer', 'jouèrent'],
    ['éclata', 'éclater', 'éclatait'],
  ),
  melange('Elle chantait quand un verre tomba.', ['chantait', 'chanter', 'chanta'], ['tomba', 'tomber', 'tombait']),
  melange(
    'Le marin observait la mer quand le vent tourna.',
    ['observait', 'observer', 'observa'],
    ['tourna', 'tourner', 'tournait'],
  ),
  melange(
    'Le soleil brillait quand ils partirent.',
    ['brillait', 'briller', 'brilla'],
    ['partirent', 'partir', 'partaient'],
  ),
  melange(
    'Le garde sommeillait lorsque la porte grinça.',
    ['sommeillait', 'sommeiller', 'sommeilla'],
    ['grinça', 'grincer', 'grinçait'],
  ),
  melange('Nous dînions quand le facteur frappa.', ['dînions', 'dîner', 'dînâmes'], ['frappa', 'frapper', 'frappait']),
];

export interface Accompli {
  /** Action en cours : « Elle dort. » */
  readonly simple: string;
  readonly sujet: string;
  readonly suite: string;
  readonly infinitif: string;
  readonly verbeSimple: string;
  /** La forme composée qui montre l'action achevée. */
  readonly compose: string;
  /** Une forme composée d'un autre temps (erreur typique). */
  readonly autre: string;
}

const accompli = (
  [sujet, verbeSimple, suite]: readonly [string, string, string],
  infinitif: string,
  [compose, autre]: readonly [string, string],
): Accompli => ({
  simple: `${sujet} ${verbeSimple}${suite}.`,
  sujet,
  suite,
  infinitif,
  verbeSimple,
  compose,
  autre,
});

export const ACCOMPLIS: readonly Accompli[] = [
  accompli(['Elle', 'dort', ''], 'dormir', ['a dormi', 'avait dormi']),
  accompli(['Il', 'chantait', ''], 'chanter', ['avait chanté', 'a chanté']),
  accompli(['Tu', 'finiras', ' ton dessin'], 'finir', ['auras fini', 'as fini']),
  accompli(['Nous', 'mangeons', ' une pomme'], 'manger', ['avons mangé', 'avions mangé']),
  accompli(['Ils', 'lisaient', ' le journal'], 'lire', ['avaient lu', 'ont lu']),
  accompli(['Vous', 'écrirez', ' la lettre'], 'écrire', ['aurez écrit', 'avez écrit']),
  accompli(['Elle', 'courait', ''], 'courir', ['avait couru', 'a couru']),
  accompli(['Tu', 'travailles', ''], 'travailler', ['as travaillé', 'avais travaillé']),
  accompli(['Nous', 'jouerons', ' la pièce'], 'jouer', ['aurons joué', 'avons joué']),
  accompli(['Il', 'répond', ' au maire'], 'répondre', ['a répondu', 'avait répondu']),
  accompli(['Vous', 'chantiez', ' en chœur'], 'chanter', ['aviez chanté', 'avez chanté']),
  accompli(['Ils', 'bâtiront', ' une cabane'], 'bâtir', ['auront bâti', 'ont bâti']),
];

// ───────────────────────── 3. Valeurs du subjonctif ─────────────────────────

export type ValeurSubj = 'souhait' | 'regret' | 'doute' | 'ordre' | 'anticipation';

export const NOMS_SUBJ: Readonly<Record<ValeurSubj, string>> = {
  souhait: 'un souhait',
  regret: 'un regret',
  doute: 'un doute',
  ordre: 'un ordre',
  anticipation: 'une anticipation',
};

/** Chaque valeur s'écrit aussi avec les mots que les explications emploient (« espoir », « déception »…). */
export const ECRITURES_SUBJ: Readonly<Record<ValeurSubj, readonly string[]>> = {
  souhait: [
    ...['souhait', 'un souhait', 'le souhait', 'vœu', 'un vœu', 'le vœu', 'désir', 'un désir', 'le désir'],
    ...['espoir', 'un espoir', 'l’espoir'],
  ],
  regret: ['regret', 'un regret', 'le regret', 'déception', 'une déception', 'la déception'],
  doute: [
    ...['doute', 'un doute', 'le doute', 'incertitude', 'une incertitude', 'l’incertitude'],
    ...['hésitation', 'une hésitation', 'l’hésitation'],
  ],
  ordre: [
    ...['ordre', 'un ordre', 'l’ordre', 'commandement', 'un commandement', 'exigence', 'une exigence'],
    ...['commande', 'une commande', 'la commande', 'injonction', 'une injonction', 'l’injonction'],
  ],
  anticipation: [
    ...['anticipation', 'une anticipation', 'l’anticipation', 'antériorité', 'l’antériorité'],
    ...['attente', 'une attente', 'l’attente'],
  ],
};

export interface PhraseSubj {
  readonly phrase: string;
  /** Verbe au subjonctif, tel qu'il est écrit. */
  readonly verbe: string;
  readonly valeur: ValeurSubj;
  /** La phrase contient un mot qui nomme la valeur (« je souhaite ») : réservé aux premiers niveaux. */
  readonly annoncee: boolean;
}

const subj =
  (valeur: ValeurSubj, annoncee = false) =>
  (phrase: string, verbe: string): PhraseSubj => ({ phrase, verbe, valeur, annoncee });
const souhaitDit = subj('souhait', true);
const souhait = subj('souhait');
const regretDit = subj('regret', true);
const regret = subj('regret');
const douteDit = subj('doute', true);
const doute = subj('doute');
const ordreDit = subj('ordre', true);
const ordre = subj('ordre');
const avant = subj('anticipation');

export const SUBJONCTIFS: readonly PhraseSubj[] = [
  souhaitDit('Je souhaite que tu viennes.', 'viennes'),
  souhaitDit('Nous souhaitons que la fête soit réussie.', 'soit'),
  souhaitDit('Je désire qu’elle réussisse.', 'réussisse'),
  souhait('Pourvu qu’il fasse beau demain !', 'fasse'),
  souhait('Pourvu que le bus soit à l’heure !', 'soit'),
  souhait('Puisses-tu retrouver ton chat !', 'Puisses'),
  souhait('Que cette nouvelle année vous soit douce !', 'soit'),
  souhait('Pourvu que nous ayons de la neige !', 'ayons'),
  souhait('Vive la liberté !', 'Vive'),
  regretDit('Je regrette que tu partes.', 'partes'),
  regretDit('Nous regrettons que le spectacle soit fini.', 'soit'),
  regret('Dommage que la piscine soit fermée !', 'soit'),
  regret('Il est regrettable que tu ne viennes pas !', 'viennes'),
  regret('Je suis désolé que vous soyez malade.', 'soyez'),
  regret('Hélas, il est triste que nous ne puissions pas rester.', 'puissions'),
  regret('Dommage qu’il pleuve le jour de la sortie !', 'pleuve'),
  douteDit('Je doute qu’il sache la réponse.', 'sache'),
  douteDit('Mon frère doute que je puisse le battre.', 'puisse'),
  douteDit('Elle doute que nous ayons le temps.', 'ayons'),
  doute('Je ne crois pas qu’elle vienne ce soir.', 'vienne'),
  doute('Je ne pense pas qu’ils aient raison.', 'aient'),
  doute('Il n’est pas sûr que le train parte.', 'parte'),
  doute('Il est peu probable que ce vélo soit réparé.', 'soit'),
  doute('Je ne suis pas persuadé qu’il comprenne.', 'comprenne'),
  ordreDit('J’exige que tu sois à l’heure.', 'sois'),
  ordreDit('Le capitaine ordonne que chacun soit prêt.', 'soit'),
  ordre('Qu’il entre !', 'entre'),
  ordre('Qu’elles sortent immédiatement !', 'sortent'),
  ordre('Que personne ne bouge !', 'bouge'),
  ordre('Que chacun reprenne sa place !', 'reprenne'),
  ordre('Qu’ils attendent dehors !', 'attendent'),
  ordre('Qu’on ferme cette porte !', 'ferme'),
  avant('Je dois partir avant qu’il pleuve.', 'pleuve'),
  avant('Rentre le linge avant qu’il fasse nuit.', 'fasse'),
  avant('Mets la table avant que les invités soient là.', 'soient'),
  avant('Fermez les volets avant qu’il fasse froid.', 'fasse'),
  avant('Appelle-la avant qu’elle parte.', 'parte'),
  avant('Rentrons avant qu’il soit trop tard.', 'soit'),
  avant('Range tes affaires avant que ta mère revienne.', 'revienne'),
  avant('Finissons ce dessin avant que la lumière baisse.', 'baisse'),
];

/** Phrases à l'indicatif : aucun subjonctif. */
export const INDICATIFS: readonly { readonly phrase: string; readonly verbe: string }[] = [
  { phrase: 'Je pense qu’elle viendra.', verbe: 'viendra' },
  { phrase: 'Il sait que nous sommes prêts.', verbe: 'sommes' },
  { phrase: 'Je crois que vous avez raison.', verbe: 'avez' },
  { phrase: 'Elle voit que la porte est ouverte.', verbe: 'est' },
  { phrase: 'Nous remarquons que le ciel devient gris.', verbe: 'devient' },
  { phrase: 'Il annonce que le match commencera tôt.', verbe: 'commencera' },
  { phrase: 'Je constate que tu fais des progrès.', verbe: 'fais' },
];

// ───────────────────────── 4. Verbes irréguliers en contexte ─────────────────────────

export interface Contexte {
  readonly avant: string;
  readonly verbe: Irregulier;
  readonly temps: Temps;
  readonly personne: number;
  readonly apres: string;
}

const ctx = (avant: string, verbe: Irregulier, temps: Temps, personne: number, apres: string): Contexte => ({
  avant,
  verbe,
  temps,
  personne,
  apres,
});

export const CONTEXTES: readonly Contexte[] = [
  ctx('Chaque été, nous', 'aller', 'imparfait', 3, ' à la mer.'),
  ctx('Autrefois, vous', 'faire', 'imparfait', 4, ' le pain à la maison.'),
  ctx('Quand il était petit, il', 'avoir', 'imparfait', 2, ' un vieux cartable.'),
  ctx('En ce moment, ils', 'prendre', 'present', 5, ' le bus.'),
  ctx('Aujourd’hui, vous', 'dire', 'present', 4, ' la vérité.'),
  ctx('Ce matin, ils', 'venir', 'present', 5, ' avec nous.'),
  ctx('Demain, je', 'voir', 'futur', 0, ' le nouveau musée.'),
  ctx('La semaine prochaine, tu', 'recevoir', 'futur', 1, ' ta carte.'),
  ctx('Bientôt, nous', 'savoir', 'futur', 3, ' la réponse.'),
  ctx('Hier soir, les enfants', 'voir', 'passeSimple', 5, ' une étoile filante.'),
  ctx('Soudain, le cavalier', 'mettre', 'passeSimple', 2, ' pied à terre.'),
  ctx('Ce jour-là, les marins', 'devoir', 'passeSimple', 5, ' attendre.'),
  ctx('Si j’avais le temps, je', 'venir', 'conditionnel', 0, ' t’aider.'),
  ctx('Si tu voulais, tu', 'pouvoir', 'conditionnel', 1, ' réussir.'),
  ctx('Si le chemin était sec, elles', 'courir', 'conditionnel', 5, ' plus vite.'),
  ctx('Si nous promettions, nous', 'tenir', 'conditionnel', 3, ' parole.'),
];
