import { CHAPTERS, chaptersOf } from '@epicademie/content';
import { masteryChest, missingRewards, tierRank, type MasteryChapter, type MasterySubject } from '@epicademie/engine';
import {
  AVAILABLE_HEROES,
  CHEST_RARITIES,
  gradeInfo,
  GRADES,
  subjectLabel,
  SUBJECTS,
  subjectTarget,
  type Chest,
  type Grade,
  type MasteryClaim,
  type MasteryReward,
} from '@epicademie/shared';
import type { Executor, Tx } from '../../db/client.ts';
import type { Random } from '../../core/random.ts';
import { grantChest } from '../inventory/index.ts';
import { disabledSkills } from '../pedagogy/index.ts';
import { profilesRepo } from '../profiles/index.ts';
import { masteryRepo } from './mastery.repo.ts';
import { trainingRepo } from './training.repo.ts';

/**
 * Attribution des paliers de chapitre et de matière (docs/adr/0050). Le serveur est le seul à
 * attribuer : à la fin d'une partie, et en rattrapage (progression relue à la connexion).
 */

interface Player {
  readonly id: string;
  readonly grade?: string | null;
}

/** Chapitres joués (hors notions en maintenance) et matières par classe. */
function catalogue(disabled: ReadonlySet<string>, adult: boolean) {
  const chapters: MasteryChapter[] = CHAPTERS.map((c) => ({
    id: c.id,
    skillIds: c.skills.map((s) => s.id).filter((id) => !disabled.has(id)),
  })).filter((c) => c.skillIds.length > 0);
  const playable = new Set(chapters.map((c) => c.id));
  // Le parcours « Adulte » reprend des chapitres de plusieurs classes : pour les profils adultes seulement.
  const grades: readonly Grade[] = GRADES.filter((g) => g !== 'adulte' || adult);
  const subjects: MasterySubject[] = SUBJECTS.filter((s) => s.available).flatMap((s) =>
    grades.map((grade) => ({
      target: subjectTarget(s.id, grade),
      chapterIds: chaptersOf(s.id, grade).flatMap((c) => (playable.has(c.id) ? [c.id] : [])),
    })),
  );
  return { chapters, subjects };
}

/** Paliers mérités d'après la progression enregistrée et pas encore attribués. */
async function pending(db: Executor, player: Player): Promise<MasteryReward[]> {
  const states = await trainingRepo(db).skillStates(player.id);
  if (states.length === 0) return [];
  const bests = new Map(states.map((s) => [s.skillId, s.best]));
  return missingRewards({
    ...catalogue(new Set(await disabledSkills(db)), player.grade === 'adulte'),
    best: (id) => bests.get(id) ?? 0,
    owned: await masteryRepo(db).rewards(player.id),
  });
}

/** Ce que le coffre récompense : titre du chapitre, ou matière et classe. */
function originOf({ kind, target }: MasteryReward): string {
  if (kind === 'chapitre') return CHAPTERS.find((c) => c.id === target)?.title ?? target;
  const [subject, grade] = target.split(':') as [Parameters<typeof subjectLabel>[0], Grade];
  return `${subjectLabel(subject, grade)} · ${gradeInfo(grade).name}`;
}

/**
 * Attribue les paliers mérités : un coffre chacun, crédité sur-le-champ. À appeler dans une
 * transaction où le profil est verrouillé (deux demandes simultanées ne paient qu'une fois).
 * Renvoie les pièces et rubis distribués.
 */
export async function awardMastery(tx: Tx, random: Random, player: Player): Promise<{ coins: number; rubies: number }> {
  const total = { coins: 0, rubies: 0 };
  const profiles = profilesRepo(tx);
  for (const reward of await pending(tx, player)) {
    const owned = await profiles.heroes(player.id);
    const missing = AVAILABLE_HEROES.filter((h) => !owned.includes(h));
    const rolled = { ...masteryChest(reward.kind, reward.tier, random.float, missing), from: originOf(reward) };
    // Inscrit avant d'être remis : un palier déjà pris ne donne rien.
    if (!(await masteryRepo(tx).insert(player.id, reward, rolled))) continue;
    const chest = await grantChest(tx, player.id, rolled);
    await masteryRepo(tx).setChest(player.id, reward, chest);
    total.coins += chest.coins;
    total.rubies += chest.rubies;
  }
  if (total.coins > 0 || total.rubies > 0) await profiles.credit(player.id, { xp: 0, ...total });
  return total;
}

/** Du moins beau au plus beau : rareté, puis les grands coffres après les autres. */
export const byBeauty = (chests: readonly Chest[]): Chest[] => {
  const rank = (c: Chest) => CHEST_RARITIES.indexOf(c.rarity) * 2 + Number(c.grand === true);
  return chests.toSorted((a, b) => rank(a) - rank(b));
};

/** Paliers à annoncer au joueur (une seule fois), coffres dans l'ordre d'ouverture. */
export async function takeMastery(tx: Tx, profileId: string, at: Date): Promise<MasteryClaim> {
  const taken = await masteryRepo(tx).takeUnshown(profileId, at);
  // Chapitres avant matières, du bronze au plus haut.
  const sorted = taken.toSorted(
    (a, b) => Number(a.kind === 'matiere') - Number(b.kind === 'matiere') || tierRank(a.tier) - tierRank(b.tier),
  );
  return {
    rewards: sorted.map(({ kind, target, tier }) => ({ kind, target, tier })),
    chests: sorted.map((r) => r.chest),
  };
}

/** Y a-t-il un rattrapage à faire ? Lecture seule, sans verrou (cas courant : non). */
export const hasPendingMastery = async (db: Executor, player: Player) => (await pending(db, player)).length > 0;
