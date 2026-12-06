import type { CampusEquipment, CampusMonument, CampusState, CampusTargetId } from '@epicademie/shared';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

export interface MainAction {
  readonly kind: 'fund' | 'improve' | 'run' | 'replay';
  readonly label: string;
  readonly disabled: boolean;
  /** Pourquoi l'action n'est pas possible (écrit sous le bouton). */
  readonly reason: string | null;
}

/** Action principale d'un bâtiment, déduite de l'état calculé par le serveur (le client n'a aucune règle de prix). */
export function mainAction(e: CampusEquipment, coins: number): MainAction {
  const missing = e.cost !== null ? Math.max(e.cost - coins, 0) : 0;
  const short = missing > 0 ? `Il te manque ${plural(missing, 'pièce')}. Tu les gagnes en jouant.` : null;
  if (e.level === 0)
    return {
      kind: 'fund',
      label: `Construire · ${plural(e.cost ?? 0, 'pièce')}`,
      disabled: !e.canAct,
      reason: e.unlocked ? short : e.requirement,
    };
  if (!e.tested) return { kind: 'run', label: `Lancer : ${e.name} niv. ${e.level}`, disabled: false, reason: null };
  if (e.cost !== null)
    return { kind: 'improve', label: `Améliorer · ${plural(e.cost, 'pièce')}`, disabled: !e.canAct, reason: short };
  return { kind: 'replay', label: `Rejouer : ${e.name} niv. ${e.level}`, disabled: false, reason: null };
}

export function monumentAction(m: CampusMonument, coins: number): MainAction {
  if (m.state === 'ready' || m.state === 'locked')
    return {
      kind: 'fund',
      label: `Construire · ${plural(m.cost, 'pièce')}`,
      disabled: !m.canFund,
      reason:
        m.state === 'locked' ? m.condition : coins < m.cost ? `Il te manque ${plural(m.cost - coins, 'pièce')}.` : null,
    };
  return { kind: 'run', label: `Défi du quartier : ${m.name}`, disabled: false, reason: null };
}

/** Ce que le joueur a touché dans la scène. */
export interface Pick {
  readonly kind: 'equipment' | 'monument';
  readonly id: string;
}

export type Target =
  | { readonly kind: 'equipment'; readonly item: CampusEquipment }
  | { readonly kind: 'monument'; readonly item: CampusMonument };

export function targetOf(state: CampusState, pick: Pick | null): Target | null {
  if (!pick) return null;
  if (pick.kind === 'equipment') {
    const item = state.equipment.find((x) => x.id === pick.id);
    return item ? { kind: 'equipment', item } : null;
  }
  const item = state.monuments.find((x) => x.id === pick.id);
  return item ? { kind: 'monument', item } : null;
}

/** Nom d'une cible de campagne pour le libellé du bouton principal. */
function runName(state: CampusState, id: CampusTargetId): string {
  const e = state.equipment.find((x) => x.id === id);
  if (e) return `${e.name} niv. ${Math.max(e.level, 1)}`;
  return (
    state.monuments.find((m) => m.id === id)?.name ??
    state.projects.find((p) => p.id === id)?.name ??
    (state.event?.id === id ? state.event.name : id)
  );
}

export interface Primary extends MainAction {
  readonly id: CampusTargetId;
  /** Construire ou améliorer (débit) ou lancer une campagne (gratuite). */
  readonly op: 'fund' | 'run';
}

const ofTarget = (target: Target, coins: number): Primary => {
  const a = target.kind === 'equipment' ? mainAction(target.item, coins) : monumentAction(target.item, coins);
  return { ...a, id: target.item.id, op: a.kind === 'fund' || a.kind === 'improve' ? 'fund' : 'run' };
};

/** Bouton principal : l'action du bâtiment choisi, sinon celle de l'objectif de Questy (`null` : rien à proposer). */
export function primaryOf(state: CampusState, target: Target | null): Primary | null {
  if (target) return ofTarget(target, state.coins);
  const { action, target: id } = state.objective;
  if (!id) return null;
  if (action === 'run')
    return { kind: 'run', label: `Lancer : ${runName(state, id)}`, disabled: false, reason: null, id, op: 'run' };
  if (action !== 'fund') return null;
  const e = state.equipment.find((x) => x.id === id);
  const m = state.monuments.find((x) => x.id === id);
  if (e) return ofTarget({ kind: 'equipment', item: e }, state.coins);
  return m ? ofTarget({ kind: 'monument', item: m }, state.coins) : null;
}
