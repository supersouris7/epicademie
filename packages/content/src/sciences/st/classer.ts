import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME_2026 } from './donnees.ts';
import { association, maj, ordre, saisie } from './outils.ts';

// ——— Classer les êtres vivants : groupes selon les attributs, groupes emboîtés (programme du CM1, 2026) ———

type Groupe = 'mammifere' | 'oiseau' | 'poisson' | 'batracien' | 'insecte' | 'arachnide' | 'mollusque';

/** Réponses écrites : chaque mot seul ou avec un article, au singulier comme au pluriel (tous les noms sont masculins). */
const formes = (...mots: readonly (readonly [string, string])[]) =>
  mots.flatMap(([un, des]) => {
    const le = /^[aeio]/.test(un) ? `l’${un}` : `le ${un}`;
    return [un, des, `les ${des}`, `un ${un}`, le, `des ${des}`];
  });

const GROUPES: Record<Groupe, { nom: string; accepte: readonly string[]; attribut: string }> = {
  mammifere: {
    nom: 'les mammifères',
    accepte: formes(['mammifère', 'mammifères'], ['mammifere', 'mammiferes']),
    attribut: 'des mamelles',
  },
  oiseau: { nom: 'les oiseaux', accepte: formes(['oiseau', 'oiseaux']), attribut: 'des plumes' },
  poisson: {
    nom: 'les poissons',
    accepte: formes(['poisson', 'poissons']),
    attribut: 'des écailles et des branchies pour respirer dans l’eau',
  },
  batracien: {
    nom: 'les batraciens',
    accepte: formes(['batracien', 'batraciens'], ['amphibien', 'amphibiens']),
    attribut: 'une peau nue et des petits têtards',
  },
  insecte: { nom: 'les insectes', accepte: formes(['insecte', 'insectes']), attribut: 'six pattes (trois paires)' },
  arachnide: {
    nom: 'les arachnides',
    accepte: formes(['arachnide', 'arachnides']),
    attribut: 'huit pattes, sans antennes',
  },
  mollusque: {
    nom: 'les mollusques',
    accepte: formes(['mollusque', 'mollusques']),
    attribut: 'un corps mou, sans squelette à l’intérieur',
  },
};
const CLES = Object.keys(GROUPES) as Groupe[];

interface Animal {
  readonly nom: string;
  readonly groupe: Groupe;
  readonly fiche: string;
  /** Groupe que l’on pourrait croire à tort (habitat, façon de se déplacer, ressemblance). */
  readonly leurre?: Groupe;
}

const ANIMAUX: readonly Animal[] = [
  { nom: 'le chat', groupe: 'mammifere', fiche: 'Il allaite ses petits avec des mamelles.' },
  {
    nom: 'la chauve-souris',
    groupe: 'mammifere',
    fiche: 'Elle vole, et elle allaite ses petits avec des mamelles.',
    leurre: 'oiseau',
  },
  {
    nom: 'la baleine',
    groupe: 'mammifere',
    fiche: 'Elle vit dans la mer, et elle allaite ses petits avec des mamelles.',
    leurre: 'poisson',
  },
  { nom: 'le pigeon', groupe: 'oiseau', fiche: 'Il a un bec et le corps couvert de plumes.' },
  {
    nom: 'le manchot',
    groupe: 'oiseau',
    fiche: 'Il nage très bien, ne vole pas, et son corps est couvert de plumes.',
    leurre: 'poisson',
  },
  { nom: 'la truite', groupe: 'poisson', fiche: 'Elle a des écailles et des branchies pour respirer dans l’eau.' },
  { nom: 'la grenouille', groupe: 'batracien', fiche: 'Elle a la peau nue et humide. Son petit est un têtard.' },
  { nom: 'la mouche', groupe: 'insecte', fiche: 'Elle a six pattes.', leurre: 'oiseau' },
  { nom: 'la coccinelle', groupe: 'insecte', fiche: 'Elle a six pattes.', leurre: 'mollusque' },
  { nom: 'l’abeille', groupe: 'insecte', fiche: 'Elle a six pattes et des ailes.', leurre: 'oiseau' },
  { nom: 'l’araignée', groupe: 'arachnide', fiche: 'Elle a huit pattes et pas d’antennes.', leurre: 'insecte' },
  { nom: 'l’escargot', groupe: 'mollusque', fiche: 'Il a un corps mou et une coquille.', leurre: 'insecte' },
];

/** « de » + nom avec article : « le chat » devient « du chat ». */
const de = (nom: string) => nom.replace(/^le /, 'du ').replace(/^(la |l’)/, 'de $1');

/** Pluriel sans article : « les » est déjà écrit devant la case, qui refuse aussi le singulier. */
const pluriels = (g: Groupe) => GROUPES[g].accepte.filter((m) => !/^(une?|les?|des) |^l’/.test(m) && /[sx]$/.test(m));

const pourquoi = (a: Animal) =>
  `${maj(a.nom)} se range dans ${GROUPES[a.groupe].nom} : on regarde ce que l’animal possède (${GROUPES[a.groupe].attribut}).`;

const faux = (a: Animal, g: Groupe) => ({
  label: GROUPES[g].nom,
  why:
    g === a.leurre && (g === 'oiseau' || g === 'poisson')
      ? `Attention au piège ! Où vit l’animal, ou comment il bouge, ne suffit pas. ${pourquoi(a)}`
      : `Ce groupe réunit les animaux qui ont ${GROUPES[g].attribut}. Relis la fiche.`,
});

const qcm = (rng: Rng, a: Animal, taille: 3 | 4, prompt: string): QuestionDraft => {
  const autres = rng.shuffle(CLES.filter((g) => g !== a.groupe && g !== a.leurre));
  const choisis = (a.leurre ? [a.leurre, ...autres] : autres).slice(0, taille - 1);
  const { answer, traps: tr } = choice(
    rng,
    GROUPES[a.groupe].nom,
    choisis.map((g) => faux(a, g)),
  );
  return {
    prompt,
    answer,
    traps: tr,
    hint: 'Cherche dans la fiche ce que l’animal possède.',
    steps: [
      `Lis la fiche : ${a.nom}.`,
      `Repère ce que l’animal possède : ${GROUPES[a.groupe].attribut}.`,
      `Choisis le groupe : **${GROUPES[a.groupe].nom}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const g = rng.pick(CLES);
    const bon = maj(GROUPES[g].attribut);
    const { answer, traps: tr } = choice(
      rng,
      bon,
      rng
        .shuffle(CLES.filter((x) => x !== g))
        .slice(0, 2)
        .map((x) => ({ label: maj(GROUPES[x].attribut), why: `Cela décrit ${GROUPES[x].nom}.` })),
    );
    return {
      prompt: `Choisis ce que possèdent ${GROUPES[g].nom}.`,
      answer,
      traps: tr,
      hint: 'Pense à un animal de ce groupe.',
      steps: [
        'Pense à un animal de ce groupe.',
        'Cherche ce qu’il a de particulier.',
        `Choisis : **${GROUPES[g].attribut}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const a = rng.pick(ANIMAUX.filter((x) => !x.leurre));
  return qcm(rng, a, 3, `Voici ${a.nom}. ${a.fiche} Choisis son groupe.`);
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const a = rng.pick(ANIMAUX.filter((x) => x.leurre));
    return qcm(rng, a, 4, `Enquête ! ${a.fiche} C’est ${a.nom}. Choisis son groupe.`);
  }
  const trois = rng.shuffle(CLES).slice(0, 3);
  return {
    prompt: `Associe chaque groupe à ce que ses animaux possèdent : ${trois.map((g) => GROUPES[g].nom).join(', ')}.`,
    answer: association(
      rng,
      trois.map((g) => [GROUPES[g].nom, maj(GROUPES[g].attribut)] as const),
    ),
    hint: 'Commence par le groupe que tu connais le mieux.',
    steps: [
      'Choisis le groupe que tu connais le mieux.',
      'Pense à un animal de ce groupe : qu’a-t-il de particulier ?',
      `Relie ainsi : ${trois.map((g) => `**${GROUPES[g].nom}** → ${GROUPES[g].attribut}`).join(' ; ')}.`,
    ],
    targetSeconds: 50,
  };
};

const BOITES: readonly (readonly string[])[] = [
  ['les animaux', 'les vertébrés', 'les mammifères', 'les chats'],
  ['les animaux', 'les vertébrés', 'les oiseaux', 'les pigeons'],
  ['les animaux', 'les invertébrés', 'les insectes', 'les coccinelles'],
  ['les animaux', 'les invertébrés', 'les mollusques', 'les escargots'],
];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const boite = rng.pick(BOITES);
    return {
      prompt: `Range ces boîtes emboîtées, de la plus grande à la plus petite : ${[...boite].sort().join(', ')}.`,
      answer: ordre(rng, boite),
      hint: 'Cherche d’abord la boîte qui contient toutes les autres.',
      steps: [
        'Cherche la boîte qui contient toutes les autres.',
        'Place ensuite la boîte rangée juste dedans, puis continue.',
        `Vérifie ton ordre : **${boite.join(' → ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const a = rng.pick(ANIMAUX);
  const { answer, traps: tr } = saisie(GROUPES[a.groupe].accepte, [
    ...CLES.filter((g) => g !== a.groupe).flatMap((g) =>
      GROUPES[g].accepte.map((mot) => [mot, faux(a, g).why] as const),
    ),
    ['vertébré', 'C’est une très grande boîte. Écris le groupe plus petit, rangé dedans.'],
    ['invertébré', 'C’est une très grande boîte. Écris le groupe plus petit, rangé dedans.'],
  ]);
  return {
    prompt: `${a.fiche} C’est ${a.nom}. Écris le nom de son groupe, sans répondre « vertébré » ni « invertébré ».`,
    answer,
    traps: tr,
    hint: 'Regarde ce que l’animal possède, pas son lieu de vie.',
    steps: [
      'Repère dans la fiche ce que l’animal possède.',
      `Pense au groupe qui a ceci : ${GROUPES[a.groupe].attribut}.`,
      `Écris son nom : **${GROUPES[a.groupe].nom}**.`,
    ],
    targetSeconds: 35,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const cinq = rng
      .shuffle(CLES)
      .slice(0, 5)
      .map((g) => rng.pick(ANIMAUX.filter((a) => a.groupe === g)));
    return {
      prompt: `Relie chaque animal à son groupe : ${cinq.map((a) => a.nom).join(', ')}.`,
      answer: association(
        rng,
        cinq.map((a) => [maj(a.nom), GROUPES[a.groupe].nom] as const),
      ),
      hint: 'Pense à ce que chaque animal possède sur son corps ou dedans.',
      steps: [
        'Prends un animal à la fois.',
        'Imagine ce qu’il porte sur son corps, pas son lieu de vie.',
        `Vérifie : ${cinq.map((a) => `**${a.nom}** → ${GROUPES[a.groupe].nom}`).join(' ; ')}.`,
      ],
      targetSeconds: 70,
    };
  }
  const a = rng.pick(ANIMAUX.filter((x) => x.leurre && x.groupe !== 'arachnide'));
  const vertebre = VERTEBRES.includes(a.groupe);
  return {
    prompt: `Complète cette fiche. Animal : ${a.nom}. ${a.fiche}`,
    answer: {
      kind: 'cloze',
      parts: ['Son groupe (au pluriel) : les ', '. C’est un animal ', ' (vertébré ou invertébré).'],
      blanks: [
        { mode: 'text', accepted: pluriels(a.groupe) },
        { mode: 'text', accepted: vertebre ? ['vertébré', 'vertebre'] : ['invertébré', 'invertebre'] },
      ],
    },
    hint: 'Trouve d’abord le groupe. Ce groupe a-t-il des vertèbres ?',
    steps: [
      `Repère ce que l’animal possède : ${GROUPES[a.groupe].attribut}.`,
      vertebre ? 'Demande-toi : a-t-il des vertèbres ? Ici, oui.' : 'Demande-toi : a-t-il des vertèbres ? Ici, non.',
      `Écris : **${GROUPES[a.groupe].nom}** et **${vertebre ? 'vertébré' : 'invertébré'}**.`,
    ],
    targetSeconds: 50,
  };
};

const VERTEBRES: readonly Groupe[] = ['mammifere', 'oiseau', 'poisson', 'batracien'];

/** Boîtes proposées quand on cherche la plus petite qui entoure deux animaux. */
const ENTOURE: Record<string, (a: Animal) => boolean> = {
  'les animaux': () => true,
  'les vertébrés': (a) => VERTEBRES.includes(a.groupe),
  'les invertébrés': (a) => !VERTEBRES.includes(a.groupe),
  'les mammifères': (a) => a.groupe === 'mammifere',
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  const du = (g: Groupe) => ANIMAUX.filter((a) => a.groupe === g);
  // La composition des fiches change pour les comptages ; deux mammifères quand on compare deux animaux.
  const compare = t === 1 || t === 2;
  const nonMammiferes = rng.shuffle([...du('oiseau'), ...du('poisson'), ...du('batracien')]);
  const k = compare ? 2 : rng.int(1, 3);
  const nbM = compare ? 2 : rng.int(1, Math.min(3, 5 - k));
  const mammiferes = rng.shuffle(du('mammifere')).slice(0, nbM);
  const oiseau = rng.pick(du('oiseau'));
  const autres = compare ? [oiseau, rng.pick([...du('poisson'), ...du('batracien')])] : nonMammiferes.slice(0, k);
  const vertebres = [...mammiferes, ...autres];
  const insecte = rng.pick(du('insecte'));
  const mou = rng.pick(du('mollusque'));
  const restants = rng.shuffle([...du('insecte').filter((a) => a !== insecte), ...du('arachnide')]);
  const invertebres = [insecte, mou, ...restants].slice(0, 6 - vertebres.length);
  const cartes = rng.shuffle([...vertebres, ...invertebres]);
  const [m1, m2] = mammiferes as [Animal, Animal];
  const figure = {
    kind: 'document' as const,
    title: 'Les fiches de la classe',
    lines: cartes.map((a) => `${maj(a.nom)}. ${a.fiche}`),
  };
  const noms = cartes.map((a) => a.nom).join(', ');
  if (t === 0) {
    const n = vertebres.length;
    return {
      prompt: `Lis les fiches (${noms}). Combien d’animaux entrent dans la boîte des vertébrés ?`,
      figure,
      answer: num(n),
      traps: traps(r(n), [
        [cartes.length, 'Tous les animaux ne sont pas des vertébrés : cherche ceux qui n’ont pas de vertèbres.'],
        [nbM, 'La boîte des vertébrés ne contient pas que les mammifères.'],
      ]),
      hint: 'Les mammifères, oiseaux, poissons et batraciens ont des vertèbres.',
      steps: [
        'Trouve le groupe de chaque animal.',
        `Écarte les invertébrés : ${invertebres.map((a) => a.nom).join(', ')}.`,
        `Compte ceux qui restent : **${n}** en tout.`,
      ],
      targetSeconds: 70,
    };
  }
  if (t === 1) {
    // La boîte attendue change avec la paire tirée.
    const paires: readonly (readonly [Animal, Animal, string])[] = [
      [m1, m2, 'les mammifères'],
      [m1, oiseau, 'les vertébrés'],
      [insecte, mou, 'les invertébrés'],
      [rng.pick([m1, oiseau]), rng.pick([insecte, mou]), 'les animaux'],
    ];
    const [x, y, bon] = rng.pick(paires);
    const { answer, traps: tr } = choice(
      rng,
      bon,
      Object.entries(ENTOURE)
        .filter(([boite]) => boite !== bon)
        .map(([boite, contient]) => {
          const dehors = [x, y].find((a) => !contient(a));
          return {
            label: boite,
            why: dehors
              ? `Dans la boîte « ${boite} », il n’y a pas de place pour ${dehors.nom}.`
              : 'Cette boîte les contient tous les deux, mais une boîte plus petite les entoure aussi.',
          };
        }),
    );
    return {
      prompt: `Lis les fiches (${noms}). Choisis la plus petite boîte contenant ${x.nom} et ${y.nom}.`,
      figure,
      answer,
      traps: tr,
      hint: 'Trouve les deux groupes, puis la boîte autour des deux.',
      steps: [
        `Trouve le groupe de chacun : ${x.nom} et ${y.nom}.`,
        'Cherche la plus petite boîte qui entoure ces deux animaux.',
        `Choisis : **${bon}**.`,
      ],
      targetSeconds: 70,
    };
  }
  if (t === 2) {
    const { answer, traps: tr } = choice(rng, m2.nom, [
      { label: oiseau.nom, why: `${maj(oiseau.nom)} partage la boîte des vertébrés, mais pas celle des mammifères.` },
      {
        label: insecte.nom,
        why: `${maj(insecte.nom)} est un invertébré. La seule boîte commune avec ${m1.nom} est celle des animaux.`,
      },
      {
        label: mou.nom,
        why: `${maj(mou.nom)} est un invertébré. La seule boîte commune avec ${m1.nom} est celle des animaux.`,
      },
    ]);
    return {
      prompt: `Lis les fiches (${noms}). Qui est le plus proche parent ${de(m1.nom)} ?`,
      figure,
      answer,
      traps: tr,
      hint: 'Les plus proches parents partagent la plus petite boîte.',
      steps: [
        `Trouve les boîtes qui contiennent ${m1.nom}.`,
        'Cherche qui partage avec cet animal la plus petite boîte.',
        `Choisis : **${m2.nom}**.`,
      ],
      targetSeconds: 70,
    };
  }
  return {
    prompt: `Lis les fiches (${noms}). Combien d’animaux sont des vertébrés, mais pas des mammifères ?`,
    figure,
    answer: num(k),
    traps: traps(r(k), [
      [vertebres.length, 'Tu as compté tous les vertébrés. Retire ensuite les mammifères.'],
      [nbM, 'Tu as compté les mammifères. On cherche les autres vertébrés.'],
      [cartes.length - nbM, 'Les invertébrés ne sont pas à compter : ils n’ont pas de vertèbres.'],
    ]),
    hint: 'Trouve d’abord les vertébrés, puis enlève ceux qui ont des mamelles.',
    steps: [
      `Repère les vertébrés : ${vertebres.map((a) => a.nom).join(', ')}.`,
      `Enlève les mammifères : ${mammiferes.map((a) => a.nom).join(', ')}.`,
      `Compte ceux qui restent : **${k}** en tout.`,
    ],
    targetSeconds: 80,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const classer: Skill = {
  id: 'vcm1-classer',
  title: 'Classer les êtres vivants',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Pour **classer**, regarde ce que l’animal **possède** : plumes → oiseau ; **mamelles** → mammifère ; écailles et **branchies** (pour respirer dans l’eau) → poisson ; peau nue et petits têtards → **batracien**.',
      'Six pattes → insecte ; huit pattes sans antennes → **arachnide** ; corps mou sans squelette → **mollusque**.',
      'Les **groupes emboîtés** sont comme des boîtes : les **vertébrés** contiennent mammifères, oiseaux, poissons et batraciens ; les **proches parents** partagent la plus petite boîte.',
    ],
    source: `${PROGRAMME_2026} : « Réaliser une classification en groupes emboités à partir d’un petit nombre d’espèces possédant des attributs identifiés, puis en déduire les liens de parenté » ; attributs des groupes et des espèces : Trésor de la langue française (CNRTL).`,
    sources: [
      PROGRAMME_2026,
      'cnrtl-vertebre',
      'cnrtl-invertebre',
      'cnrtl-mammifere',
      'cnrtl-oiseau',
      'cnrtl-poisson',
      'cnrtl-batracien',
      'cnrtl-insecte',
      'cnrtl-arachnide',
      'cnrtl-mollusque',
      'cnrtl-chat',
      'cnrtl-chauve-souris',
      'cnrtl-baleine',
      'cnrtl-pigeon',
      'cnrtl-manchot',
      'cnrtl-truite',
      'cnrtl-grenouille',
      'cnrtl-mouche',
      'cnrtl-coccinelle',
      'cnrtl-abeille',
      'cnrtl-araignee',
      'cnrtl-escargot',
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'Devant plusieurs animaux, les groupes emboîtés t’aident à trouver qui est plus proche parent de qui.',
      source: PROGRAMME_2026,
      citation:
        'À partir d’une classification en groupes emboités, l’élève déduit des liens de parenté (« qui est plus proche de qui ? »)',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
