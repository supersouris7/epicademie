/**
 * Données du chapitre « Emploi des temps et des modes » (5e) : faits cités et phrases écrites pour l'exercice (aucun
 * prénom). Les formes conjuguées de l'aspect viennent des tables des chapitres de conjugaison.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';
const GRAMMAIRE = 'eduscol-grammaire-francais';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait(PROGRAMME);
const gram = fait(GRAMMAIRE);
const present = fait('academie-present');
const imparfait = fait('academie-imparfait');
const passe = fait('academie-passe');
const imperatif = fait('cnrtl-imperatif');

export const FAITS_TEMPS_MODES_5E: readonly Fait[] = [
  prog('t5-valeurs', 'Approfondir sa maitrise des valeurs temporelles et aspectuelles des temps simples et composés.'),
  prog('t5-modes', 'Approfondir sa maitrise des modes indicatif et impératif.'),
  gram(
    't5-valeurs-sens',
    'On parlera donc des « valeurs du présent », des « valeurs de l’imparfait », etc. pour désigner le sens particulier que prennent les temps de l’indicatif dans tel ou tel contexte.',
  ),
  gram(
    't5-present-valeurs',
    'le présent peut avoir diverses valeurs temporelles : une valeur de présent ponctuel (Je vous remercie), de présent étendu (Il pleut depuis une heure), de présent de vérité générale (L’humain est mortel), de futur proche (J’arrive dans un instant)',
  ),
  present(
    't5-enonciation',
    'Le présent peut marquer la stricte coïncidence entre le procès et le moment de l’énonciation, comme dans « Je vous félicite » ou « Le téléphone sonne ! »',
  ),
  present(
    't5-verite',
    'Présent de vérité générale ou présent gnomique, utilisé pour énoncer des vérités atemporelles, comme dans « L’angle droit mesure 90 degrés » ou « La fortune sourit aux audacieux ».',
  ),
  present(
    't5-narration',
    'Présent historique ou présent de narration, présent de l’indicatif employé à la place d’un passé pour rendre un récit plus vivant',
  ),
  imparfait(
    't5-imparfait',
    'L’imparfait sert essentiellement à marquer la durée, à décrire un état, à exprimer la répétition.',
  ),
  passe(
    't5-passe-evenement',
    'Dans la phrase « Il était encore lycéen quand la guerre éclata », le passé simple introduit un évènement survenant au cours d’une période évoquée à l’imparfait.',
  ),
  passe('t5-recit', 'Le passé simple, parfois appelé passé historique, est avec l’imparfait un des temps du récit.'),
  passe(
    't5-passe-compose',
    'temps composé de l’indicatif qui présente une action achevée au moment de l’énonciation en la considérant dans son rapport avec le présent',
  ),
  fait('academie-plus-que-parfait')(
    't5-pqp',
    'Temps composé, qui présente une action achevée au moment de l’énonciation et antérieure à une autre action, elle-même située dans le passé et prise comme point de référence.',
  ),
  fait('academie-futur')(
    't5-futur-anterieur',
    'Futur antérieur, temps composé de l’indicatif, qui exprime l’antériorité d’une action à venir par rapport à un moment ou à une action futurs',
  ),
  fait('academie-arriere-plan')(
    't5-arriere-plan',
    'Ce qui est ou semble secondaire par rapport à ce qui occupe l’esprit ou retient l’attention.',
  ),
  fait('cnrtl-plan')('t5-premier-plan', 'Au premier plan. Au niveau le plus important'),
  gram(
    't5-indicatif',
    'L’indicatif est le seul mode temporel : il permet de situer l’action désignée par le verbe dans le passé (passé simple et imparfait), dans le présent (présent) ou dans le futur (futur et conditionnel).',
  ),
  gram('t5-imperatif', 'L’impératif est le mode utilisé pour donner un ordre.'),
  gram(
    't5-personnes',
    'l’impératif est un mode défectif qui ne comporte que trois personnes (Chante ! Chantons ! Chantez !)',
  ),
  gram('t5-defense', 'un ordre négatif (Ne dis rien ! Ne reviens pas !) est aussi appelé défense.'),
  gram('t5-futur-ordre', 'Vous fermerez la porte. (valeur impérative)'),
  gram('t5-present-ordre', 'Tu sors d’ici ! (valeur impérative)'),
  imperatif('t5-souhait', 'Mode exprimant un ordre, une défense ou un souhait'),
  gram(
    't5-accompli',
    'les temps composés signifient l’aspect accompli des temps simples : Elle dort (aspect non accompli : l’action de dormir est en cours de déroulement) ; Elle a dormi (aspect accompli : l’action de dormir est achevée).',
  ),
  gram(
    't5-opposition',
    'non accompli/accompli : cette opposition est marquée par l’opposition entre les temps simples et les temps composés',
  ),
  gram(
    't5-latin',
    'En latin, cette organisation constitue une innovation car la langue avait hérité d’un système où l’aspect de l’action (action unique, action répétée, action envisagée en son début, action envisagée en son achèvement, etc.) était plus important que le système temporel.',
  ),
];

export const faitTempsModes = (id: string): Fait => {
  const x = FAITS_TEMPS_MODES_5E.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};

const sensDe = (type: Sens['type'], text: string, id: string, citation?: string): Sens => {
  const f = faitTempsModes(id);
  return { type, text, source: f.source, citation: citation ?? f.citation };
};

export const SENS_TEMPS_MODES = {
  valeurs: sensDe('savais-tu', 'Le présent sert aussi à dire des vérités valables à toute époque.', 't5-verite'),
  plans: sensDe('savais-tu', 'Le passé simple et l’imparfait sont deux temps du récit.', 't5-recit'),
  modes: sensDe('usage', 'L’impératif sert à exprimer un ordre, une défense ou un souhait.', 't5-souhait'),
  aspect: sensDe(
    'histoire',
    'Le latin avait hérité d’un système où l’aspect de l’action comptait plus que le temps.',
    't5-latin',
  ),
};

// ───────────────────────── 1. Valeurs des temps ─────────────────────────

export type Valeur =
  | 'enonciation'
  | 'verite'
  | 'narration'
  | 'proche'
  | 'description'
  | 'habitude'
  | 'evenement'
  | 'lien'
  | 'anterieurPasse'
  | 'anterieurFutur';

export const NOM_VALEUR: Record<Valeur, string> = {
  enonciation: 'action au moment où l’on parle',
  verite: 'vérité générale',
  narration: 'récit au passé rendu vivant',
  proche: 'futur proche',
  description: 'description dans le passé',
  habitude: 'habitude répétée dans le passé',
  evenement: 'évènement du récit',
  lien: 'action achevée, liée au présent',
  anterieurPasse: 'action avant une autre, dans le passé',
  anterieurFutur: 'action avant une autre, dans le futur',
};

/** Forme courte, pour la bulle de réponse d’une association. */
export const RESUME_VALEUR: Record<Valeur, string> = {
  enonciation: 'moment de parole',
  verite: 'vérité générale',
  narration: 'récit vivant',
  proche: 'futur proche',
  description: 'description',
  habitude: 'habitude',
  evenement: 'évènement',
  lien: 'lien au présent',
  anterieurPasse: 'avant, au passé',
  anterieurFutur: 'avant, au futur',
};

export const REPERE_VALEUR: Record<Valeur, string> = {
  enonciation: 'Ici, l’action a lieu au moment même où l’on parle.',
  verite: 'Ici, l’idée reste vraie à toute époque.',
  narration: 'Ici, le présent raconte une histoire passée.',
  proche: 'Ici, l’action va se produire bientôt.',
  description: 'Ici, l’imparfait peint un décor ou un état.',
  habitude: 'Ici, l’imparfait montre une action qui revient souvent.',
  evenement: 'Ici, le passé simple fait avancer le récit.',
  lien: 'Ici, l’action passée a un effet maintenant.',
  anterieurPasse: 'Ici, une action est finie avant une autre action passée.',
  anterieurFutur: 'Ici, une action sera finie avant une autre action à venir.',
};

export interface Emploi {
  readonly phrase: string;
  /** Verbe étudié, écrit tel quel dans la phrase. */
  readonly verbe: string;
  readonly valeur: Valeur;
}

const em = (valeur: Valeur, ...paires: readonly (readonly [string, string])[]): Emploi[] =>
  paires.map(([phrase, verbe]) => ({ phrase, verbe, valeur }));

export const EMPLOIS: readonly Emploi[] = [
  ...em(
    'enonciation',
    ['Chut ! En ce moment, le bébé dort.', 'dort'],
    ['Regarde : le chat grimpe sur le toit !', 'grimpe'],
    ['Écoute, quelqu’un frappe à la porte.', 'frappe'],
    ['Je t’écris en ce moment depuis ma chambre.', 'écris'],
    ['Attention, le téléphone sonne !', 'sonne'],
    ['Maintenant, nous rangeons la salle.', 'rangeons'],
    ['Regarde, la neige tombe devant la fenêtre.', 'tombe'],
    ['Je vous remercie pour votre aide.', 'remercie'],
  ),
  ...em(
    'verite',
    ['L’angle droit mesure 90 degrés.', 'mesure'],
    ['Deux et deux font quatre.', 'font'],
    ['Le soleil se lève à l’est.', 'se lève'],
    ['Pierre qui roule n’amasse pas mousse.', 'amasse'],
    ['La fortune sourit aux audacieux.', 'sourit'],
    ['Un triangle possède trois côtés.', 'possède'],
    ['Qui dort dîne, dit le proverbe.', 'dîne'],
    ['L’union fait la force.', 'fait'],
  ),
  ...em(
    'narration',
    ['Le navire avançait. Soudain, la vigie crie.', 'crie'],
    ['Il marchait sans bruit. Tout à coup, un loup lui barre la route.', 'barre'],
    ['Ce soir-là, tout dormait. Soudain, une ombre traverse la cour.', 'traverse'],
    ['La foule attendait depuis midi. Alors le roi paraît au balcon.', 'paraît'],
    ['Hier, je rentrais tranquillement. Soudain, un chien se jette devant moi.', 'se jette'],
    ['Le héros hésitait encore. Brusquement, il saute dans la rivière.', 'saute'],
    ['La tempête grondait. Au matin, le capitaine aperçoit enfin la côte.', 'aperçoit'],
    ['Les voleurs comptaient leur butin. Soudain, la porte claque.', 'claque'],
  ),
  ...em(
    'proche',
    ['Ne pars pas, j’arrive dans un instant.', 'arrive'],
    ['Nous partons demain matin.', 'partons'],
    ['Patiente, le train entre en gare dans une minute.', 'entre'],
    ['Je reviens tout de suite.', 'reviens'],
    ['Ce soir, nous dînons chez nos voisins.', 'dînons'],
    ['Dépêche-toi, le film commence dans cinq minutes.', 'commence'],
    ['Samedi prochain, mon équipe joue à domicile.', 'joue'],
    ['Dans un moment, je descends vous aider.', 'descends'],
  ),
  ...em(
    'description',
    ['La vieille maison avait des volets bleus.', 'avait'],
    ['Ce matin-là, le ciel était gris.', 'était'],
    ['Le voyageur portait un long manteau noir.', 'portait'],
    ['Un parfum de pain chaud flottait dans la rue.', 'flottait'],
    ['Au fond de la salle brillait un grand feu.', 'brillait'],
    ['La forêt s’étendait jusqu’à la mer.', 's’étendait'],
    ['Le vieil homme avait les cheveux blancs.', 'avait'],
    ['Une épaisse brume couvrait la vallée.', 'couvrait'],
  ),
  ...em(
    'habitude',
    ['Chaque matin, le facteur sifflait sous nos fenêtres.', 'sifflait'],
    ['Tous les étés, nous campions près du lac.', 'campions'],
    ['Le dimanche, mon grand-père préparait des crêpes.', 'préparait'],
    ['Chaque soir, la fermière fermait la grange.', 'fermait'],
    ['D’habitude, les élèves attendaient sous le préau.', 'attendaient'],
    ['Autrefois, elle prenait le train tous les lundis.', 'prenait'],
    ['Tous les mercredis, je nageais à la piscine.', 'nageais'],
    ['À chaque fête, le village dansait sur la place.', 'dansait'],
  ),
  ...em(
    'evenement',
    ['Soudain, la porte s’ouvrit.', 's’ouvrit'],
    ['À minuit, la cloche sonna.', 'sonna'],
    ['Tout à coup, un éclair déchira le ciel.', 'déchira'],
    ['Le chevalier leva son bouclier.', 'leva'],
    ['Alors, la reine prit la parole.', 'prit'],
    ['Le bateau heurta un rocher.', 'heurta'],
    ['D’un bond, le renard sauta par-dessus la haie.', 'sauta'],
    ['La messagère arriva à l’aube.', 'arriva'],
  ),
  ...em(
    'lien',
    ['J’ai perdu mes clés : je ne peux pas rentrer.', 'ai perdu'],
    ['Elle a fini son travail, elle est libre maintenant.', 'a fini'],
    ['Nous avons mangé : nous n’avons plus faim.', 'avons mangé'],
    ['Il a plu cette nuit : la route brille encore.', 'a plu'],
    ['Tu as bien dormi, tu parais en forme aujourd’hui.', 'as bien dormi'],
    ['Quelqu’un a ouvert la fenêtre : j’ai froid.', 'a ouvert'],
    ['La neige a fondu, on voit de nouveau l’herbe.', 'a fondu'],
    ['J’ai appris ma poésie : je peux te la réciter.', 'ai appris'],
  ),
  ...em(
    'anterieurPasse',
    ['Quand je suis arrivé, le train était parti.', 'était parti'],
    ['Mon frère avait fini ses devoirs quand le film commença.', 'avait fini'],
    ['Elle relisait un message qu’un ami avait envoyé la veille.', 'avait envoyé'],
    ['Nous avons compris que nous avions oublié la carte.', 'avions oublié'],
    ['Le chien dormait parce qu’il avait couru toute la journée.', 'avait couru'],
    ['Les invités étaient partis lorsque l’orage éclata.', 'étaient partis'],
    ['Le sol brillait car il avait plu pendant la nuit.', 'avait plu'],
    ['Je reconnus le village que j’avais visité enfant.', 'avais visité'],
  ),
  ...em(
    'anterieurFutur',
    ['Nous partirons quand tu auras rangé ta chambre.', 'auras rangé'],
    ['Quand vous arriverez, je serai parti.', 'serai parti'],
    ['Dès qu’il aura fini son repas, il sortira.', 'aura fini'],
    ['Tu liras ce livre lorsque je l’aurai terminé.', 'aurai terminé'],
    ['Quand les ouvriers auront réparé le pont, nous passerons.', 'auront réparé'],
    ['Nous jouerons dès que la pluie aura cessé.', 'aura cessé'],
    ['Elle t’appellera quand elle sera rentrée.', 'sera rentrée'],
    ['Lorsque nous aurons mangé, nous irons au parc.', 'aurons mangé'],
  ),
];

/** Textes du niveau 5 : trois verbes à qualifier (A, B, C) et un verbe qui exprime une action antérieure. */
export interface TexteValeurs {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly cibles: readonly [readonly [string, Valeur], readonly [string, Valeur], readonly [string, Valeur]];
  readonly anterieur: string;
}

const tv = (
  titre: string,
  lignes: readonly string[],
  cibles: TexteValeurs['cibles'],
  anterieur: string,
): TexteValeurs => ({ titre, lignes, cibles, anterieur });

export const TEXTES_VALEURS: readonly TexteValeurs[] = [
  tv(
    'La grange',
    [
      'La grange sentait (A) bon le foin.',
      'Chaque soir, le fermier comptait (B) ses moutons.',
      'Le vent avait ouvert une porte.',
      'Un jour, le fermier découvrit (C) ce passage.',
    ],
    [
      ['sentait', 'description'],
      ['comptait', 'habitude'],
      ['découvrit', 'evenement'],
    ],
    'avait ouvert',
  ),
  tv(
    'Le départ',
    [
      'Tu vois, la voiture démarre (A) en ce moment.',
      'Nous arrivons (B) dans quelques minutes.',
      'Je suis calme, car j’ai vérifié (C) la route.',
      'Quand tu auras bouclé ta ceinture, je roulerai.',
    ],
    [
      ['démarre', 'enonciation'],
      ['arrivons', 'proche'],
      ['ai vérifié', 'lien'],
    ],
    'auras bouclé',
  ),
  tv(
    'Le phare',
    [
      'Le gardien avait allumé la lampe avant la nuit.',
      'La mer grondait (A) sous les rochers.',
      'Soudain, une barque apparut (B) au loin.',
      'D’habitude, aucun marin ne passait (C) par là.',
    ],
    [
      ['grondait', 'description'],
      ['apparut', 'evenement'],
      ['passait', 'habitude'],
    ],
    'avait allumé',
  ),
  tv(
    'La leçon',
    [
      'La professeure explique : « L’eau gèle (A) à zéro degré. »',
      'Nous écoutons (B) en ce moment avec attention.',
      'Quand elle aura terminé, nous noterons la règle.',
      'La cloche sonne (C) dans une minute.',
    ],
    [
      ['gèle', 'verite'],
      ['écoutons', 'enonciation'],
      ['sonne', 'proche'],
    ],
    'aura terminé',
  ),
  tv(
    'La poursuite',
    [
      'La rue était (A) vide et sombre.',
      'Le voleur avait caché le sac sous un banc.',
      'Soudain, un chien aboie (B) et réveille le quartier.',
      'Alors, la gardienne sortit (C) avec une lampe.',
    ],
    [
      ['était', 'description'],
      ['aboie', 'narration'],
      ['sortit', 'evenement'],
    ],
    'avait caché',
  ),
  tv(
    'Le marché',
    [
      'Tous les samedis, ma tante vendait (A) des fraises.',
      'Elle les avait cueillies à l’aube.',
      'Son étal était (B) couvert de paniers.',
      'Un matin, un client acheta (C) toute la récolte.',
    ],
    [
      ['vendait', 'habitude'],
      ['était', 'description'],
      ['acheta', 'evenement'],
    ],
    'avait cueillies',
  ),
  tv(
    'La récompense',
    [
      'J’ai réussi (A) l’examen : je souris encore.',
      'Mes parents le savent : l’effort paie (B) toujours.',
      'Ce soir, nous fêtons (C) la nouvelle.',
      'Quand tu auras lu mon message, appelle-moi.',
    ],
    [
      ['ai réussi', 'lien'],
      ['paie', 'verite'],
      ['fêtons', 'proche'],
    ],
    'auras lu',
  ),
];

// ───────────────────────── 2. Premier plan et arrière-plan ─────────────────────────

export interface Scene {
  /** Arrière-plan, à l'imparfait. */
  readonly fond: string;
  readonly verbeFond: string;
  /** Écritures du verbe de l'arrière-plan (avec ou sans pronom réfléchi). */
  readonly formesFond: readonly string[];
  /** Premier plan, au passé simple. */
  readonly action: string;
  readonly verbeAction: string;
  readonly formesAction: readonly string[];
}

/** Un verbe pronominal peut être écrit avec ou sans son pronom. */
export const formesVerbe = (v: string): string[] => (/^(?:se |s’)/u.test(v) ? [v, v.replace(/^(?:se |s’)/u, '')] : [v]);

const sc = (
  fond: string,
  verbeFond: string,
  action: string,
  verbeAction: string,
  autres: readonly string[] = [],
): Scene => ({
  fond,
  verbeFond,
  formesFond: [...formesVerbe(verbeFond), ...autres],
  action,
  verbeAction,
  // Le verbe écrit avec le pronom sujet qui le précède reste juste.
  formesAction: [...formesVerbe(verbeAction), ...(action.includes(`il ${verbeAction}`) ? [`il ${verbeAction}`] : [])],
});

export const SCENES: readonly Scene[] = [
  sc('La pluie tombait sur le toit', 'tombait', 'soudain, la porte s’ouvrit', 's’ouvrit'),
  sc('Les élèves attendaient devant la grille', 'attendaient', 'tout à coup, une alarme sonna', 'sonna'),
  sc('Le village dormait sous la lune', 'dormait', 'brusquement, un cri retentit', 'retentit'),
  sc('Le vieux pêcheur réparait son filet', 'réparait', 'soudain, une vague renversa sa barque', 'renversa'),
  sc('La salle était plongée dans le noir', 'était', 'tout à coup, une lumière jaillit', 'jaillit', ['était plongée']),
  sc('Nous marchions le long de la rivière', 'marchions', 'soudain, un héron s’envola', 's’envola', ['nous marchions']),
  sc('Le feu crépitait dans la cheminée', 'crépitait', 'à minuit, quelqu’un frappa trois coups', 'frappa'),
  sc('Les voyageurs somnolaient dans le train', 'somnolaient', 'soudain, le convoi s’arrêta', 's’arrêta'),
  sc('Un brouillard épais couvrait la lande', 'couvrait', 'tout à coup, un cavalier surgit', 'surgit'),
  sc('La bibliothécaire rangeait les livres', 'rangeait', 'soudain, une étagère s’effondra', 's’effondra'),
  sc('Le soleil brillait sur la place', 'brillait', 'tout à coup, le vent emporta les chapeaux', 'emporta'),
  sc('Mon chat observait les oiseaux', 'observait', 'd’un seul bond, il traversa la pièce', 'traversa'),
];

export interface Passage {
  readonly titre: string;
  readonly lignes: readonly string[];
  /** Verbes de l'arrière-plan (imparfait), dans l'ordre du texte. */
  readonly fond: readonly [string, string, string];
  /** Verbes du premier plan (passé simple), dans l'ordre du texte. */
  readonly premier: readonly [string, string];
}

const pg = (titre: string, lignes: readonly string[], fond: Passage['fond'], premier: Passage['premier']): Passage => ({
  titre,
  lignes,
  fond,
  premier,
});

export const PASSAGES: readonly Passage[] = [
  pg(
    'La clairière',
    [
      'La clairière brillait sous la lune.',
      'Les arbres formaient un cercle sombre.',
      'Soudain, un cerf bondit hors des fougères.',
      'Une chouette hululait au loin.',
      'La bête disparut dans la nuit.',
    ],
    ['brillait', 'formaient', 'hululait'],
    ['bondit', 'disparut'],
  ),
  pg(
    'Le port',
    [
      'Le port semblait désert ce matin-là.',
      'Des filets séchaient sur le quai.',
      'Tout à coup, une sirène retentit.',
      'Les mouettes tournaient au-dessus des mâts.',
      'Un marin courut vers la jetée.',
    ],
    ['semblait', 'séchaient', 'tournaient'],
    ['retentit', 'courut'],
  ),
  pg(
    'La tour',
    [
      'La tour dominait toute la plaine.',
      'Un escalier étroit montait jusqu’au sommet.',
      'La gardienne poussa la lourde porte.',
      'Une odeur de poussière flottait dans l’air.',
      'Elle découvrit alors un coffre ancien.',
    ],
    ['dominait', 'montait', 'flottait'],
    ['poussa', 'découvrit'],
  ),
  pg(
    'La fête',
    [
      'Des lampions décoraient la grande place.',
      'Les musiciens accordaient leurs instruments.',
      'Soudain, le tonnerre gronda.',
      'La foule se pressait sous les arcades.',
      'Le maire annula le bal.',
    ],
    ['décoraient', 'accordaient', 'se pressait'],
    ['gronda', 'annula'],
  ),
  pg(
    'Le col',
    [
      'La neige couvrait le sentier.',
      'Les randonneurs avançaient lentement.',
      'Tout à coup, la guide s’arrêta.',
      'Un vent glacé soufflait sur la crête.',
      'Elle montra des traces de loup.',
    ],
    ['couvrait', 'avançaient', 'soufflait'],
    ['s’arrêta', 'montra'],
  ),
  pg(
    'La gare',
    [
      'La gare résonnait de mille bruits.',
      'Les porteurs poussaient des chariots.',
      'Un enfant lâcha soudain son ballon.',
      'L’horloge indiquait presque midi.',
      'Un contrôleur le rattrapa au vol.',
    ],
    ['résonnait', 'poussaient', 'indiquait'],
    ['lâcha', 'rattrapa'],
  ),
];

/** Phrases où le repère impose le temps : `[avant, imparfait, passé simple, juste, après]`. */
export interface Choix {
  readonly avant: string;
  readonly imp: string;
  readonly ps: string;
  readonly juste: 'imp' | 'ps';
  readonly apres: string;
}

const ch = (avant: string, imp: string, ps: string, juste: Choix['juste'], apres: string): Choix => ({
  avant,
  imp,
  ps,
  juste,
  apres,
});

export const CHOIX_FOND: readonly Choix[] = [
  ch('Depuis des heures, la pluie', 'tombait', 'tomba', 'imp', 'sans arrêt.'),
  ch('D’habitude, le gardien', 'fermait', 'ferma', 'imp', 'la grille à midi.'),
  ch('Comme chaque soir, les enfants', 'jouaient', 'jouèrent', 'imp', 'près du puits.'),
  ch('En ce temps-là, la ville', 'comptait', 'compta', 'imp', 'peu d’habitants.'),
  ch('Depuis le matin, le vent', 'soufflait', 'souffla', 'imp', 'sur la côte.'),
  ch('Chaque hiver, le lac', 'gelait', 'gela', 'imp', 'entièrement.'),
];

export const CHOIX_ACTION: readonly Choix[] = [
  ch('Soudain, un inconnu', 'poussait', 'poussa', 'ps', 'la porte.'),
  ch('Tout à coup, la lampe', 's’éteignait', 's’éteignit', 'ps', 'd’un seul coup.'),
  ch('À cet instant précis, le chien', 'aboyait', 'aboya', 'ps', 'une seule fois.'),
  ch('Brusquement, la branche', 'cassait', 'cassa', 'ps', 'net.'),
  ch('Soudain, la cavalière', 'tirait', 'tira', 'ps', 'sur les rênes.'),
  ch('Tout à coup, une pierre', 'roulait', 'roula', 'ps', 'à nos pieds.'),
];

// ───────────────────────── 3. Indicatif ou impératif ─────────────────────────

export interface Ordre {
  /** Impératif. */
  readonly imp: string;
  readonly verbeImp: string;
  /** Même action à l'indicatif présent. */
  readonly ind: string;
  readonly verbeInd: string;
  readonly futur: string;
  readonly question: string;
  /** Erreur typique à la saisie : la forme avec un « s » en trop, ou une autre forme. */
  readonly faute: string;
}

const or = (
  [imp, verbeImp]: readonly [string, string],
  [ind, verbeInd]: readonly [string, string],
  futur: string,
  question: string,
  faute: string,
): Ordre => ({ imp, verbeImp, ind, verbeInd, futur, question, faute });

export const ORDRES: readonly Ordre[] = [
  or(
    ['Ferme la fenêtre.', 'Ferme'],
    ['Tu fermes la fenêtre.', 'fermes'],
    'Tu fermeras la fenêtre.',
    'Fermes-tu la fenêtre ?',
    'fermes',
  ),
  or(
    ['Range ta chambre.', 'Range'],
    ['Tu ranges ta chambre.', 'ranges'],
    'Tu rangeras ta chambre.',
    'Ranges-tu ta chambre ?',
    'ranges',
  ),
  or(
    ['Rangez vos cahiers.', 'Rangez'],
    ['Vous rangez vos cahiers.', 'rangez'],
    'Vous rangerez vos cahiers.',
    'Rangez-vous vos cahiers ?',
    'rangerez',
  ),
  or(
    ['Partons avant la nuit.', 'Partons'],
    ['Nous partons avant la nuit.', 'partons'],
    'Nous partirons avant la nuit.',
    'Partons-nous avant la nuit ?',
    'partirons',
  ),
  or(
    ['Écoute ce bruit.', 'Écoute'],
    ['Tu écoutes ce bruit.', 'écoutes'],
    'Tu écouteras ce bruit.',
    'Écoutes-tu ce bruit ?',
    'écoutes',
  ),
  or(
    ['Prenez vos manteaux.', 'Prenez'],
    ['Vous prenez vos manteaux.', 'prenez'],
    'Vous prendrez vos manteaux.',
    'Prenez-vous vos manteaux ?',
    'prendrez',
  ),
  or(
    ['Finis ton dessin.', 'Finis'],
    ['Tu finis ton dessin.', 'finis'],
    'Tu finiras ton dessin.',
    'Finis-tu ton dessin ?',
    'finiras',
  ),
  or(
    ['Chantons tous ensemble.', 'Chantons'],
    ['Nous chantons tous ensemble.', 'chantons'],
    'Nous chanterons tous ensemble.',
    'Chantons-nous tous ensemble ?',
    'chanterons',
  ),
  or(
    ['Regarde le tableau.', 'Regarde'],
    ['Tu regardes le tableau.', 'regardes'],
    'Tu regarderas le tableau.',
    'Regardes-tu le tableau ?',
    'regardes',
  ),
  or(
    ['Apportez la carte.', 'Apportez'],
    ['Vous apportez la carte.', 'apportez'],
    'Vous apporterez la carte.',
    'Apportez-vous la carte ?',
    'apporterez',
  ),
  or(
    ['Descends l’escalier.', 'Descends'],
    ['Tu descends l’escalier.', 'descends'],
    'Tu descendras l’escalier.',
    'Descends-tu l’escalier ?',
    'descendras',
  ),
  or(
    ['Appelle ton frère.', 'Appelle'],
    ['Tu appelles ton frère.', 'appelles'],
    'Tu appelleras ton frère.',
    'Appelles-tu ton frère ?',
    'appelles',
  ),
];

export type Emploi5 = 'ordre' | 'defense' | 'futur' | 'presentOrdre' | 'verite' | 'question';

export const NOM_EMPLOI: Record<Emploi5, string> = {
  ordre: 'Impératif : un ordre',
  defense: 'Impératif : une défense',
  futur: 'Indicatif : un ordre au futur',
  presentOrdre: 'Indicatif : un ordre au présent',
  verite: 'Indicatif : une vérité générale',
  question: 'Indicatif : une question',
};

export const PHRASES_MODES: Record<Emploi5, readonly string[]> = {
  ordre: [
    'Sortez vos cahiers.',
    'Viens ici tout de suite.',
    'Attendez-moi devant la porte.',
    'Prends ce panier.',
    'Écoutons la suite.',
    'Éteins la lampe.',
  ],
  defense: [
    'Ne touche pas à ce vase.',
    'Ne courez pas dans le couloir.',
    'Ne dis rien.',
    'Ne reviens pas trop tard.',
    'N’oublions pas la carte.',
    'Ne traversez pas ici.',
  ],
  futur: [
    'Vous fermerez la porte, c’est un ordre !',
    'Tu me rendras ce livre ce soir, je l’exige !',
    'Vous viendrez à huit heures précises : c’est obligatoire.',
    'Tu rangeras tes affaires immédiatement, je te l’ordonne.',
    'Vous attendrez ici sans bouger, c’est compris !',
    'Tu iras te coucher, et plus vite que ça !',
  ],
  presentOrdre: [
    'Tu sors d’ici immédiatement !',
    'Tu te tais maintenant !',
    'Tu poses ça tout de suite !',
    'Vous vous asseyez, et sans discuter !',
    'Tu recules, allez !',
    'Vous me suivez sans un mot !',
  ],
  verite: [
    'Deux et deux font quatre.',
    'Le soleil se lève à l’est.',
    'L’angle droit mesure 90 degrés.',
    'Un triangle possède trois côtés.',
    'La fortune sourit aux audacieux.',
    'L’union fait la force.',
  ],
  question: [
    'Fermez-vous la porte à clé ?',
    'Viens-tu avec nous ?',
    'Attendez-vous le bus ?',
    'Prenons-nous le train ?',
    'Entends-tu ce bruit ?',
    'Sortez-vous ce soir ?',
  ],
};

/** Lignes du règlement (niveau 5) : aucune n’emploie le verbe d’une consigne à réécrire. */
export const LIGNES_REGLEMENT: Record<Exclude<Emploi5, 'verite'>, readonly string[]> = {
  ordre: ['Entrez en silence.', 'Déposez vos sacs près du mur.', 'Respectez les livres.', 'Parlez à voix basse.'],
  defense: ['Ne courez pas dans l’escalier.', 'Ne criez pas dans la salle.', 'Ne déplacez pas les tables.'],
  futur: [
    'Vous signerez le registre, c’est obligatoire.',
    'Vous laisserez la salle propre, sans exception.',
    'Vous arriverez à huit heures, c’est un ordre.',
  ],
  presentOrdre: [
    'Vous sortez en silence, et sans discuter.',
    'Vous restez assis, c’est un ordre.',
    'Vous montrez votre carte, sans exception.',
  ],
  question: ['Avez-vous votre carte ?', 'Connaissez-vous la sortie ?', 'Restez-vous à midi ?'],
};

export interface Consigne {
  /** Ordre donné avec l'indicatif futur. */
  readonly indicatif: string;
  readonly debut: string;
  readonly suite: string;
  readonly verbe: string;
}

const cs = (indicatif: string, debut: string, verbe: string, suite: string): Consigne => ({
  indicatif,
  debut,
  verbe,
  suite,
});

export const CONSIGNES: readonly Consigne[] = [
  cs('Vous éteindrez les lumières.', '', 'Éteignez', ' les lumières.'),
  cs('Vous rendrez les clés.', '', 'Rendez', ' les clés.'),
  cs('Vous fermerez les volets.', '', 'Fermez', ' les volets.'),
  cs('Vous rangerez les chaises.', '', 'Rangez', ' les chaises.'),
  cs('Vous prendrez vos affaires.', '', 'Prenez', ' vos affaires.'),
  cs('Vous attendrez le signal.', '', 'Attendez', ' le signal.'),
];
