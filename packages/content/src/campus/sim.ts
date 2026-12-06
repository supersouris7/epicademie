import {
  CAMPUS_PH_DIAMONDS,
  type CampusAnswer,
  type CampusAnswerResult,
  type CampusEquipmentId,
  type CampusNotebookEntry,
  type CampusQuestion,
  type CampusRun,
  type CampusState,
} from '@epicademie/shared';
import {
  campaignFee,
  campusQuestions,
  campusState,
  equipmentDef,
  initialProgress,
  isUnlocked,
  nextCost,
  type ProgressMap,
} from './rules.ts';
import type { CampusQ } from './station.ts';

/** Refus métier du Campus simulé (le serveur répond 409 avec ce message). */
export class CampusConflict extends Error {}

/**
 * Campus simulé en mémoire avec les MÊMES règles que le serveur (`rules.ts`) : pour les tests de l'interface et de
 * bout en bout, où un profil de test n'a pas de pièces. Les règles de validation du serveur restent démontrées par
 * ses propres tests ; ici on ne vérifie que l'interface.
 */
export function createCampusSim(start: { coins: number; diamonds?: number; available?: boolean }) {
  let coins = start.coins;
  let diamonds = start.diamonds ?? 6;
  let progress: Record<CampusEquipmentId, { level: number; tested: boolean; sensor: boolean }> = {
    ...initialProgress(),
  };
  const book: CampusNotebookEntry[] = [];
  let run: { id: CampusEquipmentId; level: number; questions: CampusQ[]; position: number; score: number } | null =
    null;
  let draws = 0;
  let ids = 0;

  const state = (): CampusState => campusState(progress, { coins, diamonds }, start.available ?? true);
  const set = (id: CampusEquipmentId, patch: Partial<ProgressMap[CampusEquipmentId]>) => {
    progress = { ...progress, [id]: { ...progress[id], ...patch } };
  };
  const view = (r: NonNullable<typeof run>): CampusQuestion => {
    const q = r.questions[r.position];
    if (!q) throw new Error('question absente');
    return {
      equipmentId: r.id,
      topic: equipmentDef(r.id).topic,
      level: r.level,
      position: r.position,
      total: r.questions.length,
      text: q.text,
      table: q.table,
      fee: campaignFee(progress[r.id]),
    };
  };

  return {
    coins: () => coins,
    state,
    fund(id: CampusEquipmentId): CampusState {
      const { level, tested } = progress[id];
      const cost = nextCost(id, level);
      if (cost === null) throw new CampusConflict('Niveau maximal (3).');
      if (!isUnlocked(id, progress)) throw new CampusConflict('Cet équipement est encore fermé.');
      if (level > 0 && !tested) throw new CampusConflict('Termine une campagne au niveau actuel pour l’améliorer.');
      if (coins < cost) throw new CampusConflict(`Il te faut ${cost} pièces.`);
      coins -= cost;
      set(id, { level: level + 1, tested: false });
      return state();
    },
    installSensor(): CampusState {
      if (progress.mare.level === 0) throw new CampusConflict('Construis d’abord la Station de la mare.');
      if (progress.mare.sensor) throw new CampusConflict('Le capteur de pH est déjà installé.');
      if (diamonds < CAMPUS_PH_DIAMONDS) throw new CampusConflict(`Il te faut ${CAMPUS_PH_DIAMONDS} diamants.`);
      diamonds -= CAMPUS_PH_DIAMONDS;
      set('mare', { sensor: true });
      return state();
    },
    start(id: CampusEquipmentId): CampusRun {
      const { level, sensor } = progress[id];
      if (level === 0) throw new CampusConflict('Construis d’abord cet équipement.');
      if (coins < campaignFee(progress[id])) throw new CampusConflict('Il te faut 15 pièces.');
      const offset = book.filter((e) => e.equipmentId === id).length;
      const seed = id === 'mare' && offset > 0 ? ++draws + 100 : null;
      run = { id, level, questions: campusQuestions(id, level, { seed, offset, ph: sensor }), position: 0, score: 0 };
      return { question: view(run) };
    },
    answer({ position, answer }: CampusAnswer): CampusAnswerResult {
      const current = run;
      const q = current?.questions[current.position];
      if (!current || !q) throw new CampusConflict('Aucune recherche en cours.');
      if (position !== current.position) throw new CampusConflict('Cette question n’est plus en cours.');
      const correct = answer === q.answer;
      const score = current.score + (correct ? 1 : 0);
      const reply = { correct, expected: q.answer, explanation: q.explanation };
      if (current.position + 1 < current.questions.length) {
        run = { ...current, position: current.position + 1, score };
        return { ...reply, next: view(run), done: null };
      }
      const paid = campaignFee(progress[current.id]);
      if (coins < paid) throw new CampusConflict(`Il te faut ${paid} pièces.`);
      coins -= paid;
      set(current.id, { tested: true });
      book.unshift({
        id: `00000000-0000-4000-8000-${String(++ids).padStart(12, '0')}`,
        createdAt: new Date().toISOString(),
        equipmentId: current.id,
        topic: equipmentDef(current.id).topic,
        level: current.level,
        score,
        total: current.questions.length,
      });
      run = null;
      return { ...reply, next: null, done: { score, total: current.questions.length, paid } };
    },
    notebook: (): CampusNotebookEntry[] => book,
  };
}
