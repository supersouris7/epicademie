import type { Page, Route } from '@playwright/test';
import {
  CAMPUS_BRANCHES,
  campusCardView,
  campusLevel,
  campusPlaces,
  createRng,
  type Scenario,
  type Site,
} from '../packages/content/src/index.ts';
import {
  CampusAnswerResultSchema,
  CampusNotebookSchema,
  CampusRunSchema,
  CampusStateSchema,
  type CampusLevelId,
  type CampusNodeState,
  type CampusNotebookEntry,
  type CampusState,
} from '../packages/shared/src/index.ts';

/**
 * Faux serveur du Campus pour les parcours de bout en bout : un profil de test n'a pas de pièces (il n'en gagne qu'en
 * jouant des jours) et la base est en mémoire. Les réponses reprennent les VRAIS contenus (cartes, prix, textes du carnet)
 * du paquet de contenu et sont vérifiées par les schémas du contrat ; la logique du serveur (achat atomique, validation,
 * isolation) est démontrée par ses propres tests.
 */
export interface CampusStub {
  /** Solde du faux serveur (débité par les financements). */
  readonly coins: () => number;
}

const BRANCH = CAMPUS_BRANCHES[0];
const PROJECT = BRANCH?.projects[0];

export async function stubCampus(page: Page, options: { coins: number; available?: boolean }): Promise<CampusStub> {
  if (!BRANCH || !PROJECT) throw new Error('Campus : aucune branche');
  let coins = options.coins;
  const funded = new Set<CampusLevelId>();
  const done = new Set<CampusLevelId>();
  let placed: Site | null = null;
  let seedCounter = 100;
  const notebook: CampusNotebookEntry[] = [];
  let run: { node: CampusLevelId; scenario: Scenario; index: number; tried: string[] } | null = null;

  const state = (): CampusState => {
    const nodes = PROJECT.levels.map((level, i) => {
      const previous = PROJECT.levels[i - 1];
      const status: CampusNodeState = done.has(level.id)
        ? 'done'
        : funded.has(level.id)
          ? 'funded'
          : !previous || done.has(previous.id)
            ? 'fundable'
            : 'locked';
      return {
        id: level.id,
        title: level.title,
        stage: level.stage,
        price: level.price,
        state: status,
        unlocks: level.unlocks,
      };
    });
    const module = BRANCH.modules[0];
    if (module)
      nodes.push({
        id: module.id,
        title: module.title,
        stage: module.stage,
        price: module.price,
        state: 'soon',
        unlocks: module.unlocks,
      });
    return CampusStateSchema.parse({
      available: options.available ?? true,
      coins,
      diamonds: 2,
      branch: BRANCH.name,
      project: PROJECT.name,
      problem: PROJECT.problem,
      nodes,
      places: campusPlaces(BRANCH, { funded: new Set([...funded, ...done]), done, placed }),
      affordable: nodes.some((n) => n.state === 'fundable' && n.price.kind === 'coins' && coins >= n.price.amount),
    });
  };

  const view = (current: NonNullable<typeof run>) => {
    const { level } = campusLevel(current.node);
    const card = current.scenario.cards[current.index];
    if (!card) throw new Error('carte absente');
    return campusCardView(
      card,
      { node: level.id, stage: level.stage, position: current.index + 1, total: current.scenario.cards.length },
      current.tried,
    );
  };

  const json = (route: Route, body: unknown, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const conflict = (route: Route, error: string) => json(route, { code: 'CONFLICT', error }, 409);

  await page.route(/\/api\/v1\/profiles\/[^/]+\/campus(\/.*)?$/, async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^.*\/campus/, '');
    const body = (request.postDataJSON() ?? {}) as Record<string, string>;
    if (request.method() === 'GET' && path === '') return json(route, state());
    if (request.method() === 'GET' && path === '/notebook') return json(route, CampusNotebookSchema.parse(notebook));
    const id = body.nodeId as CampusLevelId;
    if (path === '/fund') {
      const node = state().nodes.find((n) => n.id === id);
      if (node?.state !== 'fundable') return conflict(route, 'Ce projet est déjà financé.');
      if (coins < node.price.amount) return conflict(route, `Il te faut ${node.price.amount} pièces.`);
      coins -= node.price.amount;
      funded.add(id);
      return json(route, state());
    }
    if (path === '/run') {
      if (!funded.has(id) && !done.has(id)) return conflict(route, 'Finance d’abord ce projet.');
      const { level } = campusLevel(id);
      // 1re partie : scénario par défaut ; rejeu : un nouveau tirage.
      const scenario = level.generate(done.has(id) ? createRng(++seedCounter) : null);
      run = { node: id, scenario, index: 0, tried: [] };
      return json(route, CampusRunSchema.parse({ card: view(run) }));
    }
    if (path === '/run/answer') {
      const current = run;
      const card = current?.scenario.cards[current.index];
      if (!current || !card || card.id !== body.cardId) return conflict(route, 'Cette carte n’est plus en cours.');
      if (body.choice !== card.correct) {
        current.tried = [...new Set([...current.tried, body.choice ?? ''])];
        return json(
          route,
          CampusAnswerResultSchema.parse({
            correct: false,
            consequence: card.consequences[body.choice ?? ''] ?? null,
            card: view(current),
            done: null,
          }),
        );
      }
      if (current.index + 1 < current.scenario.cards.length) {
        run = { ...current, index: current.index + 1, tried: [] };
        return json(
          route,
          CampusAnswerResultSchema.parse({ correct: true, consequence: null, card: view(run), done: null }),
        );
      }
      const { level, project } = campusLevel(current.node);
      const first = !done.has(level.id);
      done.add(level.id);
      if (first && current.scenario.placed) placed = current.scenario.placed;
      const text = level.notebook(current.scenario.notebook);
      notebook.unshift({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        node: level.id,
        project: project.name,
        stage: level.stage,
        ...text,
      });
      run = null;
      return json(
        route,
        CampusAnswerResultSchema.parse({
          correct: true,
          consequence: null,
          card: null,
          done: { node: level.id, ...text, first, placed: level.id === 'n3' ? placed : null },
        }),
      );
    }
    return route.fallback();
  });

  return { coins: () => coins };
}
