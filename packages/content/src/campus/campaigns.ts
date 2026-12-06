import type { CampusEquipmentId, CampusQuarterId, CampusTargetId } from '@epicademie/shared';
import { createRng, type Rng } from '../rng.ts';
import { choose, journal, rngOf } from './cards.ts';
import { EQUIPMENT, EVENTS, MONUMENTS, PROJECTS, equipmentDef, quarterDef, type Part } from './catalog.ts';
import { ECO_GENERATORS } from './eco.ts';
import { INFO_GENERATORS } from './info.ts';
import { MATHS_GENERATORS } from './maths.ts';
import type { Campaign, CardDef } from './model.ts';
import { TECH_GENERATORS } from './tech.ts';

type Generator = (rng: Rng | null) => Campaign;

/** Un générateur de campagne par équipement et par niveau (1 à 3). */
export const GENERATORS: Readonly<Record<CampusEquipmentId, readonly Generator[]>> = {
  ...ECO_GENERATORS,
  ...TECH_GENERATORS,
  ...INFO_GENERATORS,
  ...MATHS_GENERATORS,
};

/** Question ajoutée aux campagnes de la Station quand le capteur de pH est installé. */
function phCard(rng: Rng): CardDef {
  return choose(
    rng,
    { id: 'ph', prompt: 'Le capteur de pH indique 5 dans l’eau de la mare. Que peux-tu dire ?' },
    { label: 'L’eau est acide (pH inférieur à 7)' },
    [
      {
        label: 'L’eau est basique (pH supérieur à 7)',
        why: 'Un pH inférieur à 7 indique une eau acide : à 5, les grenouilles pourraient avoir du mal à pondre.',
      },
      {
        label: 'L’eau est neutre (pH égal à 7)',
        why: 'L’eau neutre a un pH de 7 : ici le capteur indique 5, donc plus bas.',
      },
    ],
  );
}

export interface CampaignInput {
  readonly target: CampusTargetId;
  /** Niveau de l'équipement (ignoré pour les autres cibles). */
  readonly level: number;
  /** Graine du scénario ; `null` : scénario par défaut (1re campagne). */
  readonly seed: number | null;
  /** Capteur de pH installé (Station de la mare). */
  readonly ph?: boolean;
}

const lv = (n: number): 1 | 2 | 3 => Math.min(Math.max(Math.round(n), 1), 3) as 1 | 2 | 3;

/** Cartes de plusieurs équipements mêlées (projets, événements, Défis) : ids préfixés, introduction sur la première carte. */
function mix(parts: readonly Part[], rng: Rng | null, intro: string): CardDef[] {
  const pick = rngOf(rng);
  const cards: CardDef[] = [];
  parts.forEach((part, n) => {
    const generator = GENERATORS[part.id][part.level - 1];
    if (!generator) throw new Error(`générateur absent : ${part.id} niveau ${part.level}`);
    const source = generator(rng).cards;
    const indexes = pick
      .shuffle(source.map((_, i) => i))
      .slice(0, part.take)
      .sort((a, b) => a - b);
    for (const i of indexes) {
      const card = source[i];
      if (card)
        cards.push({ ...card, id: `${n}-${card.id}`, intro: card.intro && cards.length > 0 ? null : card.intro });
    }
  });
  const [first, ...rest] = cards;
  if (!first) throw new Error('campagne mixte vide');
  return [
    { ...first, intro: `${intro}${first.intro ? ` ${first.intro}` : ''}` },
    ...rest.map((c) => ({ ...c, intro: null })),
  ];
}

/** Quartier d'une cible de campagne. */
export function quarterOf(target: CampusTargetId): CampusQuarterId {
  const equipment = EQUIPMENT.find((e) => e.id === target);
  if (equipment) return equipment.quarter;
  const monument = MONUMENTS.find((m) => m.id === target);
  if (monument) return monument.quarter;
  const project = PROJECTS.find((p) => p.id === target);
  if (project) return project.quarters[0] ?? 'eco';
  const event = EVENTS.find((e) => e.id === target);
  if (event) return equipmentDef(event.parts[0]?.id ?? 'eco-jardin').quarter;
  throw new Error(`cible inconnue : ${target}`);
}

/** Nom d'une cible (sujet du carnet et titre de la campagne). */
export function targetName(target: CampusTargetId): string {
  return (
    EQUIPMENT.find((e) => e.id === target)?.name ??
    (MONUMENTS.find((m) => m.id === target) &&
      `Défi du quartier : ${MONUMENTS.find((m) => m.id === target)?.name ?? ''}`) ??
    PROJECTS.find((p) => p.id === target)?.name ??
    EVENTS.find((e) => e.id === target)?.name ??
    target
  );
}

/** Équipements d'un Défi de quartier : les trois, niveau 3, deux cartes chacun (6 cartes). */
const defiParts = (quarter: CampusQuarterId): Part[] =>
  quarterDef(quarter).equipment.map((id) => ({ id, level: 3, take: 2 }));

/** Campagne complète d'une cible : cartes et phrase du carnet. Fonction pure : même entrée, mêmes cartes. */
export function buildCampaign({ target, level, seed, ph = false }: CampaignInput): Campaign {
  const rng = seed === null ? null : createRng(seed);
  const equipment = EQUIPMENT.find((e) => e.id === target);
  if (equipment) {
    const generator = GENERATORS[equipment.id][lv(level) - 1];
    if (!generator) throw new Error(`générateur absent : ${target} niveau ${level}`);
    const campaign = generator(rng);
    if (equipment.id === 'eco-mare' && ph) return { ...campaign, cards: [...campaign.cards, phCard(rngOf(rng))] };
    return campaign;
  }
  const monument = MONUMENTS.find((m) => m.id === target);
  if (monument) {
    const quarter = quarterDef(monument.quarter);
    return {
      cards: mix(
        defiParts(monument.quarter),
        rng,
        `Défi du quartier ${quarter.name} : ${quarter.referent.name} t’attend avec des cartes des trois bâtiments.`,
      ),
      journal: journal(
        `J’ai relevé le Défi du quartier ${quarter.name}.`,
        `Je me suis appuyé sur ce que j’ai appris avec les trois bâtiments du quartier.`,
      ),
    };
  }
  const project = PROJECTS.find((p) => p.id === target);
  if (project)
    return {
      cards: mix(project.parts, rng, project.intro),
      journal: journal(
        `J’ai mené le projet « ${project.name} » à bien.`,
        'Je me suis appuyé sur ce que j’ai appris dans deux quartiers.',
      ),
    };
  const event = EVENTS.find((e) => e.id === target);
  if (event)
    return {
      cards: mix(event.parts, rng, event.intro),
      journal: journal(
        `J’ai réglé l’événement « ${event.name} ».`,
        'Je me suis appuyé sur mes recherches des quartiers concernés.',
      ),
    };
  throw new Error(`cible inconnue : ${target}`);
}
