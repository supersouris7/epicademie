import { CHAPTERS, chaptersOf } from '@epicademie/content';
import {
  masteryChests,
  missingRewards,
  tierRank,
  type MasteryChapter,
  type MasteryClass,
  type MasterySubject,
} from '@epicademie/engine';
import {
  AVAILABLE_HEROES,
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
  // Notions de la classe : celles des chapitres jouables de ses matières disponibles (docs/adr/0058).
  const skillsOf = new Map(chapters.map((c) => [c.id, c.skillIds] as const));
  const classes: MasteryClass[] = grades.map((grade) => ({
    target: grade,
    skillIds: [
      ...new Set(
        subjects
          .filter((s) => s.target.endsWith(`:${grade}`))
          .flatMap((s) => s.chapterIds.flatMap((id) => skillsOf.get(id) ?? [])),
      ),
    ],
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
    const origin = originOf(reward);
    const rolled = masteryChests(reward.kind, reward.tier, random.float, missing).map((c) => ({ ...c, from: origin }));
    // Inscrit une seule fois : un palier déjà pris ne donne rien.
    if (await masteryRepo(tx).insert(player.id, reward, rolled)) won.push(reward);
  }
  return won;
}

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
  const total = { coins: 0, diamonds: 0 };
  const chests: Chest[] = [];
  for (const { chests: rolled, ...reward } of taken) {
    const granted: Chest[] = [];
    for (const chest of rolled) {
      // Un héros obtenu entre-temps devient un doublon.
      const owned = await profilesRepo(tx).heroes(profileId);
      const checked =
        chest.hero && owned.includes(chest.hero.id) ? { ...chest, hero: { ...chest.hero, duplicate: true } } : chest;
      const given = await grantChest(tx, profileId, checked);
      total.coins += given.coins;
      total.diamonds += given.diamonds;
      granted.push(given);
    }
    await masteryRepo(tx).setChest(profileId, reward, granted);
    chests.push(...granted);
  }
  if (total.coins > 0 || total.diamonds > 0) await profilesRepo(tx).credit(profileId, { xp: 0, ...total });
  return { rewards: taken.map(({ kind, target, tier }) => ({ kind, target, tier })), chests };
}

/** Y a-t-il un rattrapage à faire ? Lecture seule, sans verrou (cas courant : non). */
export const hasPendingMastery = async (db: Executor, player: Player) => (await pending(db, player)).length > 0;
