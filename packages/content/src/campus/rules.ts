import {
  CAMPUS_MAX_LEVEL,
  CAMPUS_PH_DIAMONDS,
  CAMPUS_PRICES,
  CAMPUS_REPLAY_FEE,
  campusUpgradeCost,
  type CampusEquipment,
  type CampusEquipmentId,
  type CampusState,
} from '@epicademie/shared';
import { createRng } from '../rng.ts';
import { stationQuestions, type CampusQ } from './station.ts';

/**
 * Règles et contenus du Campus « Université » (docs/adr/0063, docs/contenus/campus.md) : fonctions pures partagées par le
 * serveur (qui valide et débite) et par les tests de bout en bout (qui simulent le serveur avec les mêmes règles).
 */

export interface EquipmentDef {
  readonly id: CampusEquipmentId;
  readonly name: string;
  readonly icon: string;
  /** Équipement dont une campagne doit être terminée avant d'ouvrir celui-ci. */
  readonly parent: CampusEquipmentId | null;
  /** Ce que permet chaque niveau. */
  readonly levels: readonly [string, string, string];
  /** Thème du carnet. */
  readonly topic: string;
  /** Questions fixes (la Station tire les siennes du parcours « mare »). */
  readonly questions: readonly CampusQ[];
}

const q = (text: string, answer: boolean, explanation: string): CampusQ => ({ text, answer, explanation, table: null });

export const EQUIPMENT: readonly EquipmentDef[] = [
  {
    id: 'jardin',
    name: 'Jardin expérimental',
    icon: '🌱',
    parent: null,
    levels: [
      'Observer les espèces du jardin.',
      'Comparer deux parcelles du jardin.',
      'Suivre les espèces au fil des saisons.',
    ],
    topic: 'Biodiversité',
    questions: [
      q('Les insectes font partie de la biodiversité.', true, 'La biodiversité englobe aussi les insectes.'),
      q(
        'Toutes les plantes du jardin fleurissent à la même saison.',
        false,
        'Les périodes de floraison varient selon les plantes.',
      ),
      q(
        'Des fleurs peuvent fournir du nectar aux pollinisateurs.',
        true,
        'Le nectar nourrit certains insectes pollinisateurs.',
      ),
    ],
  },
  {
    id: 'mare',
    name: 'Station de la mare',
    icon: '💧',
    parent: 'jardin',
    levels: [
      'Observer : distinguer ce qu’on a vu de ce qu’on suppose.',
      'Comparer l’eau de la mare et du ruisseau, à durée égale.',
      'Vérifier : suivre les relevés sur plusieurs jours.',
    ],
    topic: 'Qualité de l’eau',
    questions: [],
  },
  {
    id: 'observatoire',
    name: 'Observatoire',
    icon: '🔭',
    parent: 'jardin',
    levels: [
      'Observer les oiseaux du campus.',
      'Comparer deux zones d’observation.',
      'Suivre les observations sur plusieurs périodes.',
    ],
    topic: 'Faune du campus',
    questions: [
      q(
        'Tous les oiseaux observés sont forcément de la même espèce.',
        false,
        'Un même site peut accueillir plusieurs espèces.',
      ),
      q(
        'Observer aux mêmes horaires facilite la comparaison.',
        true,
        'Des conditions similaires facilitent la comparaison des relevés.',
      ),
      q(
        'Un oiseau absent d’un relevé a forcément disparu du site.',
        false,
        'Il a pu passer inaperçu ou venir à un autre moment.',
      ),
    ],
  },
  {
    id: 'serre',
    name: 'Serre écologique',
    icon: '🌿',
    parent: 'mare',
    levels: [
      'Observer des semis.',
      'Comparer deux conditions de culture.',
      'Suivre la croissance des plantes au fil du temps.',
    ],
    topic: 'Culture des plantes',
    questions: [
      q(
        'La lumière intervient dans la photosynthèse.',
        true,
        'Les plantes utilisent l’énergie lumineuse pour la photosynthèse.',
      ),
      q('Tous les semis ont exactement les mêmes besoins.', false, 'Les besoins diffèrent selon les espèces.'),
      q(
        'Mesurer plusieurs fois aide à suivre la croissance.',
        true,
        'Plusieurs mesures permettent de voir une évolution.',
      ),
    ],
  },
];

/** Question ajoutée aux campagnes de la Station quand le capteur de pH est installé. */
const PH_QUESTION = q(
  'Une eau de pH inférieur à 7 est acide.',
  true,
  'Un pH inférieur à 7 indique une solution acide.',
);

export function equipmentDef(id: CampusEquipmentId): EquipmentDef {
  const def = EQUIPMENT.find((e) => e.id === id);
  if (!def) throw new Error(`équipement inconnu : ${id}`);
  return def;
}

export interface Progress {
  readonly level: number;
  /** Une campagne a été terminée au niveau actuel. */
  readonly tested: boolean;
  /** Capteur de pH (Station). */
  readonly sensor: boolean;
}
export type ProgressMap = Readonly<Record<CampusEquipmentId, Progress>>;

/** Départ d'un profil : le Jardin, gratuit, est déjà là (niveau 1) ; rien d'autre n'est construit. */
export function initialProgress(): ProgressMap {
  const none: Progress = { level: 0, tested: false, sensor: false };
  return { jardin: { ...none, level: 1 }, mare: none, observatoire: none, serre: none };
}

/** Un équipement s'ouvre quand une campagne a été terminée avec son parent (ou que le parent a été amélioré). */
export function isUnlocked(id: CampusEquipmentId, progress: ProgressMap): boolean {
  const { parent } = equipmentDef(id);
  if (parent === null) return true;
  const p = progress[parent];
  return p.tested || p.level > 1;
}

/** Prix du prochain niveau : construction au niveau 0, sinon amélioration ; `null` au niveau maximal. */
export function nextCost(id: CampusEquipmentId, level: number): number | null {
  if (level >= CAMPUS_MAX_LEVEL) return null;
  return level === 0 ? CAMPUS_PRICES[id] : campusUpgradeCost(level);
}

/** Prix de la campagne : gratuite la 1re fois à un niveau, puis le tarif de rejeu. */
export function campaignFee(p: Progress): number {
  return p.level > 0 && p.tested ? CAMPUS_REPLAY_FEE : 0;
}

export interface Wallet {
  readonly coins: number;
  readonly diamonds: number;
}

function requirementOf(id: CampusEquipmentId, progress: ProgressMap): string {
  const p = progress[id];
  const def = equipmentDef(id);
  if (!isUnlocked(id, progress)) return `Termine une campagne avec ${equipmentDef(def.parent ?? 'jardin').name}.`;
  if (p.level === 0) return 'Le financement débloque la première campagne.';
  if (p.level >= CAMPUS_MAX_LEVEL) return 'Niveau maximal. Tu peux continuer les campagnes.';
  if (p.tested) return `Prochain niveau · ${def.levels[p.level] ?? ''}`;
  return 'Termine une campagne au niveau actuel pour débloquer l’amélioration.';
}

/** Vue d'un équipement pour le client : tout est calculé ici, le client n'a aucune règle. */
export function equipmentView(id: CampusEquipmentId, progress: ProgressMap, wallet: Wallet): CampusEquipment {
  const def = equipmentDef(id);
  const p = progress[id];
  const cost = nextCost(id, p.level);
  const unlocked = isUnlocked(id, progress);
  const fee = campaignFee(p);
  return {
    id,
    name: def.name,
    icon: def.icon,
    parent: def.parent,
    level: p.level,
    tested: p.tested,
    unlocked,
    levels: [...def.levels],
    cost,
    action: cost === null ? null : p.level === 0 ? 'fund' : 'improve',
    canAct: cost !== null && unlocked && wallet.coins >= cost && (p.level === 0 || p.tested),
    requirement: requirementOf(id, progress),
    fee,
    canRun: p.level > 0 && wallet.coins >= fee,
    module:
      id === 'mare'
        ? {
            installed: p.sensor,
            canInstall: p.level > 0 && !p.sensor && wallet.diamonds >= CAMPUS_PH_DIAMONDS,
            diamonds: CAMPUS_PH_DIAMONDS,
          }
        : null,
  };
}

export function campusState(progress: ProgressMap, wallet: Wallet, available: boolean): CampusState {
  const equipment = EQUIPMENT.map((e) => equipmentView(e.id, progress, wallet));
  return {
    available,
    ...wallet,
    branch: 'Écologie',
    built: equipment.filter((e) => e.level > 0).length,
    total: equipment.length,
    affordable: equipment.some((e) => e.canAct && (e.cost ?? 0) > 0),
    equipment,
  };
}

/**
 * Questions d'une campagne. `seed` nul : scénario par défaut de la Station ; `offset` fait tourner l'ordre d'une
 * campagne à l'autre (nombre d'entrées du carnet de cet équipement) ; `ph` : le capteur ajoute une question.
 */
export function campusQuestions(
  id: CampusEquipmentId,
  level: number,
  { seed, offset, ph }: { readonly seed: number | null; readonly offset: number; readonly ph: boolean },
): CampusQ[] {
  const lv = Math.min(Math.max(level, 1), CAMPUS_MAX_LEVEL) as 1 | 2 | 3;
  const base =
    id === 'mare' ? stationQuestions(lv, seed === null ? null : createRng(seed)) : [...equipmentDef(id).questions];
  if (id === 'mare' && ph) base.push(PH_QUESTION);
  const shift = offset % base.length;
  return [...base.slice(shift), ...base.slice(0, shift)];
}
