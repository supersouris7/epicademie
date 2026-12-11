import type { CampusBuilding, CampusLaneId } from '@epicademie/shared';

export interface HouseLook {
  /** 0 : terrain à bâtir. */
  readonly level: 0 | 1 | 2 | 3;
  readonly color: string;
  readonly roof: 'dome' | 'peak';
  readonly icon: string;
}

/** Aspect du bâtiment à un niveau donné : étape commune (dôme, couleur du bâtiment), puis couleur, toit et enseigne de la voie. */
export function lookAt(b: CampusBuilding, level: number, lane: CampusLaneId | null): HouseLook {
  const l = Math.max(0, Math.min(3, level)) as HouseLook['level'];
  if (l === 0) return { level: 0, color: b.color, roof: 'dome', icon: '?' };
  const def = lane ? b.lanes.find((x) => x.id === lane) : undefined;
  if (l === 1 || !def) return { level: 1, color: b.color, roof: 'dome', icon: b.root.icon };
  return { level: l, color: def.color, roof: def.roof, icon: def.nodes[l - 2]?.icon ?? b.root.icon };
}
