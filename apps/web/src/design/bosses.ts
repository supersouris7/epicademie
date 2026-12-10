import type { Chapter } from '@epicademie/content';
import { assetSrc, BOSS_FACE, type BossExpression, type PiBotHead, type SorcierPose } from './assets.ts';
import type { BossMedal } from '@epicademie/shared';

/** Un boss par matière, le même pour tous ses chapitres et toutes les classes (docs/SPEC.md §6.2 bis). */
export interface BossIdentity {
  readonly id: string;
  readonly name: string;
  /** Mobs envoyés par ce boss (identifiants de bosses/minions). */
  readonly mobs: readonly string[];
  /** Couleurs du décor de remplacement tant que l'arène n'est pas livrée. */
  readonly sky: readonly [string, string];
}

/** Le Sorcier π : boss unique de tous les chapitres (refonte des personnages du 20/11/2026). */
const SORCIER: BossIdentity = {
  id: 'sorcier-pi',
  name: 'Sorcier π',
  mobs: ['pi-bot'],
  sky: ['#3b1d6e', '#8a5cd6'],
};

/** Docteur Plasma : le savant fou de la physique-chimie, avec sa fiole Glouglou (poses de combat). */
const SAVANT: BossIdentity = {
  id: 'savant',
  name: 'Docteur Plasma',
  mobs: ['fiole'],
  sky: ['#1d4f6e', '#5cc4d6'],
};

/**
 * Boss de chaque matière (décision du 21/11/2026) : le Sorcier π et son π-bot seulement en maths.
 * Les autres matières ont leur boss et leur mob, affichés en cadre provisoire tant que leurs
 * planches ne sont pas livrées (noms à changer librement).
 */
const boss = (id: string, name: string, mob: string, sky: readonly [string, string]): BossIdentity => ({
  id,
  name,
  mobs: [mob],
  sky,
});
export const SUBJECT_BOSSES: Record<string, BossIdentity> = {
  maths: SORCIER,
  francais: boss('comtesse-virgule', 'Comtesse Virgule', 'point-final', ['#6e1d4f', '#d65cae']),
  anglais: boss('lord-blabla', 'Lord Blablabla', 'pipelette', ['#1d3b6e', '#5c8ad6']),
  espagnol: boss('senor-siesta', 'Señor Siesta', 'chili-bot', ['#6e1d1d', '#d6875c']),
  sciences: SAVANT,
  geographie: boss('capitaine-boussole', 'Capitaine Boussole-Folle', 'globule-perdu', ['#1d6e3b', '#7ed65c']),
  histoire: boss('chronos-grognon', 'Chronos le Grognon', 'sablier-fou', ['#5a3b1d', '#d6b35c']),
};

export const bossOfSubject = (subject: string): BossIdentity => SUBJECT_BOSSES[subject] ?? SORCIER;
export const bossOf = (chapter: Pick<Chapter, 'subject'>) => bossOfSubject(chapter.subject);

/** Tête du boss pour une expression (identifiant d'asset) ; le portrait si elle n'est pas livrée
 * (et le cadre provisoire, via `characterSrc`, si le boss n'est pas encore dessiné). */
export function bossHeadId(bossId: string, expression: BossExpression): string {
  const id = `bosses-${bossId}-head-${BOSS_FACE[expression]}`;
  return assetSrc(id) ? id : `bosses-${bossId}-portrait`;
}

/** Pose fixe du boss (identifiant d'asset). */
export const bossPoseId = (bossId: string, pose: SorcierPose) => `bosses-${bossId}-pose-${pose}`;

/** Expression du boss selon les vies qui lui restent (3 : menaçant, 2 : inquiet, 1 : furieux, en rage). */
export const bossMood = (lives: number): BossExpression =>
  lives >= 3 ? 'menace' : lives === 2 ? 'inquiet' : lives === 1 ? 'furieux' : 'ko';

/** Mob affiché pour la question n°`turn` (cosmétique). */
export const mobOf = (boss: BossIdentity, turn: number) => boss.mobs[turn % boss.mobs.length] ?? 'pi-bot';

const MOB_NAMES: Record<string, string> = {
  'pi-bot': 'π-bot',
  pipelette: 'Pipelette',
  'chili-bot': 'Chili-bot',
  fiole: 'Glouglou',
  'globule-perdu': 'Globule Perdu',
  'sablier-fou': 'Sablier Fou',
};

/** Nom affiché d'un mob. */
export const mobName = (mob: string) => MOB_NAMES[mob] ?? mob.charAt(0).toUpperCase() + mob.slice(1).replace(/-/g, ' ');

/** Tête d'un mob avec une expression (si elle est livrée), sinon son image entière. */
export function mobHeadId(mob: string, face: PiBotHead): string {
  const id = `bosses-minions-${mob}-head-${face}`;
  return assetSrc(id) ? id : `bosses-minions-${mob}`;
}

/** Icône de chaque médaille de boss (le diamant est la gemme). */
export const BOSS_MEDAL_ICONS: Record<BossMedal, string> = {
  bronze: 'rewards-medals-bronze',
  argent: 'rewards-medals-argent',
  or: 'rewards-medals-or',
  diamant: 'rewards-medals-diamant',
};
