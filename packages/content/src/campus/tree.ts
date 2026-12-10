import type { CampusBuildingId, CampusLaneId, CampusStep } from '@epicademie/shared';

/**
 * Les cinq arbres du Campus v4 (docs/adr/0066, docs/contenus/campus.md) : une étape commune, puis deux voies de deux étapes.
 * Les pictogrammes sont décoratifs (les images du lot Campus les remplaceront). Notions : cycle 4, sources vérifiées
 * le 10/12/2026 sur les programmes en vigueur (voir le rapport de docs/contenus/referentiel).
 */

export interface StepDef {
  /** Identifiant de la banque de questions : `<bâtiment>-racine`, `<bâtiment>-<voie>2`, `<bâtiment>-<voie>3`. */
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
}

export interface LaneDef {
  readonly id: CampusLaneId;
  readonly label: string;
  readonly icon: string;
  readonly color: string;
  readonly roof: 'dome' | 'peak';
  readonly learn: string;
  readonly badge: string;
  readonly steps: readonly [StepDef, StepDef];
}

export interface BuildingDef {
  readonly id: CampusBuildingId;
  readonly theme: string;
  readonly name: string;
  readonly short: string;
  readonly color: string;
  readonly root: StepDef;
  readonly lanes: readonly [LaneDef, LaneDef];
  /** Notions du programme travaillées (niveau affiché « cycle 4 » tant que `checked` est faux). */
  readonly notions: string;
  readonly source: { readonly ref: string; readonly checked: boolean };
}

const s = (id: string, name: string, description: string, icon: string): StepDef => ({ id, name, description, icon });

export const BUILDINGS: readonly BuildingDef[] = [
  {
    id: 'nature',
    theme: 'Écologie',
    name: 'Serre',
    short: 'Nature',
    color: '#3fc944',
    notions:
      'démarche d’investigation (observation, hypothèse, expérience à un seul facteur), classification, pollinisation',
    source: { ref: 'Sciences de la vie et de la Terre, cycle 4 (BOEN n° 31 du 30 juillet 2020)', checked: true },
    root: s('nature-racine', 'Potager', 'Observer ou supposer ?', '🌱'),
    lanes: [
      {
        id: 'a',
        label: 'Plantes',
        icon: '🌿',
        color: '#3fc944',
        roof: 'dome',
        learn: 'faire une expérience juste, lire une courbe de croissance',
        badge: 'Main verte',
        steps: [
          s('nature-a2', 'Serre vitrée', 'Un seul facteur change', '🏡'),
          s('nature-a3', 'Biodôme', 'Lire une courbe, comparer par m²', '🌳'),
        ],
      },
      {
        id: 'b',
        label: 'Animaux',
        icon: '🐝',
        color: '#ffd23f',
        roof: 'peak',
        learn: 'classer les petites bêtes, comprendre la pollinisation',
        badge: 'Ami des abeilles',
        steps: [
          s('nature-b2', 'Hôtel à insectes', 'Classer les petites bêtes', '🐞'),
          s('nature-b3', 'Rucher', 'Pollinisation et chaîne alimentaire', '🐝'),
        ],
      },
    ],
  },
  {
    id: 'energie',
    theme: 'Technologie',
    name: 'Centrale',
    short: 'Énergie',
    color: '#ff8a1f',
    notions: 'chaîne d’énergie, puissance et énergie (E = P × t), stockage, moyenne, comparaison de productions',
    source: { ref: 'Physique-chimie, cycle 4 (BOEN n° 31 du 30 juillet 2020)', checked: true },
    root: s('energie-racine', 'Atelier de l’énergie', 'La chaîne d’énergie', '🔌'),
    lanes: [
      {
        id: 'a',
        label: 'Soleil',
        icon: '☀️',
        color: '#ff8a1f',
        roof: 'dome',
        learn: 'énergie = puissance × durée, batterie et autonomie',
        badge: 'Ingénieur du soleil',
        steps: [
          s('energie-a2', 'Toit solaire', 'Énergie = puissance × durée', '☀️'),
          s('energie-a3', 'Ferme solaire', 'Batterie et autonomie', '🔋'),
        ],
      },
      {
        id: 'b',
        label: 'Vent',
        icon: '💨',
        color: '#8ee9ff',
        roof: 'peak',
        learn: 'choisir avec une moyenne, comparer des productions',
        badge: 'Maître du vent',
        steps: [
          s('energie-b2', 'Éolienne', 'Choisir l’emplacement (moyenne)', '💨'),
          s('energie-b3', 'Parc éolien', 'Comparer des productions', '🌬️'),
        ],
      },
    ],
  },
  {
    id: 'robots',
    theme: 'Informatique',
    name: 'Labo',
    short: 'Robots',
    color: '#1ec8f2',
    notions: 'séquence, boucle, événement, condition (si… alors… sinon), capteur, variable',
    source: {
      ref: 'Technologie, algorithmique et programmation, cycle 4 (BO n° 9 du 29 février 2024)',
      checked: true,
    },
    root: s('robots-racine', 'Garage à robots', 'Une séquence d’instructions', '🤖'),
    lanes: [
      {
        id: 'a',
        label: 'Navette',
        icon: '🚐',
        color: '#1ec8f2',
        roof: 'dome',
        learn: 'les boucles, les événements « quand… »',
        badge: 'Pilote de robots',
        steps: [
          s('robots-a2', 'Labo des boucles', 'Répéter n fois', '🔁'),
          s('robots-a3', 'Navette autonome', 'Événements : « quand… alors… »', '🚐'),
        ],
      },
      {
        id: 'b',
        label: 'Jardin connecté',
        icon: '💧',
        color: '#3fc944',
        roof: 'peak',
        learn: 'capteurs, conditions « si… alors », variables',
        badge: 'Génie du code',
        steps: [
          s('robots-b2', 'Arrosage automatique', 'Capteurs et « si… alors »', '💧'),
          s('robots-b3', 'Dôme des serveurs', 'Les variables', '🖥️'),
        ],
      },
    ],
  },
  {
    id: 'maths',
    theme: 'Maths appliquées',
    name: 'Observatoire',
    short: 'Maths',
    color: '#3d7cf5',
    notions: 'échelle, proportionnalité, pourcentages, vitesse moyenne, moyenne, médiane, étendue',
    source: { ref: 'Mathématiques, cycle 4 (BO n° 10 du 5 mars 2026)', checked: true },
    root: s('maths-racine', 'Bureau des plans', 'Échelle et proportionnalité', '📐'),
    lanes: [
      {
        id: 'a',
        label: 'Cantine',
        icon: '🍽️',
        color: '#3d7cf5',
        roof: 'dome',
        learn: 'proportionnalité, pourcentages',
        badge: 'Chef des calculs',
        steps: [
          s('maths-a2', 'Cantine', 'Proportionnalité', '🍽️'),
          s('maths-a3', 'Restaurant anti-gaspi', 'Les pourcentages', '🥗'),
        ],
      },
      {
        id: 'b',
        label: 'Stade',
        icon: '🏟️',
        color: '#ff4fa0',
        roof: 'peak',
        learn: 'vitesse moyenne, moyenne et médiane',
        badge: 'Champion des mesures',
        steps: [s('maths-b2', 'Piste', 'Vitesse et moyenne', '🏃'), s('maths-b3', 'Stade', 'Médiane et étendue', '🏟️')],
      },
    ],
  },
  {
    id: 'langues',
    theme: 'Langues',
    name: 'Maison du monde',
    short: 'Langues',
    color: '#ff4fa0',
    notions: 'saluer, commander, comprendre un prix, une heure, une annonce et une invitation (anglais et espagnol)',
    source: {
      ref: 'Langues vivantes, cycle 4 (arrêté du 5 mai 2025, BO n° 22 de 2025), niveau A2 du CECRL',
      checked: true,
    },
    root: s('langues-racine', 'Guichet d’accueil', 'Dire bonjour dans deux langues', '👋'),
    lanes: [
      {
        id: 'a',
        label: 'Anglais',
        icon: '🇬🇧',
        color: '#3d7cf5',
        roof: 'dome',
        learn: 'commander au café, comprendre une annonce en anglais',
        badge: 'Ambassadeur de Londres',
        steps: [
          s('langues-a2', 'Café de Londres', 'Commander, comprendre un prix', '☕'),
          s('langues-a3', 'Radio anglaise', 'Comprendre une annonce', '📻'),
        ],
      },
      {
        id: 'b',
        label: 'Espagnol',
        icon: '🇪🇸',
        color: '#f03a4f',
        roof: 'peak',
        learn: 'commander au café, comprendre une fête en espagnol',
        badge: 'Ambassadeur de Madrid',
        steps: [
          s('langues-b2', 'Café de Madrid', 'Commander, comprendre un prix', '🥘'),
          s('langues-b3', 'Fiesta del campus', 'Comprendre une invitation', '🎉'),
        ],
      },
    ],
  },
];

export const building = (id: CampusBuildingId): BuildingDef => {
  const b = BUILDINGS.find((x) => x.id === id);
  if (!b) throw new Error(`bâtiment inconnu : ${id}`);
  return b;
};

export const laneIndex = (lane: CampusLaneId): 0 | 1 => (lane === 'a' ? 0 : 1);

/** Définition d'une étape : 1 = commune, 2 et 3 = étapes de la voie. */
export function stepDef(id: CampusBuildingId, step: CampusStep, lane: CampusLaneId | null): StepDef {
  const b = building(id);
  if (step === 1) return b.root;
  if (!lane) throw new Error('voie requise pour les étapes 2 et 3');
  const found = b.lanes[laneIndex(lane)].steps[step - 2];
  if (!found) throw new Error(`étape inconnue : ${id} ${step}`);
  return found;
}

/** Les 25 étapes (5 communes + 20 de voie), dans l'ordre d'affichage. */
export const ALL_STEPS: readonly StepDef[] = BUILDINGS.flatMap((b) => [b.root, ...b.lanes.flatMap((l) => l.steps)]);
