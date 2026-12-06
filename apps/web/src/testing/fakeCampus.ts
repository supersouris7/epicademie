import type {
  CampusCard,
  CampusLevelId,
  CampusNode,
  CampusNotebookEntry,
  CampusPlace,
  CampusState,
  api,
} from '@epicademie/shared';

/** Réglages du faux Campus (par défaut : pas encore ouvert, comme un joueur qui n'a pas fini de partie). */
export interface FakeCampusOptions {
  readonly available?: boolean;
  readonly coins?: number;
  readonly funded?: readonly CampusLevelId[];
  readonly done?: readonly CampusLevelId[];
}

type Handler = (call: { params: Record<string, string>; body: unknown }) => unknown;
type FakeFail = new (status: number, code: string, message: string) => Error;

const LEVELS = [
  {
    id: 'n1',
    title: 'Construire la station de la mare',
    stage: 'Observer',
    price: 50,
    element: 'cabane',
    place: 'mare',
  },
  {
    id: 'n2',
    title: 'Ajouter un poste au ruisseau',
    stage: 'Comparer',
    price: 120,
    element: 'poste',
    place: 'ruisseau',
  },
  {
    id: 'n3',
    title: 'Installer le panneau d’observation',
    stage: 'Vérifier',
    price: 200,
    element: 'panneau',
    place: 'ruisseau',
  },
] as const;

/** Deux cartes par campagne : la 1re se gagne avec « a », la 2e avec « b » ; « b » puis « a » donne une conséquence. */
const cardOf = (node: CampusLevelId, index: number, tried: string[]): CampusCard => ({
  id: `c${index + 1}`,
  node,
  stage: LEVELS.find((l) => l.id === node)?.stage ?? '',
  kind: 'tri',
  position: index + 1,
  total: 2,
  intro: index === 0 ? 'Ton premier relevé, au printemps.' : null,
  table: {
    caption: 'Relevé',
    headers: ['Animal', 'Nombre'],
    rows: [
      ['Libellules', '5'],
      ['Canards', '4'],
    ],
  },
  prompt:
    index === 0 ? 'Observé ou supposé ? « J’ai vu 5 libellules. »' : 'Observé ou supposé ? « Il y a des poissons. »',
  terms: index === 0 ? [{ word: 'relevé', definition: 'ce qu’on note pendant une observation.' }] : [],
  choices: [
    { id: 'a', label: index === 0 ? 'Observé' : 'Supposé' },
    { id: 'b', label: index === 0 ? 'Supposé' : 'Observé' },
  ],
  tried,
});

/** Le Campus du faux serveur : l'état de départ vient des réglages, les financements et les campagnes évoluent. */
export function campusHandlers(options: FakeCampusOptions, Fail: FakeFail): Partial<Record<keyof typeof api, Handler>> {
  let coins = options.coins ?? 0;
  const funded = new Set<CampusLevelId>([...(options.funded ?? []), ...(options.done ?? [])]);
  const done = new Set<CampusLevelId>(options.done ?? []);
  const notebook: CampusNotebookEntry[] = [];
  let run: { node: CampusLevelId; index: number; tried: string[] } | null = null;

  const state = (): CampusState => {
    const nodes: CampusNode[] = LEVELS.map((l, i) => ({
      id: l.id,
      title: l.title,
      stage: l.stage,
      price: { kind: 'coins', amount: l.price },
      state: done.has(l.id)
        ? 'done'
        : funded.has(l.id)
          ? 'funded'
          : i === 0 || done.has(LEVELS[i - 1]?.id ?? 'n1')
            ? 'fundable'
            : 'locked',
      unlocks: `Débloque la campagne « ${l.stage} ».`,
    }));
    nodes.push({
      id: 'ph',
      title: 'Capteur de pH',
      stage: 'Analyse de l’eau',
      price: { kind: 'diamonds', amount: 3 },
      state: 'soon',
      unlocks: 'La branche « Analyse de l’eau ».',
    });
    const places: CampusPlace[] = (
      [
        ['mare', 'Mare', false],
        ['ruisseau', 'Ruisseau', false],
        ['labo', 'Labo', true],
        ['serre', 'Serre', true],
      ] as const
    ).map(([id, name, locked]) => {
      const elements = LEVELS.filter((l) => l.place === id && (l.id === 'n3' ? done.has(l.id) : funded.has(l.id))).map(
        (l) => l.element,
      );
      const status = locked
        ? 'Verrouillé'
        : elements.includes('panneau')
          ? 'Panneau installé'
          : elements.includes('poste')
            ? 'Poste construit'
            : elements.includes('cabane')
              ? 'Station construite'
              : 'Libre';
      return { id, name, locked, status, elements };
    });
    return {
      available: options.available ?? false,
      coins,
      diamonds: 2,
      branch: 'Écologie',
      project: 'Station de la mare',
      problem:
        'Le campus veut installer un panneau pour observer les animaux. Mare ou ruisseau : où les visiteurs en verront-ils le plus ?',
      nodes,
      places,
      affordable: nodes.some((n) => n.state === 'fundable' && n.price.kind === 'coins' && coins >= n.price.amount),
    };
  };

  return {
    campus: state,
    campusFund: ({ body }) => {
      const id = (body as { nodeId: CampusLevelId }).nodeId;
      const node = state().nodes.find((n) => n.id === id);
      if (node?.state !== 'fundable') throw new Fail(409, 'CONFLICT', 'Ce projet est déjà financé.');
      if (coins < node.price.amount) throw new Fail(409, 'CONFLICT', `Il te faut ${node.price.amount} pièces.`);
      coins -= node.price.amount;
      funded.add(id);
      return state();
    },
    campusStart: ({ body }) => {
      const node = (body as { nodeId: CampusLevelId }).nodeId;
      if (!funded.has(node)) throw new Fail(409, 'CONFLICT', 'Finance d’abord ce projet.');
      run = { node, index: 0, tried: [] };
      return { card: cardOf(node, 0, []) };
    },
    campusAnswer: ({ body }) => {
      const { cardId, choice } = body as { cardId: string; choice: string };
      if (!run || cardId !== `c${run.index + 1}`) throw new Fail(409, 'CONFLICT', 'Aucune recherche en cours.');
      const right = 'a';
      if (choice !== right) {
        run.tried = [...run.tried, choice];
        return {
          correct: false,
          consequence: 'Le panneau afficherait une idée comme un fait.',
          card: cardOf(run.node, run.index, run.tried),
          done: null,
        };
      }
      if (run.index === 0) {
        run = { ...run, index: 1, tried: [] };
        return { correct: true, consequence: null, card: cardOf(run.node, 1, []), done: null };
      }
      const node = run.node;
      const first = !done.has(node);
      done.add(node);
      run = null;
      const entry = {
        id: crypto.randomUUID(),
        createdAt: '2026-12-06T10:00:00.000Z',
        node,
        project: 'Station de la mare',
        stage: LEVELS.find((l) => l.id === node)?.stage ?? '',
        decision: 'comparer la mare au ruisseau avant de poser le panneau.',
        basis: 'mon relevé de la mare (12 animaux en 30 minutes).',
      };
      notebook.unshift(entry);
      return {
        correct: true,
        consequence: null,
        card: null,
        done: { node, decision: entry.decision, basis: entry.basis, first, placed: node === 'n3' ? 'ruisseau' : null },
      };
    },
    campusNotebook: () => notebook,
  };
}
