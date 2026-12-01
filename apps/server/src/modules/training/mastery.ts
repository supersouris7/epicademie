import { CHAPTERS, chaptersOf } from '@epicademie/content';
import {
  masteryChest,
  missingRewards,
  tierRank,
  type MasteryChapter,
  type MasteryClass,
  type MasterySubject,
} from '@epicademie/engine';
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
  type MasteryCollect,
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
 * Attribution des paliers de chapitre, de matière et de classe (docs/adr/0050 et 0053). Le serveur est le seul à
 * attribuer (fin de partie, rattrapage à la connexion) ; le joueur récupère d'un toucher (ticket 186).
 */

interface Player {
  readonly id: string;
  readonly grade?: string | null;
}

/** Chapitres joués (hors notions en maintenance), matières par classe et classes. */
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
  // Une matière compte pour sa classe dès qu'elle est disponible et y a un chapitre jouable.
  const classes: MasteryClass[] = grades.map((grade) => ({
    target: grade,
    subjectTargets: subjects.flatMap((s) => (s.target.endsWith(`:${grade}`) && s.chapterIds.length ? [s.target] : [])),
  }));
  return { chapters, subjects, classes };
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

/** Ce que le coffre récompense : titre du chapitre, matière et classe, ou classe entière. */
function originOf({ kind, target }: MasteryReward): string {
  if (kind === 'chapitre') return CHAPTERS.find((c) => c.id === target)?.title ?? target;
  if (kind === 'classe') return `Toutes les matières · ${gradeInfo(target as Grade).name}`;
  const [subject, grade] = target.split(':') as [Parameters<typeof subjectLabel>[0], Grade];
  return `${subjectLabel(subject, grade)} · ${gradeInfo(grade).name}`;
}

/**
 * Marque « gagnés, à récupérer » les paliers mérités : leur coffre est tiré maintenant, remis au toucher
 * du joueur (`collectMastery`). À appeler dans une transaction où le profil est verrouillé (deux demandes
 * simultanées n'inscrivent qu'une fois). Renvoie les paliers nouvellement gagnés.
 */
export async function awardMastery(tx: Tx, random: Random, player: Player): Promise<MasteryReward[]> {
  const won: MasteryReward[] = [];
  const profiles = profilesRepo(tx);
  for (const reward of await pending(tx, player)) {
    const owned = await profiles.heroes(player.id);
    const missing = AVAILABLE_HEROES.filter((h) => !owned.includes(h));
    const rolled = { ...masteryChest(reward.kind, reward.tier, random.float, missing), from: originOf(reward) };
    // Inscrit une seule fois : un palier déjà pris ne donne rien.
    if (await masteryRepo(tx).insert(player.id, reward, rolled)) won.push(reward);
  }
  return won;
}

/** Du moins beau au plus beau : rareté, puis les grands coffres ; les méga coffres en dernier. */
export const byBeauty = (chests: readonly Chest[]): Chest[] => {
  const rank = (c: Chest) =>
    CHEST_RARITIES.indexOf(c.rarity) * 2 + Number(c.grand === true) + Number(c.mega === true) * 100;
  return chests.toSorted((a, b) => rank(a) - rank(b));
};

/**
 * Récupère d'un toucher les coffres (remis et crédités) ou le titre gagnés d'une cible. Une seule fois :
 * ce qui est déjà récupéré ne revient pas. Profil verrouillé pour que deux demandes ne créditent qu'une fois.
 */
export async function collectMastery(tx: Tx, profileId: string, c: MasteryCollect, at: Date): Promise<MasteryClaim> {
  const profile = await profilesRepo(tx).findForUpdate(profileId);
  if (!profile) return { rewards: [], chests: [] };
  const byTier = <T extends MasteryReward>(list: readonly T[]) =>
    list.toSorted((a, b) => tierRank(a.tier) - tierRank(b.tier));
  if (c.what === 'title') {
    const titles = byTier(await masteryRepo(tx).takeTitles(profileId, c.kind, c.target, at));
    // Plusieurs titres d'un coup : seul le plus haut est annoncé.
    return { rewards: titles.slice(-1), chests: [] };
  }
  const taken = byTier(await masteryRepo(tx).takeChests(profileId, c.kind, c.target, at));
  const total = { coins: 0, rubies: 0 };
  const chests: Chest[] = [];
  for (const { chest: rolled, ...reward } of taken) {
    // Un héros obtenu entre-temps devient un doublon.
    const owned = await profilesRepo(tx).heroes(profileId);
    const checked =
      rolled.hero && owned.includes(rolled.hero.id) ? { ...rolled, hero: { ...rolled.hero, duplicate: true } } : rolled;
    const chest = await grantChest(tx, profileId, checked);
    await masteryRepo(tx).setChest(profileId, reward, chest);
    total.coins += chest.coins;
    total.rubies += chest.rubies;
    chests.push(chest);
  }
  if (total.coins > 0 || total.rubies > 0) await profilesRepo(tx).credit(profileId, { xp: 0, ...total });
  return { rewards: taken.map(({ kind, target, tier }) => ({ kind, target, tier })), chests };
}

/** Y a-t-il un rattrapage à faire ? Lecture seule, sans verrou (cas courant : non). */
export const hasPendingMastery = async (db: Executor, player: Player) => (await pending(db, player)).length > 0;
