import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notionObjets } from './objets-6e-kit.ts';
import { choisir, ecrire, relier, retenir, type Cas, type Mot } from './terre-6e-kit.ts';
import { document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Représenter un objet technique : croquis, schéma, maquette (6e) ———

export type Representation = 'croquis' | 'schéma' | 'maquette';
export const REPRESENTATIONS: readonly Representation[] = ['croquis', 'schéma', 'maquette'];

const NOMMEE: Readonly<Record<Representation, string>> = {
  croquis: 'un croquis',
  schéma: 'un schéma',
  maquette: 'une maquette',
};

const ROLE: Readonly<Record<Representation, string>> = {
  croquis: 'Un croquis montre ce que l’on observe, dessiné à main levée.',
  schéma: 'Un schéma montre le fonctionnement, en allant à l’essentiel.',
  maquette: 'Une maquette est un modèle en volume, que l’on peut manipuler.',
};

const OBJETS = ['une trottinette', 'une lampe de poche', 'un portail', 'une brouette', 'un moulin à vent'] as const;

const BUTS: Readonly<Record<Representation, readonly ((objet: string) => string)[]>> = {
  croquis: [
    (o) => `Tu veux dessiner vite, à la main, la forme visible d’${o}.`,
    (o) => `Tu observes ${o} et tu veux noter sur papier ce que tu vois.`,
  ],
  schéma: [
    (o) => `Tu veux expliquer sur papier comment fonctionne ${o}.`,
    (o) => `Tu veux montrer par un dessin simplifié comment les parties d’${o} agissent ensemble.`,
  ],
  maquette: [
    (o) => `Tu veux fabriquer un petit modèle d’${o} pour essayer ton idée.`,
    (o) => `Tu veux tourner autour d’un modèle en volume d’${o}.`,
  ],
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const juste = rng.pick(REPRESENTATIONS);
  const but = rng.pick(BUTS[juste])(rng.pick(OBJETS));
  return choisir(rng, {
    q: `${but} Que choisis-tu ?`,
    bon: NOMMEE[juste],
    faux: REPRESENTATIONS.filter((r) => r !== juste).map((r): Faux => [NOMMEE[r], ROLE[r]]),
    indice: 'Demande-toi : montrer l’aspect, le fonctionnement ou un volume ?',
    pourquoi: ['Repère ce que tu veux montrer.', `Retiens ce repère : ${ROLE[juste]}`],
  });
};

export const DESCRIPTIONS: Readonly<Record<Representation, readonly string[]>> = {
  croquis: [
    'dessin fait à main levée de ce que l’on observe',
    'dessin rapide sans règle de l’aspect d’un objet',
    'représentation à main levée des éléments visibles',
  ],
  schéma: [
    'dessin simplifié qui explique le fonctionnement',
    'représentation réduite à l’essentiel et souvent faite de symboles',
    'dessin avec des flèches qui montre comment l’objet agit',
  ],
  maquette: [
    'modèle en volume souvent plus petit que l’objet',
    'objet à manipuler qui matérialise une solution',
    'construction en carton qui reproduit l’objet en volume',
  ],
};

const niveau2 = (rng: Rng): QuestionDraft =>
  relier(
    rng,
    REPRESENTATIONS.map((r) => [rng.pick(DESCRIPTIONS[r]), NOMMEE[r]] as const),
    3,
    'Associe chaque description à sa représentation',
    'Commence par celle qui n’est pas un dessin.',
  );

const ecritureDe: Readonly<Record<Representation, readonly string[]>> = {
  croquis: ['croquis', 'croquis à main levée'],
  schéma: ['schéma', 'schémas'],
  maquette: ['maquette', 'maquettes', 'modèle réduit'],
};

const nommer = (q: string, juste: Representation): Mot => ({
  q,
  mots: ecritureDe[juste],
  articles: ['un', 'une', 'le', 'la'],
  faux: REPRESENTATIONS.filter((r) => r !== juste).map((r): Faux => [r, ROLE[r]]),
  indice: 'Demande-toi : aspect visible, fonctionnement ou modèle en volume ?',
  pourquoi: ['Repère ce que cette représentation montre.', `Retiens ce repère : ${ROLE[juste]}`],
});

const MOTS: readonly Mot[] = REPRESENTATIONS.flatMap((r) =>
  DESCRIPTIONS[r].map((d) => nommer(`Écris le nom de cette représentation : ${d}.`, r)),
);

const niveau3 = (rng: Rng): QuestionDraft => ecrire(rng.pick(MOTS));

const PIEGES: readonly Mot[] = [
  nommer(
    'Une élève dessine à la main sa gourde telle qu’elle la voit, avec des couleurs. Écris le nom de ce dessin.',
    'croquis',
  ),
  nommer(
    'Un élève trace des rectangles et des flèches pour expliquer comment l’énergie arrive à l’ampoule. Écris le nom de ce dessin.',
    'schéma',
  ),
  nommer(
    'Avant de construire un pont, un groupe en fabrique une petite version en carton. Écris le nom de cette version.',
    'maquette',
  ),
  nommer('Un dessin n’utilise aucun symbole officiel, mais explique comment un frein agit. Écris son nom.', 'schéma'),
  nommer(
    'Une feuille montre seulement l’allure d’un banc, tracée sans règle ni explication. Écris le nom de ce dessin.',
    'croquis',
  ),
];

const AFFIRMATIONS: readonly Cas[] = [
  {
    q: 'Quelle affirmation sur le schéma est juste ?',
    bon: 'il peut aider à chercher des idées, même sans symboles officiels',
    faux: [
      ['il doit toujours suivre des symboles officiels', 'Suivre une norme n’est pas toujours obligatoire.'],
      ['il sert à copier toutes les couleurs de l’objet', 'Le schéma va à l’essentiel du fonctionnement.'],
      ['il se fabrique en volume avec du carton', 'Un modèle en volume est une maquette.'],
    ],
    indice: 'Pense à ce que le schéma cherche à montrer.',
    pourquoi: [
      'Rappelle-toi qu’un schéma montre un fonctionnement.',
      'Écarte les phrases trop strictes ou hors sujet.',
    ],
  },
  {
    q: 'Quelle différence entre un croquis et un schéma est juste ?',
    bon: 'le croquis montre ce qu’on observe, le schéma montre le fonctionnement',
    faux: [
      ['le croquis montre le fonctionnement, le schéma ce qu’on observe', 'Les deux rôles sont inversés.'],
      ['le croquis est en volume, le schéma est à plat', 'Un croquis est un dessin, il est à plat.'],
      ['le schéma est toujours en couleurs, le croquis jamais', 'La couleur ne distingue pas ces dessins.'],
    ],
    indice: 'Un dessin montre l’aspect, l’autre explique.',
    pourquoi: ['Cherche le dessin lié à l’observation.', 'Associe l’autre au fonctionnement.'],
  },
  {
    q: 'Pourquoi un groupe réalise-t-il une maquette de sa solution ?',
    bon: 'pour la matérialiser et vérifier qu’elle répond au problème',
    faux: [
      ['pour remplacer la recherche d’idées', 'La recherche d’idées reste nécessaire avant et après.'],
      ['pour écrire la liste des prix', 'Une maquette montre une solution, pas des prix.'],
      ['pour éviter tout essai', 'La maquette sert justement à essayer.'],
    ],
    indice: 'Pense à ce qu’on peut faire avec un objet en volume.',
    pourquoi: ['Imagine l’objet en volume entre tes mains.', 'Cherche ce que le groupe peut vérifier.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 2) === 0 ? choisir(rng, rng.pick(AFFIRMATIONS)) : ecrire(rng.pick(PIEGES));

export const DOSSIERS: Readonly<Record<Representation, string>> = {
  croquis: 'Sur une feuille : le dessin de ce que voit un élève, tracé vite, sans règle.',
  schéma: 'Sur une feuille : des rectangles avec des noms, reliés par des flèches.',
  maquette: 'Sur la table : des morceaux de carton assemblés avec des attaches.',
};

export const QUESTIONS_DOSSIER: readonly { readonly juste: Representation; readonly but: string }[] = [
  { juste: 'croquis', but: 'voir sur le papier à quoi ressemble l’objet' },
  { juste: 'croquis', but: 'repérer sur le papier la place des pièces visibles' },
  { juste: 'schéma', but: 'suivre sur le papier comment l’objet fonctionne' },
  { juste: 'schéma', but: 'suivre sur le papier comment une partie agit sur une autre' },
  { juste: 'maquette', but: 'essayer de bouger les parties avec les doigts' },
  { juste: 'maquette', but: 'observer l’objet de tous les côtés' },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(QUESTIONS_DOSSIER);
  const ordre = rng.shuffle(REPRESENTATIONS);
  const lettres = ['A', 'B', 'C'];
  const objet = rng.pick(OBJETS);
  const bon = lettres[ordre.indexOf(q.juste)] ?? 'A';
  return retenir(
    ecrit({
      prompt: `Une équipe étudie ${objet}. Écris la lettre du document le plus utile pour ${q.but}.`,
      figure: document(
        'Dossier de l’équipe (exemple inventé)',
        ordre.map((r, i) => `Document ${lettres[i]}. ${DOSSIERS[r]}`),
      ),
      accepte: [bon, `document ${bon}`, `le document ${bon}`],
      faux: ordre.flatMap((r, i): Faux[] => (r === q.juste ? [] : [[lettres[i] ?? '', ROLE[r]]])),
      hint: 'Compare ce que montre chaque document avec le but.',
      pourquoi: [`Repère le but : ${q.but}.`, `Retiens ce repère : ${ROLE[q.juste]}`],
    }),
  );
};

export const representerObjet = notionObjets({
  id: 't6-representer-objet',
  title: 'Représenter un objet technique',
  memo: [
    'Un **croquis**, tracé à main levée, montre ce que l’on observe.',
    'Un **schéma** explique le fonctionnement et va à l’essentiel, souvent avec des symboles.',
    'Une **maquette** est un modèle en volume, souvent réduit, pour essayer une solution en vrai.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Un schéma, même sans symboles officiels, aide à chercher des idées.',
      source: 'cycle3-2020',
      citation: 'la représentation schématique, non obligatoirement normée, soutient la recherche d’idées',
    },
  ],
  faits: [
    'schema-croquis',
    'main-levee',
    'non-normee',
    'maquettes',
    'verifier',
    'croquis-def',
    'schema-def',
    'maquette-def',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
