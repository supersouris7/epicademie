import type { CampusBuilding, CampusLaneId, CampusNode } from '@epicademie/shared';

/** Une étape choisie à l'écran : 1 = étape commune ; 2 et 3 = étapes d'une voie. */
export interface Pick {
  readonly step: 1 | 2 | 3;
  readonly lane: CampusLaneId | null;
}

/** Étape à sélectionner quand on arrive sur un bâtiment : la prochaine à débloquer, ou la dernière si tout est construit. */
export function defaultPick(b: CampusBuilding): Pick {
  if (b.level === 0) return { step: 1, lane: null };
  if (b.lane === null) return { step: 2, lane: 'a' };
  return { step: Math.min(b.level + 1, 3) as 2 | 3, lane: b.lane };
}

export function nodeAt(b: CampusBuilding, pick: Pick): CampusNode {
  if (pick.step === 1 || pick.lane === null) return b.root;
  const lane = b.lanes.find((l) => l.id === pick.lane) ?? b.lanes[0];
  return lane.nodes[pick.step - 2] ?? b.root;
}

const STATE_TEXT: Record<CampusNode['state'], (n: CampusNode) => string> = {
  done: (n) => `construite, ${n.stars} étoiles sur 3`,
  avail: (n) => (n.price === 0 ? 'disponible, offerte' : `disponible, ${n.price} pièces`),
  choice: (n) => `à choisir, ${n.price} pièces`,
  build: () => 'en chantier, à terminer',
  lock: (n) => `verrouillée, ${n.price} pièces`,
  closed: () => 'voie fermée',
};

/** Libellé complet d'un nœud : « Toit solaire, étape 2 sur 3 de Centrale, voie Soleil, à choisir, 80 pièces ». */
export function nodeLabel(b: CampusBuilding, n: CampusNode): string {
  const lane = n.lane ? b.lanes.find((l) => l.id === n.lane) : null;
  return `${n.name}, étape ${n.step} sur 3 de ${b.name}${lane ? `, voie ${lane.label}` : ''}, ${STATE_TEXT[n.state](n)}`;
}
