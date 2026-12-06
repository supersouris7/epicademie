import type {
  CampusDecorId,
  CampusEquipmentId,
  CampusEventId,
  CampusMonumentId,
  CampusProjectId,
  CampusQuarterId,
} from '@epicademie/shared';

/**
 * Catalogue du Campus (docs/adr/0064) : quartiers, équipements, monuments, projets, événements, décors. Une nouvelle entrée
 * est une donnée (et son générateur de cartes), jamais une nouvelle route ni une nouvelle table.
 */

export interface QuarterDef {
  readonly id: CampusQuarterId;
  readonly name: string;
  readonly color: 'green' | 'orange' | 'cyan' | 'violet' | 'pink';
  readonly referent: { readonly name: string; readonly line: string };
  readonly problem: string;
  readonly equipment: readonly CampusEquipmentId[];
  readonly monument: CampusMonumentId | null;
  /** Condition écrite d'un quartier encore bâché. */
  readonly soon: string | null;
}

export const QUARTERS: readonly QuarterDef[] = [
  {
    id: 'eco',
    name: 'Écologie',
    color: 'green',
    referent: { name: 'Inès', line: 'Les visiteurs ne voient presque plus d’animaux ni de fleurs.' },
    problem: 'Les visiteurs ne voient presque plus d’animaux ni de fleurs.',
    equipment: ['eco-jardin', 'eco-mare', 'eco-serre'],
    monument: 'eco-biodome',
    soon: null,
  },
  {
    id: 'tech',
    name: 'Technologie',
    color: 'orange',
    referent: { name: 'Théo', line: 'Le soir, le campus est dans le noir : il faut produire de l’électricité.' },
    problem: 'Le soir, le campus est dans le noir : il faut produire et garder l’électricité.',
    equipment: ['tech-atelier', 'tech-eolienne', 'tech-solaire'],
    monument: 'tech-phare',
    soon: null,
  },
  {
    id: 'info',
    name: 'Informatique',
    color: 'cyan',
    referent: { name: 'Nour', line: 'Arroser, livrer, transporter : on n’y arrive plus à la main !' },
    problem: 'Arroser, livrer le courrier, transporter : les étudiants n’y arrivent plus à la main.',
    equipment: ['info-robots', 'info-arrosage', 'info-navette'],
    monument: 'info-serveurs',
    soon: null,
  },
  {
    id: 'maths',
    name: 'Maths appliquées',
    color: 'violet',
    referent: { name: 'Malik', line: 'Le campus s’agrandit : terrain, budget, repas, sans gaspiller.' },
    problem: 'Le campus s’agrandit sans gaspiller : terrain, budget, repas.',
    equipment: ['maths-plans', 'maths-cantine', 'maths-stade'],
    monument: 'maths-planetarium',
    soon: null,
  },
  {
    id: 'langues',
    name: 'Langues',
    color: 'pink',
    referent: { name: 'Sofía et Jack', line: 'Des étudiants d’échange arrivent : il faut les accueillir.' },
    problem: 'Des étudiants d’échange arrivent : il faut les accueillir.',
    equipment: [],
    monument: null,
    soon: 'Bientôt : le quartier des Langues ouvrira dans une prochaine mise à jour.',
  },
];

export interface EquipmentDef {
  readonly id: CampusEquipmentId;
  readonly quarter: CampusQuarterId;
  readonly name: string;
  /** Identifiant d'une icône du catalogue d'images (enseigne du bâtiment). */
  readonly icon: string;
  /** Rang dans le quartier (1 : ouvert d'emblée). */
  readonly order: 1 | 2 | 3;
  /** Ce que permet chaque niveau. */
  readonly levels: readonly [string, string, string];
  /** Notions travaillées (« cycle 4 » tant que les sources ne sont pas vérifiées). */
  readonly notions: string;
}

export const EQUIPMENT: readonly EquipmentDef[] = [
  {
    id: 'eco-jardin',
    quarter: 'eco',
    name: 'Jardin expérimental',
    icon: 'icons-subjects-geographie',
    order: 1,
    levels: [
      'Trier ce qu’on observe de ce qu’on suppose.',
      'Comparer deux parcelles par m².',
      'Lire un graphique de floraison.',
    ],
    notions: 'démarche scientifique, proportionnalité, lecture de graphique',
  },
  {
    id: 'eco-mare',
    quarter: 'eco',
    name: 'Station de la mare',
    icon: 'icons-subjects-physique',
    order: 2,
    levels: [
      'Observer : distinguer ce qu’on a vu de ce qu’on suppose.',
      'Comparer la mare et le ruisseau à durée égale.',
      'Vérifier : suivre les relevés sur plusieurs jours.',
    ],
    notions: 'démarche scientifique, comparaison à durée égale',
  },
  {
    id: 'eco-serre',
    quarter: 'eco',
    name: 'Serre',
    icon: 'icons-items-soin',
    order: 3,
    levels: [
      'Trier hypothèse et observation.',
      'Concevoir l’expérience : un seul facteur change.',
      'Lire une courbe de croissance et conclure.',
    ],
    notions: 'démarche scientifique, besoins des végétaux, lecture de courbe',
  },
  {
    id: 'tech-atelier',
    quarter: 'tech',
    name: 'Atelier de fabrication',
    icon: 'icons-tools-pencil',
    order: 1,
    levels: [
      'Écrire le cahier des charges de la passerelle.',
      'Choisir un matériau dans un tableau.',
      'Tester un prototype et le renforcer.',
    ],
    notions: 'technologie : besoin, cahier des charges, matériaux',
  },
  {
    id: 'tech-eolienne',
    quarter: 'tech',
    name: 'Éolienne',
    icon: 'icons-items-vitesse',
    order: 2,
    levels: [
      'Ordonner la chaîne d’énergie.',
      'Choisir l’emplacement grâce à la moyenne du vent.',
      'Énergie = puissance × durée.',
    ],
    notions: 'technologie et physique-chimie : chaîne d’énergie, énergie, puissance, moyenne',
  },
  {
    id: 'tech-solaire',
    quarter: 'tech',
    name: 'Toit solaire et batterie',
    icon: 'icons-items-batterie',
    order: 3,
    levels: [
      'Lire la courbe d’ensoleillement.',
      'Calculer l’autonomie d’une batterie.',
      'Faire le bilan production et consommation.',
    ],
    notions: 'physique-chimie : énergie et conversions ; lecture de courbe',
  },
  {
    id: 'info-robots',
    quarter: 'info',
    name: 'Salle des robots',
    icon: 'icons-tools-phone',
    order: 1,
    levels: ['Écrire une séquence de blocs.', 'Raccourcir avec une boucle.', 'Déboguer un programme.'],
    notions: 'algorithmique et programmation : séquences, boucles, bug',
  },
  {
    id: 'info-arrosage',
    quarter: 'info',
    name: 'Arrosage automatique',
    icon: 'icons-tools-conversion',
    order: 2,
    levels: ['Trier capteur, traitement et actionneur.', 'Écrire une condition « si… alors ».', 'Régler le seuil.'],
    notions: 'technologie : capteurs et actionneurs ; algorithmique : tests et variables',
  },
  {
    id: 'info-navette',
    quarter: 'info',
    name: 'Navette autonome',
    icon: 'icons-navigation-play',
    order: 3,
    levels: ['Réagir à un événement.', 'Décider avec « si… sinon ».', 'Trouver le trajet le plus court.'],
    notions: 'algorithmique et programmation : événements, tests ; grandeurs : somme de distances',
  },
  {
    id: 'maths-plans',
    quarter: 'maths',
    name: 'Bureau des plans',
    icon: 'icons-subjects-maths',
    order: 1,
    levels: ['Lire une échelle.', 'Aire et périmètre d’un enclos.', 'Agrandir une figure.'],
    notions: 'grandeurs et mesures, espace et géométrie (agrandissement : niveau à confirmer)',
  },
  {
    id: 'maths-cantine',
    quarter: 'maths',
    name: 'Cantine',
    icon: 'icons-tools-calculator',
    order: 2,
    levels: ['Proportionnalité d’une recette.', 'Pourcentages et comparaison de menus.', 'Moyenne ou médiane.'],
    notions: 'nombres et calculs, proportionnalité, pourcentages, statistiques',
  },
  {
    id: 'maths-stade',
    quarter: 'maths',
    name: 'Stade',
    icon: 'icons-items-precision',
    order: 3,
    levels: ['Vitesse moyenne.', 'Durées en minutes et secondes.', 'Médiane et étendue.'],
    notions: 'grandeurs et mesures, statistiques',
  },
];

export interface MonumentDef {
  readonly id: CampusMonumentId;
  readonly quarter: CampusQuarterId;
  readonly name: string;
}
export const MONUMENTS: readonly MonumentDef[] = [
  { id: 'eco-biodome', quarter: 'eco', name: 'Biodôme' },
  { id: 'tech-phare', quarter: 'tech', name: 'Tour-phare de l’horloge' },
  { id: 'info-serveurs', quarter: 'info', name: 'Dôme des serveurs' },
  { id: 'maths-planetarium', quarter: 'maths', name: 'Planétarium-observatoire' },
];

/** Morceau d'une campagne mixte : `take` cartes tirées du générateur du niveau `level` de l'équipement `id`. */
export interface Part {
  readonly id: CampusEquipmentId;
  readonly level: 1 | 2 | 3;
  readonly take: number;
}

export interface ProjectDef {
  readonly id: CampusProjectId;
  readonly name: string;
  readonly quarters: readonly CampusQuarterId[];
  /** Niveaux requis : équipement → niveau. */
  readonly needs: Readonly<Partial<Record<CampusEquipmentId, number>>>;
  readonly summary: string;
  readonly intro: string;
  readonly parts: readonly Part[];
  readonly reward: CampusDecorId;
}
export const PROJECTS: readonly ProjectDef[] = [
  {
    id: 'serre-intelligente',
    name: 'Serre intelligente',
    quarters: ['eco', 'info'],
    needs: { 'eco-serre': 2, 'info-arrosage': 2 },
    summary: 'La serre s’arrose toute seule grâce au capteur d’humidité.',
    intro: 'Projet commun d’Inès et de Nour : la serre doit arroser les tomates sans que personne n’y pense.',
    parts: [
      { id: 'eco-serre', level: 2, take: 2 },
      { id: 'info-arrosage', level: 2, take: 2 },
    ],
    reward: 'gain-capteur',
  },
  {
    id: 'stade-eclaire',
    name: 'Stade éclairé',
    quarters: ['tech', 'maths'],
    needs: { 'tech-solaire': 3, 'maths-stade': 2 },
    summary: 'Le stade s’illumine le soir avec l’énergie du toit solaire.',
    intro: 'Projet commun de Théo et de Malik : éclairer le stade le soir sans épuiser la batterie.',
    parts: [
      { id: 'tech-solaire', level: 3, take: 2 },
      { id: 'maths-stade', level: 2, take: 2 },
    ],
    reward: 'gain-projecteur',
  },
  {
    id: 'passerelle-ruisseau',
    name: 'Passerelle du ruisseau',
    quarters: ['tech', 'eco'],
    needs: { 'tech-atelier': 3, 'eco-mare': 2 },
    summary: 'Une passerelle traverse le ruisseau sans déranger les animaux.',
    intro: 'Projet commun de Théo et d’Inès : poser la passerelle sans déranger la vie du ruisseau.',
    parts: [
      { id: 'tech-atelier', level: 3, take: 2 },
      { id: 'eco-mare', level: 2, take: 2 },
    ],
    reward: 'gain-pont',
  },
];

export interface EventDef {
  readonly id: CampusEventId;
  readonly name: string;
  readonly intro: string;
  readonly needs: Readonly<Partial<Record<CampusEquipmentId, number>>>;
  readonly parts: readonly Part[];
  readonly reward: CampusDecorId;
}
export const EVENTS: readonly EventDef[] = [
  {
    id: 'panne-courant',
    name: 'Panne de courant',
    intro: 'Plus de lumière sur le campus ! Théo a besoin de toi pour comprendre ce qui s’est passé.',
    needs: { 'tech-solaire': 2, 'tech-eolienne': 1 },
    parts: [
      { id: 'tech-solaire', level: 2, take: 2 },
      { id: 'tech-eolienne', level: 1, take: 1 },
    ],
    reward: 'gain-lanterne',
  },
  {
    id: 'coup-de-vent',
    name: 'Coup de vent',
    intro: 'Le vent se lève : l’éolienne tourne trop vite ! Il faut décider avant qu’elle ne souffre.',
    needs: { 'tech-eolienne': 2 },
    parts: [
      { id: 'tech-eolienne', level: 2, take: 2 },
      { id: 'tech-eolienne', level: 1, take: 1 },
    ],
    reward: 'gain-girouette',
  },
  {
    id: 'bug-cantine',
    name: 'Bug à la cantine',
    intro: 'Le robot de la cantine répète une boucle une fois de trop : 10 assiettes sont servies en trop !',
    needs: { 'info-robots': 2, 'maths-cantine': 1 },
    parts: [
      { id: 'info-robots', level: 2, take: 2 },
      { id: 'maths-cantine', level: 1, take: 2 },
    ],
    reward: 'gain-kiosque',
  },
  {
    id: 'tomates-assoiffees',
    name: 'Les tomates ont soif',
    intro: 'Les tomates de la serre se dessèchent malgré l’arrosage automatique. Inès et Nour enquêtent avec toi.',
    needs: { 'eco-serre': 2, 'info-arrosage': 2 },
    parts: [
      { id: 'eco-serre', level: 2, take: 2 },
      { id: 'info-arrosage', level: 2, take: 2 },
    ],
    reward: 'gain-jardiniere',
  },
];

export interface DecorDef {
  readonly id: CampusDecorId;
  readonly name: string;
  /** Forme dessinée par l'interface. */
  readonly shape: string;
  /** Prix en pièces ; `null` : décor gagné. */
  readonly price: number | null;
  readonly how: string;
}
const gift = (how: string) => ({ price: null, how });
export const DECOR: readonly DecorDef[] = [
  { id: 'eco-buisson', name: 'Buisson fleuri', shape: 'bush', price: 20, how: '20 pièces' },
  { id: 'eco-arbre', name: 'Arbre rond', shape: 'tree', price: 30, how: '30 pièces' },
  { id: 'eco-bacs', name: 'Bac à fleurs', shape: 'planter', price: 25, how: '25 pièces' },
  { id: 'eco-nichoir', name: 'Cabane à oiseaux', shape: 'birdhouse', price: 30, how: '30 pièces' },
  { id: 'tech-lampadaire', name: 'Lampadaire', shape: 'lamp', price: 25, how: '25 pièces' },
  { id: 'tech-guirlandes', name: 'Mât à guirlandes', shape: 'garland', price: 40, how: '40 pièces' },
  { id: 'tech-tri', name: 'Poubelles de tri', shape: 'bins', price: 20, how: '20 pièces' },
  { id: 'tech-drone', name: 'Petit drone', shape: 'drone', price: 60, how: '60 pièces' },
  { id: 'info-feu', name: 'Feu tricolore', shape: 'light', price: 30, how: '30 pièces' },
  { id: 'info-colis', name: 'Pile de colis', shape: 'boxes', price: 20, how: '20 pièces' },
  { id: 'info-borne', name: 'Borne de recharge', shape: 'charger', price: 35, how: '35 pièces' },
  { id: 'info-ecran', name: 'Écran d’accueil', shape: 'screen', price: 45, how: '45 pièces' },
  { id: 'maths-fontaine', name: 'Fontaine ronde', shape: 'fountain', price: 50, how: '50 pièces' },
  { id: 'maths-statue', name: 'Statue de Questy', shape: 'statue', price: 60, how: '60 pièces' },
  { id: 'maths-banc', name: 'Banc', shape: 'bench', price: 20, how: '20 pièces' },
  { id: 'maths-affichage', name: 'Panneau d’affichage', shape: 'board', price: 25, how: '25 pièces' },
  { id: 'maths-velos', name: 'Râtelier à vélos', shape: 'bikes', price: 25, how: '25 pièces' },
  { id: 'gain-pont', name: 'Petit pont', shape: 'bridge', ...gift('Gagné avec le projet Passerelle du ruisseau') },
  { id: 'gain-projecteur', name: 'Projecteur du stade', shape: 'spot', ...gift('Gagné avec le projet Stade éclairé') },
  {
    id: 'gain-capteur',
    name: 'Capteur d’humidité',
    shape: 'sensor',
    ...gift('Gagné avec le projet Serre intelligente'),
  },
  {
    id: 'gain-lanterne',
    name: 'Lanterne de secours',
    shape: 'lantern',
    ...gift('Gagné pendant l’événement Panne de courant'),
  },
  { id: 'gain-girouette', name: 'Girouette', shape: 'vane', ...gift('Gagné pendant l’événement Coup de vent') },
  {
    id: 'gain-kiosque',
    name: 'Kiosque à musique',
    shape: 'kiosk',
    ...gift('Gagné pendant l’événement Bug à la cantine'),
  },
  {
    id: 'gain-jardiniere',
    name: 'Jardinière de tomates',
    shape: 'planter',
    ...gift('Gagné pendant l’événement Les tomates ont soif'),
  },
];

export const equipmentDef = (id: CampusEquipmentId): EquipmentDef => {
  const def = EQUIPMENT.find((e) => e.id === id);
  if (!def) throw new Error(`équipement inconnu : ${id}`);
  return def;
};
export const quarterDef = (id: CampusQuarterId): QuarterDef => {
  const def = QUARTERS.find((q) => q.id === id);
  if (!def) throw new Error(`quartier inconnu : ${id}`);
  return def;
};
