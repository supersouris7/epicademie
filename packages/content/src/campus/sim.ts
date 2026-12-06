import {
  type CampusAnswer,
  type CampusAnswerResult,
  type CampusDecorAction,
  type CampusEquipmentId,
  type CampusEventId,
  type CampusNotebookEntry,
  type CampusRun,
  type CampusState,
  type CampusTargetId,
} from '@epicademie/shared';
import { buildCampaign, targetName } from './campaigns.ts';
import { DECOR, EVENTS, MONUMENTS } from './catalog.ts';
import {
  cardView,
  campusState,
  CampusRefusal,
  checkDecorBuy,
  checkFund,
  checkRun,
  checkSensor,
  complete,
  initialData,
  isFirstRun,
  placeDecor,
  step,
  type CampusData,
  type RunState,
} from './rules.ts';

/** Refus métier du Campus simulé (le serveur répond 409 avec ce message). */
export { CampusRefusal as CampusConflict };

/**
 * Campus simulé en mémoire avec les MÊMES règles que le serveur (`rules.ts`) : pour les tests de l'interface et de
 * bout en bout, où un profil de test n'a pas de pièces. Les règles de validation du serveur restent démontrées par
 * ses propres tests ; ici on ne vérifie que l'interface.
 */
export function createCampusSim(start: { coins: number; diamonds?: number; available?: boolean }) {
  let coins = start.coins;
  let diamonds = start.diamonds ?? 6;
  let data: CampusData = initialData();
  const book: CampusNotebookEntry[] = [];
  let run: RunState | null = null;
  let draws = 0;
  let ids = 0;

  const state = (): CampusState => campusState(data, { coins, diamonds }, start.available ?? true);
  const setUnlock = (id: string, st: 'built' | 'done' | 'open' | 'ignored', stars = 0) => {
    data = {
      ...data,
      unlocks: { ...data.unlocks, [id]: { state: st, stars: Math.max(stars, data.unlocks[id]?.stars ?? 0) } },
    };
  };
  const cards = (r: RunState) => buildCampaign({ target: r.target, level: r.level, seed: r.seed, ph: r.ph }).cards;
  const view = (r: RunState) => {
    const list = cards(r);
    const card = list[r.position];
    if (!card) throw new Error('carte absente');
    return cardView(card, r, r.position, list.length);
  };

  return {
    coins: () => coins,
    state,
    fund(id: CampusEquipmentId | (typeof MONUMENTS)[number]['id']): CampusState {
      const cost = checkFund(data, coins, id);
      coins -= cost;
      if (MONUMENTS.some((m) => m.id === id)) setUnlock(id, 'built');
      else {
        const e = data.equipment[id as CampusEquipmentId];
        data = { ...data, equipment: { ...data.equipment, [id]: { ...e, level: e.level + 1, tested: false } } };
      }
      return state();
    },
    installSensor(): CampusState {
      diamonds -= checkSensor(data, diamonds);
      data = { ...data, sensor: true };
      return state();
    },
    start(target: CampusTargetId): CampusRun {
      const level = checkRun(data, target);
      const seed = isFirstRun(data, target, level) ? null : ++draws + 100;
      run = { target, level, seed, ph: data.sensor, position: 0, score: 0, errors: 0, missed: false };
      return { card: view(run) };
    },
    answer({ position, choice }: CampusAnswer): CampusAnswerResult {
      if (!run) throw new CampusRefusal('Aucune campagne en cours.');
      const list = cards(run);
      const result = step(run, list, position, choice);
      if (!result.correct) {
        run = result.run;
        return { correct: false, message: result.message, scene: result.scene, next: null, done: null };
      }
      if (!result.finished) {
        run = result.run;
        return { correct: true, message: result.message, scene: null, next: view(run), done: null };
      }
      const finished = result.run;
      const { journal } = buildCampaign({
        target: finished.target,
        level: finished.level,
        seed: finished.seed,
        ph: finished.ph,
      });
      const done = complete(data, finished);
      if (done.equipment) {
        const e = data.equipment[done.equipment.id];
        const stars = [...e.stars] as [number, number, number];
        stars[done.equipment.level - 1] = done.equipment.stars;
        data = {
          ...data,
          equipment: {
            ...data.equipment,
            [done.equipment.id]: { ...e, stars, tested: e.level === done.equipment.level ? true : e.tested },
          },
        };
      }
      if (done.unlock) setUnlock(done.unlock.id, 'done', done.unlock.stars);
      if (done.reward) data = { ...data, decor: { ...data.decor, [done.reward]: null } };
      if (done.event) setUnlock(done.event, 'open');
      data = { ...data, campaigns: done.campaigns };
      book.unshift({
        id: `00000000-0000-4000-8000-${String(++ids).padStart(12, '0')}`,
        createdAt: new Date().toISOString(),
        targetId: finished.target,
        topic: targetName(finished.target),
        level: finished.level,
        score: finished.score,
        total: list.length,
        stars: done.stars,
        journal,
      });
      run = null;
      const event = done.event ? EVENTS.find((e) => e.id === done.event) : undefined;
      return {
        correct: true,
        message: result.message,
        scene: null,
        next: null,
        done: {
          score: finished.score,
          total: list.length,
          errors: finished.errors,
          stars: done.stars,
          journal,
          reward: done.reward ? (DECOR.find((d) => d.id === done.reward)?.name ?? null) : null,
          event: event ? { id: event.id, name: event.name, intro: event.intro } : null,
        },
      };
    },
    ignore(eventId: CampusEventId): CampusState {
      if (data.unlocks[eventId]?.state !== 'open') throw new CampusRefusal('Cet événement n’est pas en cours.');
      setUnlock(eventId, 'ignored');
      return state();
    },
    decor(action: CampusDecorAction): CampusState {
      if (action.action === 'buy') {
        coins -= checkDecorBuy(data, coins, action.decorId);
        data = { ...data, decor: { ...data.decor, [action.decorId]: null } };
      } else data = { ...data, decor: placeDecor(data, action.decorId, action.slot) };
      return state();
    },
    notebook: (): CampusNotebookEntry[] => book,
  };
}
