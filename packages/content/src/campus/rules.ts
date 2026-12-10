import {
  CAMPUS_BUILDING_IDS,
  CAMPUS_QUESTIONS,
  CAMPUS_STARS_MAX,
  CAMPUS_STEP_PRICES,
  CAMPUS_VARIANTS,
  type CampusAnswerResult,
  type CampusBuilding,
  type CampusBuildingId,
  type CampusLane,
  type CampusLaneId,
  type CampusNode,
  type CampusNodeState,
  type CampusQuestion,
  type CampusSite,
  type CampusState,
  type CampusStep,
  type CampusVariant,
} from '@epicademie/shared';
import { createRng } from '../rng.ts';
import { BANK, type Question } from './bank/index.ts';
import { BUILDINGS, building, laneIndex, stepDef, type StepDef } from './tree.ts';

/**
 * Règles pures du Campus v4 (docs/adr/0066), partagées par le serveur et par la simulation des tests : le serveur lit les
 * données du profil, appelle ces fonctions puis enregistre le résultat dans la même transaction. Aucune bonne réponse
 * ne sort de ce fichier avant la réponse de l'élève.
 */

/** Refus métier (le serveur répond 409 avec ce message, lisible par l'élève). */
export class CampusRefusal extends Error {}

export type Stars3 = readonly [number, number, number];

export interface BuildingData {
  /** Étapes construites (0 à 3). */
  readonly level: 0 | 1 | 2 | 3;
  readonly lane: CampusLaneId | null;
  /** Étoiles de l'étape 1, de l'étape 2 et de l'étape 3 de la voie choisie. */
  readonly stars: Stars3;
  /** Pièces payées pour la voie (étapes 2 et 3, chantier en cours compris) : la moitié est rendue si on recommence. */
  readonly lanePaid: number;
}

export interface SiteData {
  readonly step: CampusStep;
  readonly lane: CampusLaneId | null;
  /** Rejeu gratuit d'une étape déjà construite. */
  readonly replay: boolean;
  readonly seed: number;
  /** Briques posées (bonnes réponses). */
  readonly position: number;
  readonly errors: number;
  readonly paid: number;
}

export interface CampusData {
  readonly buildings: Readonly<Record<CampusBuildingId, BuildingData>>;
  readonly sites: Readonly<Partial<Record<CampusBuildingId, SiteData>>>;
  /** Variantes terminées (`<bâtiment>-<voie>`) avec leur meilleur total d'étoiles. */
  readonly collection: Readonly<Record<string, number>>;
}

export const EMPTY_BUILDING: BuildingData = { level: 0, lane: null, stars: [0, 0, 0], lanePaid: 0 };

export function initialData(): CampusData {
  return {
    buildings: Object.fromEntries(CAMPUS_BUILDING_IDS.map((id) => [id, EMPTY_BUILDING])) as Record<
      CampusBuildingId,
      BuildingData
    >,
    sites: {},
    collection: {},
  };
}

export const variantId = (b: CampusBuildingId, lane: CampusLaneId): string => `${b}-${lane}`;

/** La toute première étape du joueur est offerte : aucun bâtiment construit ni chantier d'étape 1 ouvert. */
export function firstStepFree(data: CampusData): boolean {
  if (CAMPUS_BUILDING_IDS.some((id) => data.buildings[id].level >= 1)) return false;
  return !CAMPUS_BUILDING_IDS.some((id) => {
    const site = data.sites[id];
    return site !== undefined && !site.replay && site.step === 1;
  });
}

export const priceOf = (data: CampusData, step: CampusStep): number =>
  step === 1 && firstStepFree(data) ? 0 : (CAMPUS_STEP_PRICES[step - 1] ?? 0);

export const starsFor = (errors: number): 1 | 2 | 3 => (errors === 0 ? 3 : errors === 1 ? 2 : 1);

export const refundOf = (b: BuildingData): number => (b.lane === null ? 0 : Math.floor(b.lanePaid / 2));

function nodeState(
  data: CampusData,
  id: CampusBuildingId,
  step: CampusStep,
  lane: CampusLaneId | null,
): CampusNodeState {
  const bd = data.buildings[id];
  const site = data.sites[id];
  if (site && !site.replay && site.step === step && (step === 1 || site.lane === lane)) return 'build';
  if (step === 1) return bd.level >= 1 ? 'done' : 'avail';
  if (bd.lane === null) return step === 2 && bd.level >= 1 ? 'choice' : 'lock';
  if (bd.lane !== lane) return 'closed';
  if (bd.level >= step) return 'done';
  return bd.level === step - 1 ? 'avail' : 'lock';
}

function nodeView(
  data: CampusData,
  coins: number,
  id: CampusBuildingId,
  step: CampusStep,
  lane: CampusLaneId | null,
): CampusNode {
  const def: StepDef = stepDef(id, step, lane);
  const state = nodeState(data, id, step, lane);
  const price = priceOf(data, step);
  return {
    step,
    lane,
    name: def.name,
    description: def.description,
    icon: def.icon,
    state,
    price,
    stars: state === 'done' ? (data.buildings[id].stars[step - 1] ?? 0) : 0,
    canAct: (state === 'avail' || state === 'choice') && coins >= price,
  };
}

function buildingView(data: CampusData, coins: number, id: CampusBuildingId): CampusBuilding {
  const def = building(id);
  const bd = data.buildings[id];
  const site = data.sites[id];
  const lanes = def.lanes.map((l): CampusLane => {
    const status = bd.lane === null ? (bd.level >= 1 ? 'choice' : 'none') : bd.lane === l.id ? 'mine' : 'closed';
    return {
      id: l.id,
      label: l.label,
      icon: l.icon,
      color: l.color,
      roof: l.roof,
      learn: l.learn,
      badge: l.badge,
      status,
      obtained: data.collection[variantId(id, l.id)] !== undefined,
      nodes: [nodeView(data, coins, id, 2, l.id), nodeView(data, coins, id, 3, l.id)],
    };
  }) as [CampusLane, CampusLane];
  return {
    id,
    theme: def.theme,
    name: def.name,
    short: def.short,
    color: def.color,
    level: bd.level,
    lane: bd.lane,
    stars: [bd.stars[0], bd.stars[1], bd.stars[2]],
    refund: bd.lane === null ? null : refundOf(bd),
    golden: bd.level === 3 && bd.lane !== null && bd.stars.every((s) => s === 3),
    site: site ? { step: site.step, lane: site.lane, replay: site.replay } : null,
    root: nodeView(data, coins, id, 1, null),
    lanes,
  };
}

export function campusState(data: CampusData, coins: number, available: boolean): CampusState {
  const buildings = CAMPUS_BUILDING_IDS.map((id) => buildingView(data, coins, id));
  const collection = BUILDINGS.flatMap((b) =>
    b.lanes.map((l): CampusVariant => ({
      id: variantId(b.id, l.id),
      building: b.id,
      lane: l.id,
      buildingName: b.name,
      short: b.short,
      label: l.label,
      name: l.steps[1].name,
      icon: l.steps[1].icon,
      badge: l.badge,
      best: data.collection[variantId(b.id, l.id)] ?? null,
    })),
  );
  const nodes = buildings.flatMap((b) => [b.root, ...b.lanes.flatMap((l) => l.nodes)]);
  return {
    available,
    coins,
    stars: buildings.reduce((n, b) => n + b.stars[0] + b.stars[1] + b.stars[2], 0),
    starsMax: CAMPUS_STARS_MAX,
    collected: collection.filter((v) => v.best !== null).length,
    collectionMax: CAMPUS_VARIANTS,
    affordable: nodes.some((n) => n.canAct),
    buildings,
    collection,
  };
}

// ——— Questions d'un chantier ———

const LETTERS = ['a', 'b', 'c'] as const;

export function bankOf(stepId: string): readonly Question[] {
  const bank = BANK[stepId];
  if (!bank || bank.length < CAMPUS_QUESTIONS) throw new Error(`banque absente ou trop courte : ${stepId}`);
  return bank;
}

/** Les trois questions d'un chantier (indices dans la banque), tirées de la graine du chantier. */
export function pickQuestions(stepId: string, seed: number): number[] {
  const all = bankOf(stepId).map((_, i) => i);
  return createRng(seed).shuffle(all).slice(0, CAMPUS_QUESTIONS);
}

/** Ordre d'affichage des 3 réponses : `order[j]` = rang d'origine (0 = la bonne) de la réponse affichée en position j. */
export function choiceOrder(seed: number, position: number): number[] {
  return createRng((seed ^ Math.imul(position + 1, 0x9e3779b1)) >>> 0).shuffle([0, 1, 2]);
}

function questionAt(site: SiteData, id: CampusBuildingId): { question: CampusQuestion; right: string; def: Question } {
  const stepId = stepDef(id, site.step, site.lane).id;
  const index = pickQuestions(stepId, site.seed)[site.position];
  const def = index === undefined ? undefined : bankOf(stepId)[index];
  if (!def) throw new Error('Campus : question absente');
  const order = choiceOrder(site.seed, site.position);
  const label = (rank: number): string => (rank === 0 ? def.right : (def.wrong[rank - 1] ?? def.right));
  return {
    question: {
      prompt: def.prompt,
      choices: order.map((rank, j) => ({ id: LETTERS[j] ?? 'a', label: label(rank) })),
    },
    right: LETTERS[order.indexOf(0)] ?? 'a',
    def,
  };
}

export function siteView(data: CampusData, id: CampusBuildingId): CampusSite {
  const site = data.sites[id];
  if (!site) throw new CampusRefusal('Aucun chantier en cours pour ce bâtiment.');
  return {
    building: id,
    step: site.step,
    lane: site.lane,
    replay: site.replay,
    position: site.position,
    errors: site.errors,
    question: questionAt(site, id).question,
  };
}

// ——— Actions ———

const withBuilding = (data: CampusData, id: CampusBuildingId, patch: BuildingData): CampusData => ({
  ...data,
  buildings: { ...data.buildings, [id]: patch },
});

const withSite = (data: CampusData, id: CampusBuildingId, site: SiteData | undefined): CampusData => {
  const kept = Object.entries(data.sites).filter(([key]) => key !== id);
  const sites: Partial<Record<CampusBuildingId, SiteData>> = Object.fromEntries(kept);
  return { ...data, sites: site ? { ...sites, [id]: site } : sites };
};

export interface Unlocked {
  readonly data: CampusData;
  /** Pièces à débiter (0 : étape offerte, ou chantier déjà ouvert). */
  readonly price: number;
  /** Le chantier existait déjà : rien n'est débité (double clic). */
  readonly existing: boolean;
}

/** Débloque l'étape suivante : vérifie l'ordre, la voie, le solde ; à l'étape 2, le choix de la voie est définitif. */
export function unlock(
  data: CampusData,
  coins: number,
  input: { building: CampusBuildingId; step: CampusStep; lane?: CampusLaneId | undefined },
  seed: number,
): Unlocked {
  const { building: id, step } = input;
  const bd = data.buildings[id];
  const site = data.sites[id];
  const names = building(id);
  if (step <= bd.level) throw new CampusRefusal('Cette étape est déjà construite : tu peux la rejouer gratuitement.');
  if (step > bd.level + 1) {
    const prev = bd.level === 0 ? names.root.name : bd.lane ? stepDef(id, bd.level, bd.lane).name : null;
    throw new CampusRefusal(prev ? `D’abord « ${prev} ».` : 'Choisis d’abord ta voie.');
  }
  let lane: CampusLaneId | null = null;
  if (step >= 2) {
    if (bd.lane !== null) {
      if (input.lane !== undefined && input.lane !== bd.lane)
        throw new CampusRefusal('Cette voie est fermée. Pour la découvrir, recommence l’arbre.');
      lane = bd.lane;
    } else {
      if (step !== 2 || input.lane === undefined) throw new CampusRefusal('Choisis d’abord ta voie.');
      lane = input.lane;
    }
  }
  if (site && !site.replay && site.step === step && site.lane === lane) return { data, price: 0, existing: true };
  const price = priceOf(data, step);
  if (coins < price) throw new CampusRefusal(`Il te faut ${price} pièces.`);
  const next = withBuilding(data, id, {
    ...bd,
    lane: lane ?? bd.lane,
    lanePaid: bd.lanePaid + (step >= 2 ? price : 0),
  });
  return {
    data: withSite(next, id, { step, lane, replay: false, seed, position: 0, errors: 0, paid: price }),
    price,
    existing: false,
  };
}

/** Rejeu gratuit d'une étape construite (jamais payant, ne change ni le niveau ni la voie). */
export function replay(
  data: CampusData,
  input: { building: CampusBuildingId; step: CampusStep },
  seed: number,
): CampusData {
  const { building: id, step } = input;
  const bd = data.buildings[id];
  const site = data.sites[id];
  if (step > bd.level) throw new CampusRefusal('Cette étape n’est pas encore construite.');
  if (site && !site.replay) throw new CampusRefusal('Termine d’abord ton chantier en cours.');
  return withSite(data, id, {
    step,
    lane: step === 1 ? null : bd.lane,
    replay: true,
    seed,
    position: 0,
    errors: 0,
    paid: 0,
  });
}

export interface Answered {
  readonly data: CampusData;
  readonly result: CampusAnswerResult;
}

/** Réponse à la question du chantier : brique posée, erreur expliquée (même question), ou fin du chantier. */
export function answer(
  data: CampusData,
  input: { building: CampusBuildingId; position: number; choice: string },
): Answered {
  const id = input.building;
  const site = data.sites[id];
  if (!site) throw new CampusRefusal('Aucun chantier en cours pour ce bâtiment.');
  if (input.position !== site.position) throw new CampusRefusal('Cette question est déjà passée.');
  const { right, def } = questionAt(site, id);
  if (input.choice !== right) {
    const next = withSite(data, id, { ...site, errors: site.errors + 1 });
    return {
      data: next,
      result: { correct: false, explanation: def.why, position: site.position, next: null, done: null },
    };
  }
  const position = site.position + 1;
  if (position < CAMPUS_QUESTIONS) {
    const moved = { ...site, position };
    return {
      data: withSite(data, id, moved),
      result: {
        correct: true,
        explanation: def.why,
        position,
        next: questionAt(moved, id).question,
        done: null,
      },
    };
  }
  // Dernière brique : étoiles, niveau, collection et badge en une seule mise à jour.
  const stars = starsFor(site.errors);
  const bd = data.buildings[id];
  const nextStars: [number, number, number] = [bd.stars[0], bd.stars[1], bd.stars[2]];
  nextStars[site.step - 1] = Math.max(nextStars[site.step - 1] ?? 0, stars);
  let next = withBuilding(data, id, {
    ...bd,
    level: site.replay ? bd.level : site.step,
    stars: nextStars,
  });
  next = withSite(next, id, undefined);
  let badge: string | null = null;
  if (site.step === 3 && site.lane !== null) {
    const key = variantId(id, site.lane);
    const before = data.collection[key];
    const total = nextStars[0] + nextStars[1] + nextStars[2];
    next = { ...next, collection: { ...next.collection, [key]: Math.max(before ?? 0, total) } };
    if (before === undefined) badge = building(id).lanes[laneIndex(site.lane)].badge;
  }
  return {
    data: next,
    result: {
      correct: true,
      explanation: def.why,
      position,
      next: null,
      done: { step: site.step, lane: site.lane, replay: site.replay, stars, errors: site.errors, badge },
    },
  };
}

/** « Recommencer l'arbre » : retour à l'étape 1 construite, moitié des pièces de la voie rendue, badges et collection gardés. */
export function reset(data: CampusData, id: CampusBuildingId): { data: CampusData; refund: number } {
  const bd = data.buildings[id];
  if (bd.lane === null) throw new CampusRefusal('Il n’y a pas de voie à quitter : choisis d’abord une voie.');
  const refund = refundOf(bd);
  const next = withBuilding(data, id, {
    level: bd.level >= 1 ? 1 : 0,
    lane: null,
    stars: [bd.stars[0], 0, 0],
    lanePaid: 0,
  });
  return { data: withSite(next, id, undefined), refund };
}
