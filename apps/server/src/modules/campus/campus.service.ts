import { campusCardView, campusLevel, CAMPUS_BRANCHES, campusPlaces, createRng, type Site } from '@epicademie/content';
import type {
  CampusAnswer,
  CampusAnswerResult,
  CampusCard,
  CampusLevelId,
  CampusNode,
  CampusNodeState,
  CampusNotebookEntry,
  CampusRun,
  CampusState,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import { badRequest, conflict, notFound } from '../../core/errors.ts';
import type { Random } from '../../core/random.ts';
import type { Db, Executor } from '../../db/client.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { campusRepo, type CampusNodeRow, type CampusRunRow } from './campus.repo.ts';

export interface CampusDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly random: Random;
}

/** Branche et projet proposés (une seule branche pour l'instant). */
function mainProject() {
  const branch = CAMPUS_BRANCHES[0];
  const project = branch?.projects[0];
  if (!branch || !project) throw new Error('Campus : aucune branche');
  return { branch, project };
}
const { branch: BRANCH, project: PROJECT } = mainProject();

const isSite = (value: string | null | undefined): value is Site => value === 'mare' || value === 'ruisseau';

/** Cartes d'une campagne en cours : le scénario est tiré de la graine gardée par le serveur. */
function scenarioOf(run: CampusRunRow) {
  const { level } = campusLevel(run.nodeId);
  return { level, scenario: level.generate(run.seed === null ? null : createRng(run.seed)) };
}

function viewOf(run: CampusRunRow, tried: readonly string[]): CampusCard {
  const { level, scenario } = scenarioOf(run);
  const card = scenario.cards[run.cardIndex];
  if (!card) throw new Error('Campus : carte absente');
  return campusCardView(
    card,
    { node: level.id, stage: level.stage, position: run.cardIndex + 1, total: scenario.cards.length },
    tried,
  );
}

/**
 * Campus (docs/adr/0063) : financement de projets avec des pièces et campagnes de recherche. Le serveur est seul à
 * connaître les prix, les prérequis et les bonnes réponses ; il ne crédite jamais rien (ni XP, ni pièces, ni coffre).
 */
export function createCampusService({ db, clock, random }: CampusDeps) {
  async function state(tx: Executor, profileId: string): Promise<CampusState> {
    const profile = await profilesRepo(tx).find(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    const rows = await repo.nodes(profileId);
    const byId = new Map<string, CampusNodeRow>(rows.map((r) => [r.nodeId, r]));
    const nodes: CampusNode[] = PROJECT.levels.map((level, i) => {
      const row = byId.get(level.id);
      const previous = PROJECT.levels[i - 1];
      const open = previous === undefined || byId.get(previous.id)?.state === 'done';
      const status: CampusNodeState = row ? row.state : open ? 'fundable' : 'locked';
      return {
        id: level.id,
        title: level.title,
        stage: level.stage,
        price: level.price,
        state: status,
        unlocks: level.unlocks,
      };
    });
    for (const m of BRANCH.modules)
      nodes.push({ id: m.id, title: m.title, stage: m.stage, price: m.price, state: 'soon', unlocks: m.unlocks });
    const placed = byId.get('n3')?.placed;
    const places = campusPlaces(BRANCH, {
      funded: new Set(rows.map((r) => r.nodeId)),
      done: new Set(rows.filter((r) => r.state === 'done').map((r) => r.nodeId)),
      placed: isSite(placed) ? placed : null,
    });
    return {
      available: await repo.hasPlayed(profileId),
      coins: profile.coins,
      diamonds: profile.diamonds,
      branch: BRANCH.name,
      project: PROJECT.name,
      problem: PROJECT.problem,
      nodes,
      places,
      affordable: nodes.some(
        (n) => n.state === 'fundable' && n.price.kind === 'coins' && profile.coins >= n.price.amount,
      ),
    };
  }

  /** Réponse à la carte en cours ; `'stale'` : campagne ou carte absente du catalogue (elle est alors abandonnée). */
  async function answerIn(
    tx: Executor,
    profileId: string,
    { cardId, choice }: CampusAnswer,
  ): Promise<CampusAnswerResult | 'stale'> {
    if (!(await profilesRepo(tx).findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    const run = await repo.runForUpdate(profileId);
    if (!run) return 'stale';
    const current = (() => {
      try {
        return scenarioOf(run);
      } catch {
        return null;
      }
    })();
    const card = current?.scenario.cards[run.cardIndex];
    if (!current || !card) {
      await repo.endRun(profileId);
      return 'stale';
    }
    const { level, scenario } = current;
    if (card.id !== cardId) throw conflict('Cette carte n’est plus en cours.');
    if (!card.choices.some((c) => c.id === choice)) throw badRequest('Choix inconnu.');
    if (choice !== card.correct) {
      const tried = run.tried.includes(choice) ? run.tried : [...run.tried, choice];
      await repo.setRunCard(profileId, run.cardIndex, tried);
      return { correct: false, consequence: card.consequences[choice] ?? null, card: viewOf(run, tried), done: null };
    }
    if (run.cardIndex + 1 < scenario.cards.length) {
      const next = { ...run, cardIndex: run.cardIndex + 1 };
      await repo.setRunCard(profileId, next.cardIndex, []);
      return { correct: true, consequence: null, card: viewOf(next, []), done: null };
    }
    // Dernière carte : le niveau est terminé. Le panneau est posé à la 1re réussite et ne bouge plus ; le carnet ne
    // garde que la 1re décision de chaque niveau (les rejeux ne l'évincent pas).
    const first = await repo.complete(profileId, level.id, scenario.placed, clock.now());
    if (first) await repo.addNotebook(profileId, level.id, { ...scenario.notebook });
    await repo.endRun(profileId);
    const node = (await repo.nodes(profileId)).find((r) => r.nodeId === level.id);
    return {
      correct: true,
      consequence: null,
      card: null,
      done: { node: level.id, ...level.notebook(scenario.notebook), first, placed: node?.placed ?? null },
    };
  }

  return {
    state: (profileId: string): Promise<CampusState> => state(db, profileId),

    /**
     * Finance un niveau : prérequis, absence de financement antérieur et solde vérifiés, débit conditionnel et
     * ligne de financement dans une seule transaction (deux demandes simultanées : un seul débit).
     */
    fund(profileId: string, nodeId: CampusLevelId): Promise<CampusState> {
      return db.transaction(async (tx) => {
        const profiles = profilesRepo(tx);
        // Le verrou du profil d'abord : les demandes simultanées passent l'une après l'autre.
        if (!(await profiles.findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
        const repo = campusRepo(tx);
        if (!(await repo.hasPlayed(profileId))) throw conflict('Le Campus s’ouvre après ta première partie.');
        const { level, previous } = campusLevel(nodeId);
        const rows = await repo.nodes(profileId);
        if (rows.some((r) => r.nodeId === nodeId)) throw conflict('Ce projet est déjà financé.');
        if (previous !== null && rows.find((r) => r.nodeId === previous)?.state !== 'done')
          throw conflict('Termine d’abord la recherche précédente.');
        if (level.price.kind !== 'coins') throw conflict('Ce projet n’est pas encore en vente.');
        const price = level.price.amount;
        if (!(await profiles.spend(profileId, price))) throw conflict(`Il te faut ${price} pièces.`);
        if (!(await repo.fund(profileId, nodeId))) throw conflict('Ce projet est déjà financé.');
        return state(tx, profileId);
      });
    },

    /** Lance la campagne d'un niveau financé : 1re partie = scénario par défaut, ensuite un nouveau tirage. */
    start(profileId: string, nodeId: CampusLevelId): Promise<CampusRun> {
      return db.transaction(async (tx) => {
        if (!(await profilesRepo(tx).findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
        const repo = campusRepo(tx);
        const row = (await repo.nodes(profileId)).find((r) => r.nodeId === nodeId);
        if (!row) throw conflict('Finance d’abord ce projet.');
        const seed = row.state === 'done' ? random.seed() : null;
        await repo.startRun(profileId, nodeId, seed);
        const run = await repo.runForUpdate(profileId);
        if (!run) throw new Error('Campus : campagne non créée');
        return { card: viewOf(run, []) };
      });
    },

    /**
     * Répond à la carte en cours. Une erreur donne sa conséquence et grise le choix essayé (aucune pénalité, on ne reste
     * jamais bloqué) ; la dernière bonne réponse termine le niveau et écrit le carnet.
     */
    async answer(profileId: string, input: CampusAnswer): Promise<CampusAnswerResult> {
      const result = await db.transaction(async (tx) => answerIn(tx, profileId, input));
      if (result === 'stale') throw conflict('Aucune recherche en cours.');
      return result;
    },

    async notebook(profileId: string): Promise<CampusNotebookEntry[]> {
      const rows = await campusRepo(db).notebook(profileId);
      return rows.map((r) => {
        const { level, project } = campusLevel(r.nodeId);
        return {
          id: r.id,
          createdAt: r.createdAt.toISOString(),
          node: r.nodeId,
          project: project.name,
          stage: level.stage,
          ...level.notebook(r.entryValues),
        };
      });
    },
  };
}

export type CampusService = ReturnType<typeof createCampusService>;
