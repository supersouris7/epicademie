import {
  CAMPUS_COSTS,
  CAMPUS_EVENT_EVERY,
  CAMPUS_MAX_LEVEL,
  CAMPUS_SLOT_IDS,
  type CampusCard,
  type CampusDecor,
  type CampusDecorId,
  type CampusEquipment,
  type CampusEquipmentId,
  type CampusEventId,
  type CampusMonument,
  type CampusMonumentId,
  type CampusObjective,
  type CampusProject,
  type CampusQuarter,
  type CampusState,
  type CampusTargetId,
  type CampusTitle,
} from '@epicademie/shared';
import { quarterOf, targetName } from './campaigns.ts';
import {
  DECOR,
  EQUIPMENT,
  EVENTS,
  MONUMENTS,
  PROJECTS,
  QUARTERS,
  equipmentDef,
  quarterDef,
  type EquipmentDef,
  type EventDef,
  type MonumentDef,
  type ProjectDef,
} from './catalog.ts';
import type { CardDef } from './model.ts';

/**
 * Règles du Campus (docs/adr/0064) : fonctions pures partagées par le serveur (qui valide, débite et enregistre) et par
 * la simulation des tests d'interface. Rien ici ne crédite de pièces, d'XP ou de coffre : seul le débit existe.
 */

/** Refus métier (le serveur répond 409 avec ce message). */
export class CampusRefusal extends Error {}

export interface EquipProgress {
  readonly level: number;
  /** Une campagne a été terminée au niveau actuel. */
  readonly tested: boolean;
  /** Meilleures étoiles à chaque niveau (0 : pas encore joué). */
  readonly stars: readonly [number, number, number];
}
export type UnlockState = 'built' | 'done' | 'open' | 'ignored';
export interface Unlock {
  readonly state: UnlockState;
  readonly stars: number;
}

/** Tout ce que le serveur sait d'un profil dans le Campus. */
export interface CampusData {
  readonly equipment: Readonly<Record<CampusEquipmentId, EquipProgress>>;
  /** Capteur de pH (Station de la mare). */
  readonly sensor: boolean;
  /** Projets (`done`), monuments (`built`, `done`) et événements (`open`, `done`, `ignored`). */
  readonly unlocks: Readonly<Record<string, Unlock>>;
  /** Décors possédés → emplacement (ou `null` : dans l'inventaire). */
  readonly decor: Readonly<Record<string, string | null>>;
  /** Campagnes terminées (déclenche les événements). */
  readonly campaigns: number;
}

export interface Wallet {
  readonly coins: number;
  readonly diamonds: number;
}

const NONE: EquipProgress = { level: 0, tested: false, stars: [0, 0, 0] };

/** Départ d'un profil : le Jardin, gratuit, est déjà là (niveau 1) ; rien d'autre n'est construit. */
export function initialData(): CampusData {
  const equipment = Object.fromEntries(EQUIPMENT.map((e) => [e.id, NONE])) as Record<CampusEquipmentId, EquipProgress>;
  equipment['eco-jardin'] = { ...NONE, level: 1 };
  return { equipment, sensor: false, unlocks: {}, decor: {}, campaigns: 0 };
}

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
const parentOf = (def: EquipmentDef): EquipmentDef | null =>
  def.order === 1 ? null : (EQUIPMENT.find((e) => e.quarter === def.quarter && e.order === 1) ?? null);

/** Un équipement s'ouvre quand une campagne a été terminée avec le premier du quartier (ou qu'il a été amélioré). */
export function isUnlocked(id: CampusEquipmentId, data: CampusData): boolean {
  const parent = parentOf(equipmentDef(id));
  if (!parent) return true;
  const p = data.equipment[parent.id];
  return p.tested || p.level > 1;
}

/** Prix du prochain niveau : construction au niveau 0 (selon le rang), sinon amélioration ; `null` au niveau maximal. */
export function nextCost(id: CampusEquipmentId, level: number): number | null {
  if (level >= CAMPUS_MAX_LEVEL) return null;
  if (level > 0) return CAMPUS_COSTS.upgrade[level - 1] ?? null;
  const def = equipmentDef(id);
  if (id === 'eco-jardin') return 0;
  return def.order === 1 ? CAMPUS_COSTS.first : def.order === 2 ? CAMPUS_COSTS.second : CAMPUS_COSTS.third;
}

export function monumentState(m: MonumentDef, data: CampusData): CampusMonument['state'] {
  const unlock = data.unlocks[m.id];
  if (unlock?.state === 'done') return 'done';
  if (unlock?.state === 'built') return 'built';
  return quarterDef(m.quarter).equipment.every((id) => data.equipment[id].level >= CAMPUS_MAX_LEVEL)
    ? 'ready'
    : 'locked';
}

const needsMet = (needs: Readonly<Partial<Record<CampusEquipmentId, number>>>, data: CampusData) =>
  Object.entries(needs).every(([id, level]) => data.equipment[id as CampusEquipmentId].level >= level);
const needsText = (needs: Readonly<Partial<Record<CampusEquipmentId, number>>>) =>
  Object.entries(needs)
    .map(([id, level]) => `${equipmentDef(id as CampusEquipmentId).name} au niveau ${level}`)
    .join(' et ');

export function projectState(p: ProjectDef, data: CampusData): CampusProject['state'] {
  if (data.unlocks[p.id]?.state === 'done') return 'done';
  return needsMet(p.needs, data) ? 'open' : 'locked';
}

/** Événement actuellement proposé (un seul à la fois, sans date limite). */
export function openEvent(data: CampusData): EventDef | null {
  return EVENTS.find((e) => data.unlocks[e.id]?.state === 'open') ?? null;
}

/** Faut-il proposer un événement après cette campagne (3e, 6e… campagne, aucun événement en attente) ? */
function eventToOffer(data: CampusData, campaigns: number): EventDef | null {
  if (campaigns === 0 || campaigns % CAMPUS_EVENT_EVERY !== 0 || openEvent(data)) return null;
  return EVENTS.find((e) => data.unlocks[e.id] === undefined && needsMet(e.needs, data)) ?? null;
}

/** Étoiles d'une campagne : 3 sans erreur, 2 avec une ou deux erreurs, 1 sinon (la campagne terminée compte toujours). */
export const starsFor = (errors: number): 1 | 2 | 3 => (errors === 0 ? 3 : errors <= 2 ? 2 : 1);

export function starsTotal(data: CampusData): number {
  const own = Object.values(data.equipment).reduce((s, e) => s + e.stars.reduce((a, b) => a + b, 0), 0);
  return own + Object.values(data.unlocks).reduce((s, u) => s + u.stars, 0);
}
/** 4 étudiants par niveau construit. */
export const population = (data: CampusData): number =>
  4 * Object.values(data.equipment).reduce((s, e) => s + e.level, 0);

// ——— Titres de campus ————————————————————————————————————————————————————

interface TitleDef {
  readonly id: string;
  readonly name: string;
  readonly hint: string;
  readonly earned: (data: CampusData) => boolean;
}
const level3 = (id: CampusEquipmentId) => (data: CampusData) => data.equipment[id].level >= CAMPUS_MAX_LEVEL;
export const TITLES: readonly TitleDef[] = [
  {
    id: 'pelle',
    name: 'Premier coup de pelle',
    hint: 'Construis un bâtiment avec tes pièces.',
    earned: (d) => EQUIPMENT.some((e) => e.id !== 'eco-jardin' && d.equipment[e.id].level > 0),
  },
  { id: 'vent', name: 'Ingénieur du vent', hint: 'Amène l’Éolienne au niveau 3.', earned: level3('tech-eolienne') },
  {
    id: 'boucles',
    name: 'Maître des boucles',
    hint: 'Amène la Salle des robots au niveau 3.',
    earned: level3('info-robots'),
  },
  {
    id: 'plans',
    name: 'Architecte des plans',
    hint: 'Amène le Bureau des plans au niveau 3.',
    earned: level3('maths-plans'),
  },
  { id: 'monde', name: 'Ami du monde', hint: 'Le quartier des Langues arrive bientôt.', earned: () => false },
  {
    id: 'allume',
    name: 'Campus allumé',
    hint: 'Construis tous les bâtiments : ils s’éclairent la nuit.',
    earned: (d) => EQUIPMENT.every((e) => d.equipment[e.id].level > 0),
  },
  { id: 'chercheur', name: 'Chercheur 3 étoiles', hint: 'Gagne 30 étoiles.', earned: (d) => starsTotal(d) >= 30 },
  {
    id: 'batisseur',
    name: 'Bâtisseur des 5 quartiers',
    hint: 'Construis les cinq monuments.',
    earned: (d) => MONUMENTS.length === 5 && MONUMENTS.every((m) => d.unlocks[m.id] !== undefined),
  },
];
export const titlesOf = (data: CampusData): CampusTitle[] =>
  TITLES.map((t) => ({ id: t.id, name: t.name, hint: t.hint, earned: t.earned(data) }));

// ——— Actions : validations communes au serveur et à la simulation ——————————

/** Construction ou amélioration d'un équipement, ou financement d'un monument : prix à débiter. */
export function checkFund(data: CampusData, coins: number, id: CampusEquipmentId | CampusMonumentId): number {
  const monument = MONUMENTS.find((m) => m.id === id);
  if (monument) {
    const state = monumentState(monument, data);
    if (state === 'built' || state === 'done') throw new CampusRefusal('Ce monument est déjà construit.');
    if (state === 'locked') throw new CampusRefusal('Amène d’abord les trois bâtiments du quartier au niveau 3.');
    if (coins < CAMPUS_COSTS.monument) throw new CampusRefusal(`Il te faut ${CAMPUS_COSTS.monument} pièces.`);
    return CAMPUS_COSTS.monument;
  }
  const equipmentId = id as CampusEquipmentId;
  const { level, tested } = data.equipment[equipmentId];
  const cost = nextCost(equipmentId, level);
  if (cost === null) throw new CampusRefusal(`Niveau maximal (${CAMPUS_MAX_LEVEL}).`);
  if (!isUnlocked(equipmentId, data)) {
    const parent = parentOf(equipmentDef(equipmentId));
    throw new CampusRefusal(`Termine d’abord une campagne avec ${parent?.name ?? 'le premier bâtiment'}.`);
  }
  if (level > 0 && !tested) throw new CampusRefusal('Termine une campagne au niveau actuel pour l’améliorer.');
  if (coins < cost) throw new CampusRefusal(`Il te faut ${cost} pièces.`);
  return cost;
}

/** Le capteur de pH s'installe sur la Station construite, une seule fois. */
export function checkSensor(data: CampusData, diamonds: number): number {
  if (data.equipment['eco-mare'].level === 0) throw new CampusRefusal('Construis d’abord la Station de la mare.');
  if (data.sensor) throw new CampusRefusal('Le capteur de pH est déjà installé.');
  if (diamonds < CAMPUS_COSTS.phDiamonds) throw new CampusRefusal(`Il te faut ${CAMPUS_COSTS.phDiamonds} diamants.`);
  return CAMPUS_COSTS.phDiamonds;
}

/** Niveau joué par une campagne (celui de l'équipement, 1 pour les autres cibles) ; refuse si elle n'est pas jouable. */
export function checkRun(data: CampusData, target: CampusTargetId): number {
  const equipment = EQUIPMENT.find((e) => e.id === target);
  if (equipment) {
    const { level } = data.equipment[equipment.id];
    if (level === 0) throw new CampusRefusal('Construis d’abord ce bâtiment.');
    return level;
  }
  const monument = MONUMENTS.find((m) => m.id === target);
  if (monument) {
    const state = monumentState(monument, data);
    if (state !== 'built' && state !== 'done') throw new CampusRefusal('Construis d’abord le monument.');
    return 1;
  }
  const project = PROJECTS.find((p) => p.id === target);
  if (project) {
    if (projectState(project, data) === 'locked') throw new CampusRefusal('Ce projet n’est pas encore ouvert.');
    return 1;
  }
  const event = EVENTS.find((e) => e.id === target);
  if (event) {
    if (data.unlocks[event.id]?.state !== 'open') throw new CampusRefusal('Cet événement n’est pas en cours.');
    return 1;
  }
  throw new CampusRefusal('Campagne inconnue.');
}

/** Première partie de cette cible à ce niveau : scénario par défaut ; ensuite un nouveau tirage à chaque partie. */
export function isFirstRun(data: CampusData, target: CampusTargetId, level: number): boolean {
  const equipment = EQUIPMENT.find((e) => e.id === target);
  if (equipment) return data.equipment[equipment.id].stars[level - 1] === 0;
  return (data.unlocks[target]?.stars ?? 0) === 0;
}

/** Une campagne en cours : le serveur la garde par profil, la simulation en mémoire. */
export interface RunState {
  readonly target: CampusTargetId;
  readonly level: number;
  readonly seed: number | null;
  readonly ph: boolean;
  readonly position: number;
  /** Cartes réussies du premier coup. */
  readonly score: number;
  readonly errors: number;
  /** La carte courante a déjà été ratée. */
  readonly missed: boolean;
}

const PRAISE = ['Bien vu !', 'C’est exactement ça.', 'Bravo, on avance.', 'Excellent choix.'];

/** Correction d'une réponse : message de conséquence ou félicitation ; la carte reste la même après une erreur. */
export function step(
  run: RunState,
  cards: readonly CardDef[],
  position: number,
  choice: string,
): { correct: boolean; message: string; scene: ReturnType<typeof quarterOf> | null; run: RunState; finished: boolean } {
  const card = cards[run.position];
  if (!card) throw new CampusRefusal('Aucune carte en cours.');
  if (position !== run.position) throw new CampusRefusal('Cette carte n’est plus en cours.');
  const known =
    card.kind === 'ordre'
      ? choice.split(',').every((id) => card.choices.some((c) => c.id === id))
      : card.choices.some((c) => c.id === choice);
  if (!known) throw new CampusRefusal('Choix inconnu.');
  const quarter = quarterOf(run.target);
  if (choice === card.correct) {
    const next = { ...run, position: run.position + 1, score: run.score + (run.missed ? 0 : 1), missed: false };
    const referent = quarterDef(quarter).referent.name;
    return {
      correct: true,
      message: `${referent} : « ${PRAISE[run.position % PRAISE.length] ?? 'Bien vu !'} »`,
      scene: null,
      run: next,
      finished: next.position >= cards.length,
    };
  }
  const message =
    card.consequences[choice] ?? card.consequences['*'] ?? 'Ce n’est pas le bon choix : regarde bien et réessaie.';
  return {
    correct: false,
    message,
    scene: quarter,
    run: { ...run, errors: run.errors + 1, missed: true },
    finished: false,
  };
}

export interface Completion {
  readonly stars: 1 | 2 | 3;
  /** Équipement dont les étoiles et la campagne validée changent. */
  readonly equipment: { readonly id: CampusEquipmentId; readonly level: number; readonly stars: number } | null;
  /** Projet, monument ou événement terminé (étoiles gardées au meilleur résultat). */
  readonly unlock: {
    readonly id: string;
    readonly kind: 'projet' | 'monument' | 'evenement';
    readonly stars: number;
  } | null;
  readonly reward: CampusDecorId | null;
  /** Événement qui apparaît après cette campagne. */
  readonly event: CampusEventId | null;
  /** Campagnes terminées après celle-ci. */
  readonly campaigns: number;
}

/** Effets d'une campagne terminée (le niveau joué doit encore être celui de l'équipement, sinon le serveur abandonne). */
export function complete(data: CampusData, run: RunState): Completion {
  const stars = starsFor(run.errors);
  const equipment = EQUIPMENT.find((e) => e.id === run.target);
  if (equipment) {
    const best = Math.max(stars, data.equipment[equipment.id].stars[run.level - 1] ?? 0);
    const campaigns = data.campaigns + 1;
    const event = eventToOffer(data, campaigns);
    return {
      stars,
      equipment: { id: equipment.id, level: run.level, stars: best },
      unlock: null,
      reward: null,
      event: event?.id ?? null,
      campaigns,
    };
  }
  const monument = MONUMENTS.find((m) => m.id === run.target);
  const project = PROJECTS.find((p) => p.id === run.target);
  const event = EVENTS.find((e) => e.id === run.target);
  const previous = data.unlocks[run.target]?.stars ?? 0;
  const best = Math.max(stars, previous);
  const counted = monument || project ? data.campaigns + 1 : data.campaigns;
  const offered = monument || project ? eventToOffer(data, counted) : null;
  const reward =
    project && !(project.reward in data.decor)
      ? project.reward
      : event && !(event.reward in data.decor)
        ? event.reward
        : null;
  return {
    stars,
    equipment: null,
    unlock: { id: run.target, kind: monument ? 'monument' : project ? 'projet' : 'evenement', stars: best },
    reward,
    event: offered?.id ?? null,
    campaigns: counted,
  };
}

// ——— Décors ——————————————————————————————————————————————————————————————

export function checkDecorBuy(data: CampusData, coins: number, id: CampusDecorId): number {
  const decor = DECOR.find((d) => d.id === id);
  if (!decor) throw new CampusRefusal('Décor inconnu.');
  if (decor.price === null) throw new CampusRefusal('Ce décor se gagne en jouant.');
  if (id in data.decor) throw new CampusRefusal('Tu as déjà ce décor.');
  if (coins < decor.price) throw new CampusRefusal(`Il te faut ${decor.price} pièces.`);
  return decor.price;
}

/** Place un décor possédé sur un emplacement (le décor qui y était retourne dans l'inventaire) ou le range (`null`). */
export function placeDecor(data: CampusData, id: CampusDecorId, slot: string | null): Record<string, string | null> {
  if (!(id in data.decor)) throw new CampusRefusal('Tu ne possèdes pas ce décor.');
  if (slot !== null && !CAMPUS_SLOT_IDS.includes(slot)) throw new CampusRefusal('Emplacement inconnu.');
  const next: Record<string, string | null> = {};
  for (const [key, at] of Object.entries(data.decor)) next[key] = slot !== null && at === slot ? null : at;
  next[id] = slot;
  return next;
}

// ——— Vue pour le client ——————————————————————————————————————————————————

const NOTION_LEVEL = 'cycle 4';

function equipmentView(def: EquipmentDef, data: CampusData, wallet: Wallet): CampusEquipment {
  const p = data.equipment[def.id];
  const cost = nextCost(def.id, p.level);
  const unlocked = isUnlocked(def.id, data);
  const parent = parentOf(def);
  const requirement = !unlocked
    ? `S’ouvre après une campagne avec ${parent?.name ?? 'le premier bâtiment'}.`
    : p.level === 0
      ? 'Construis-le pour débloquer sa première campagne.'
      : p.level >= CAMPUS_MAX_LEVEL
        ? 'Niveau maximal. Rejoue la campagne pour gagner des étoiles.'
        : p.tested
          ? `Prochain niveau : ${def.levels[p.level] ?? ''}`
          : 'Termine une campagne au niveau actuel pour l’améliorer.';
  return {
    id: def.id,
    quarter: def.quarter,
    name: def.name,
    icon: def.icon,
    order: def.order,
    parent: parent?.id ?? null,
    level: p.level,
    tested: p.tested,
    unlocked,
    stars: [...p.stars],
    levels: [...def.levels],
    cost,
    action: cost === null ? null : p.level === 0 ? 'fund' : 'improve',
    canAct: cost !== null && unlocked && wallet.coins >= cost && (p.level === 0 || p.tested),
    requirement,
    canRun: p.level > 0,
    notions: `${NOTION_LEVEL} · ${def.notions}`,
  };
}

function quarterView(q: (typeof QUARTERS)[number], data: CampusData, wallet: Wallet): CampusQuarter {
  const mare = data.equipment['eco-mare'];
  return {
    id: q.id,
    name: q.name,
    color: q.color,
    state: q.soon ? 'soon' : 'open',
    condition: q.soon,
    referent: q.referent,
    problem: q.problem,
    equipment: [...q.equipment],
    module:
      q.id === 'eco'
        ? {
            name: 'Capteur de pH',
            installed: data.sensor,
            canInstall: mare.level > 0 && !data.sensor && wallet.diamonds >= CAMPUS_COSTS.phDiamonds,
            diamonds: CAMPUS_COSTS.phDiamonds,
          }
        : null,
  };
}

function monumentView(m: MonumentDef, data: CampusData, wallet: Wallet): CampusMonument {
  const state = monumentState(m, data);
  return {
    id: m.id,
    quarter: m.quarter,
    name: m.name,
    state,
    condition: `S’ouvre quand les 3 bâtiments du quartier ${quarterDef(m.quarter).name} sont au niveau 3.`,
    cost: CAMPUS_COSTS.monument,
    canFund: state === 'ready' && wallet.coins >= CAMPUS_COSTS.monument,
    canRun: state === 'built' || state === 'done',
    stars: data.unlocks[m.id]?.stars ?? 0,
  };
}

function projectView(p: ProjectDef, data: CampusData): CampusProject {
  const state = projectState(p, data);
  return {
    id: p.id,
    name: p.name,
    quarters: [...p.quarters],
    state,
    condition: `S’ouvre quand ${needsText(p.needs)}.`,
    summary: p.summary,
    canRun: state !== 'locked',
    stars: data.unlocks[p.id]?.stars ?? 0,
  };
}

function decorView(d: (typeof DECOR)[number], data: CampusData, wallet: Wallet): CampusDecor {
  return {
    id: d.id,
    name: d.name,
    shape: d.shape,
    price: d.price,
    how: d.how,
    owned: d.id in data.decor,
    slot: data.decor[d.id] ?? null,
    canBuy: d.price !== null && !(d.id in data.decor) && wallet.coins >= d.price,
  };
}

interface Purchase {
  readonly id: CampusEquipmentId | CampusMonumentId;
  readonly name: string;
  readonly cost: number;
  readonly firstOfQuarter: boolean;
  readonly verb: string;
}

function purchases(data: CampusData): Purchase[] {
  const list: Purchase[] = [];
  for (const e of EQUIPMENT) {
    const p = data.equipment[e.id];
    const cost = nextCost(e.id, p.level);
    if (cost === null || !isUnlocked(e.id, data) || (p.level > 0 && !p.tested)) continue;
    list.push({
      id: e.id,
      name: e.name,
      cost,
      firstOfQuarter: p.level === 0 && e.order === 1,
      verb: p.level === 0 ? 'Construis' : 'Améliore',
    });
  }
  for (const m of MONUMENTS)
    if (monumentState(m, data) === 'ready')
      list.push({ id: m.id, name: m.name, cost: CAMPUS_COSTS.monument, firstOfQuarter: false, verb: 'Construis' });
  return list.sort((a, b) => a.cost - b.cost);
}

/** Objectif du moment affiché par Questy : toujours exact, jamais « reviens demain ». */
export function nextObjective(data: CampusData, wallet: Wallet): CampusObjective {
  const due = EQUIPMENT.find((e) => data.equipment[e.id].level > 0 && !data.equipment[e.id].tested);
  if (due)
    return {
      text: `Lance la campagne : ${due.name}, niveau ${data.equipment[due.id].level} (gratuite).`,
      action: 'run',
      target: due.id,
    };
  const event = openEvent(data);
  if (event) return { text: `Un événement t’attend : ${event.name}.`, action: 'run', target: event.id };
  const project = PROJECTS.find((p) => projectState(p, data) === 'open' && data.unlocks[p.id] === undefined);
  if (project) return { text: `Un projet est prêt : ${project.name} (gratuit).`, action: 'run', target: project.id };
  const monument = MONUMENTS.find((m) => monumentState(m, data) === 'built');
  if (monument)
    return { text: `Relève le Défi du quartier : ${monument.name} (gratuit).`, action: 'run', target: monument.id };
  const buys = purchases(data);
  const noQuarterYet = !EQUIPMENT.some((e) => e.order === 1 && e.id !== 'eco-jardin' && data.equipment[e.id].level > 0);
  const cheapest = buys[0];
  if (cheapest) {
    const affordable = buys.find((b) => wallet.coins >= b.cost);
    if (affordable) {
      if (noQuarterYet && affordable.firstOfQuarter)
        return {
          text: `Choisis un quartier à ouvrir : un premier bâtiment coûte ${affordable.cost} pièces.`,
          action: 'fund',
          target: affordable.id,
        };
      return {
        text: `${affordable.verb} : ${affordable.name} (${plural(affordable.cost, 'pièce')}).`,
        action: 'fund',
        target: affordable.id,
      };
    }
    const missing = cheapest.cost - wallet.coins;
    return {
      text:
        noQuarterYet && cheapest.firstOfQuarter
          ? `Il te manque ${plural(missing, 'pièce')} pour ouvrir un quartier (${cheapest.cost} pièces).`
          : `Il te manque ${plural(missing, 'pièce')} pour : ${cheapest.name}.`,
      action: 'none',
      target: cheapest.id,
    };
  }
  // Tout est construit ou en attente d'une condition : rejouer pour les étoiles.
  const weak = EQUIPMENT.flatMap((e) => data.equipment[e.id].stars.map((s, i) => ({ e, level: i + 1, s })))
    .filter((x) => x.s < 3 && x.level <= data.equipment[x.e.id].level)
    .sort((a, b) => a.s - b.s)[0];
  if (weak)
    return {
      text: `Rejoue ${weak.e.name}, niveau ${weak.level}, pour gagner des étoiles.`,
      action: 'run',
      target: weak.e.id,
    };
  return { text: 'Bravo : tout ce que le campus propose est terminé pour l’instant.', action: 'none', target: null };
}

export function campusState(data: CampusData, wallet: Wallet, available: boolean): CampusState {
  const equipment = EQUIPMENT.map((e) => equipmentView(e, data, wallet));
  const titles = titlesOf(data);
  const earned = titles.filter((t) => t.earned);
  const event = openEvent(data);
  return {
    available,
    ...wallet,
    built: equipment.filter((e) => e.level > 0).length,
    total: equipment.length,
    stars: starsTotal(data),
    population: population(data),
    title: earned[earned.length - 1]?.name ?? null,
    titles,
    affordable: purchases(data).some((p) => p.cost > 0 && wallet.coins >= p.cost),
    objective: nextObjective(data, wallet),
    quarters: QUARTERS.map((q) => quarterView(q, data, wallet)),
    equipment,
    monuments: MONUMENTS.map((m) => monumentView(m, data, wallet)),
    projects: PROJECTS.map((p) => projectView(p, data)),
    event: event ? { id: event.id, name: event.name, intro: event.intro } : null,
    decor: DECOR.map((d) => decorView(d, data, wallet)),
  };
}

/** Carte vue par le client : jamais la bonne réponse ni les conséquences. */
export function cardView(
  card: CardDef,
  run: Pick<RunState, 'target' | 'level'>,
  position: number,
  total: number,
): CampusCard {
  const quarter = quarterOf(run.target);
  return {
    targetId: run.target,
    quarter,
    topic: targetName(run.target),
    level: Math.min(Math.max(run.level, 1), CAMPUS_MAX_LEVEL),
    position,
    total,
    kind: card.kind,
    intro: card.intro,
    prompt: card.prompt,
    terms: card.terms.map((t) => ({ word: t.word, definition: t.definition })),
    table: card.table,
    visual: card.visual ?? null,
    choices: card.choices.map((c) => ({ id: c.id, label: c.label })),
    referent: quarterDef(quarter).referent.name,
  };
}
