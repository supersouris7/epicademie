import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Trap } from '../../types.ts';
import { maj, notion, qcm, saisie } from './outils.ts';

// ——— Cycle de vie et piliers du développement durable : argumenter le choix d'un objet ———

type Pilier = 'économique' | 'social' | 'écologique';
const PILIERS: readonly Pilier[] = ['économique', 'social', 'écologique'];
const LE: Readonly<Record<Pilier, string>> = {
  économique: 'le pilier économique',
  social: 'le pilier social',
  écologique: 'le pilier écologique',
};
const BUT: Readonly<Record<Pilier, string>> = {
  économique: 'tenir les coûts pour que l’objet reste abordable',
  social: 'protéger les personnes et leur permettre d’utiliser l’objet',
  écologique: 'ménager la nature et les ressources',
};

const pourquoi = (p: Pilier, decision: string) =>
  `${maj(LE[p])} concerne ce qui sert à ${BUT[p]}. Or la décision est : « ${decision.replace(/\.$/, '')} ».`;

const DECISIONS: Readonly<Record<Pilier, readonly string[]>> = {
  économique: [
    'Une entreprise réduit le coût de fabrication pour garder un prix de vente abordable.',
    'Un fabricant calcule le coût de revient de chaque pièce pour fixer son prix de vente.',
    'Une entreprise vérifie que la vente de l’objet couvre ses coûts de fabrication.',
  ],
  social: [
    'Un fabricant conçoit une poignée utilisable par une personne qui a peu de force dans les mains.',
    'Une entreprise assure de bonnes conditions de travail aux ouvriers qui montent l’objet.',
    'Un concepteur rend l’écran lisible pour les personnes malvoyantes.',
  ],
  écologique: [
    'Un fabricant remplace du plastique neuf par du plastique recyclé pour moins puiser dans les ressources.',
    'Un concepteur réduit la consommation d’électricité de l’objet pour ménager les ressources de la planète.',
    'Un fabricant choisit des matériaux faciles à recycler en fin de vie.',
  ],
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(PILIERS);
  const decision = rng.pick(DECISIONS[bon]);
  return {
    prompt: `${decision} Choisis le pilier du développement durable que cette décision respecte.`,
    ...qcm(
      rng,
      LE[bon],
      PILIERS.filter((p) => p !== bon).map((p) => ({ label: LE[p], why: pourquoi(p, decision) })),
    ),
    hint: 'Les trois piliers sont l’économie, le social et l’écologie : cherche celui dont parle la décision.',
    steps: [
      'Lis la décision et repère ce qu’elle protège : un coût, des personnes ou la nature.',
      `Retiens : ${LE[bon]} concerne ce qui sert à ${BUT[bon]}.`,
      `Retiens la réponse : **${LE[bon]}**.`,
    ],
    targetSeconds: 30,
  };
};

type Etape = 'extraction' | 'traitement' | 'fabrication' | 'assemblage' | 'utilisation' | 'fin de vie' | 'transport';
const ETAPES: readonly Etape[] = [
  'extraction',
  'traitement',
  'fabrication',
  'assemblage',
  'utilisation',
  'fin de vie',
  'transport',
];

const DECISIONS_ETAPES: readonly { etape: Etape; pilier: Pilier; decision: string }[] = [
  {
    etape: 'fabrication',
    pilier: 'économique',
    decision: 'L’atelier regroupe plusieurs pièces en une seule pour produire plus vite et moins cher',
  },
  {
    etape: 'transport',
    pilier: 'économique',
    decision: 'Le fabricant choisit une usine proche du magasin pour payer moins de transport',
  },
  {
    etape: 'assemblage',
    pilier: 'économique',
    decision: 'L’entreprise choisit des pièces qui se montent sans outil spécial pour réduire le coût du montage',
  },
  {
    etape: 'utilisation',
    pilier: 'social',
    decision: 'Le concepteur prévoit un gros bouton pour qu’une personne âgée puisse s’en servir',
  },
  {
    etape: 'fabrication',
    pilier: 'social',
    decision: 'L’atelier protège les ouvriers du bruit et des poussières pendant la fabrication',
  },
  {
    etape: 'extraction',
    pilier: 'social',
    decision: 'L’entreprise choisit un fournisseur qui respecte les conditions de travail des mineurs',
  },
  { etape: 'fin de vie', pilier: 'écologique', decision: 'Les pièces sont conçues pour être triées puis recyclées' },
  {
    etape: 'utilisation',
    pilier: 'écologique',
    decision:
      'Le concepteur choisit un moteur qui consomme moins d’électricité pour ménager les ressources de la planète',
  },
  {
    etape: 'extraction',
    pilier: 'écologique',
    decision: 'Le fabricant remplace du métal neuf par du métal recyclé pour extraire moins de minerai',
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DECISIONS_ETAPES);
  return {
    prompt: `À l’étape « ${d.etape} » du cycle de vie : ${d.decision.charAt(0).toLowerCase()}${d.decision.slice(1)}. Cette décision respecte surtout un pilier. Lequel ?`,
    ...qcm(rng, LE[d.pilier], [
      ...PILIERS.filter((p) => p !== d.pilier).map((p) => ({ label: LE[p], why: pourquoi(p, d.decision) })),
      {
        label: 'le pilier technique',
        why: 'Le développement durable repose sur trois piliers : économique, social et écologique. Il n’y a pas de pilier technique.',
      },
    ]),
    hint: 'Ne te laisse pas guider par l’étape : cherche ce que la décision protège.',
    steps: [
      'Lis la décision en laissant de côté le nom de l’étape.',
      `Demande-toi ce qu’elle protège : ${BUT[d.pilier]}.`,
      `Retiens la réponse : **${LE[d.pilier]}**.`,
    ],
    targetSeconds: 40,
  };
};

const OBJETS3 = [
  'd’une trottinette électrique',
  'd’un téléphone',
  'd’une bouilloire',
  'd’un casque audio',
  'd’un ordinateur portable',
];
const ARTICLE_ETAPE: Readonly<Record<Etape, readonly string[]>> = {
  extraction: ['extraction', 'l’extraction', "l'extraction", 'étape extraction'],
  traitement: ['traitement', 'le traitement', 'étape traitement'],
  fabrication: ['fabrication', 'la fabrication', 'étape fabrication'],
  assemblage: ['assemblage', 'l’assemblage', "l'assemblage", 'étape assemblage'],
  utilisation: ['utilisation', 'l’utilisation', "l'utilisation", 'étape utilisation'],
  'fin de vie': ['fin de vie', 'la fin de vie', 'étape fin de vie'],
  transport: ['transport', 'le transport', 'étape transport'],
};

const VALEURS_BILAN = [6, 9, 14, 21, 28, 35, 47, 62];

const bilan = (rng: Rng) => {
  const valeurs = rng.shuffle(VALEURS_BILAN).slice(0, ETAPES.length);
  return ETAPES.map((e, i) => ({ etape: e, kg: valeurs[i] ?? 0 }));
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS3);
  const lignes = bilan(rng);
  const pire = lignes.reduce((m, l) => (l.kg > m.kg ? l : m));
  const { answer, traps } = saisie(
    ARTICLE_ETAPE[pire.etape],
    lignes
      .filter((l) => l !== pire)
      .map(
        (l) =>
          [
            l.etape,
            `À l’étape « ${l.etape} », le bilan est de ${l.kg} kg de CO₂, moins que ${pire.kg} kg pour « ${pire.etape} ».`,
          ] as const,
      ),
  );
  return {
    prompt: `Voici le bilan carbone, en kilogrammes de CO₂ émis, de chaque étape du cycle de vie ${objet} (valeurs inventées). Écris l’étape qui émet le plus de CO₂.`,
    figure: {
      kind: 'document',
      title: `Bilan carbone ${objet}`,
      lines: lignes.map((l) => `${maj(l.etape)} : ${l.kg} kg de CO₂.`),
    },
    answer,
    traps,
    hint: 'Compare les nombres des lignes : cherche le plus grand.',
    steps: [
      'Relis chaque ligne et repère le nombre de kilogrammes.',
      'Compare ces nombres et cherche le plus grand.',
      `Retiens la réponse : **${pire.etape}** (${pire.kg} kg).`,
    ],
    targetSeconds: 45,
  };
};

const NEGLIGE: readonly { pilier: Pilier; texte: string }[] = [
  {
    pilier: 'écologique',
    texte: 'Une entreprise choisit le matériau le moins cher, très polluant à produire et impossible à recycler.',
  },
  {
    pilier: 'écologique',
    texte: 'Un fabricant jette en entier les anciens modèles sans chercher à récupérer la matière.',
  },
  {
    pilier: 'social',
    texte: 'Pour baisser le prix, une entreprise impose des conditions de travail dangereuses à ses ouvriers.',
  },
  { pilier: 'social', texte: 'Un fabricant conçoit un objet que les personnes en fauteuil ne peuvent pas utiliser.' },
  {
    pilier: 'économique',
    texte: 'Un fabricant choisit des matériaux si chers que presque personne ne pourra acheter l’objet.',
  },
  {
    pilier: 'économique',
    texte: 'Une entreprise vend l’objet moins cher que son coût de fabrication et ne peut plus continuer.',
  },
];

const ACCEPTE_PILIER: Readonly<Record<Pilier, readonly string[]>> = {
  économique: ['économique', 'le pilier économique', 'pilier économique', 'économie', 'l’économie', "l'économie"],
  social: ['social', 'le social', 'le pilier social', 'pilier social'],
  écologique: [
    'écologique',
    'le pilier écologique',
    'pilier écologique',
    'écologie',
    'l’écologie',
    "l'écologie",
    'environnemental',
    'environnement',
    'l’environnement',
    "l'environnement",
  ],
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const n = rng.pick(NEGLIGE);
    const { answer, traps } = saisie(
      ACCEPTE_PILIER[n.pilier],
      PILIERS.filter((p) => p !== n.pilier).map((p) => [p, pourquoi(p, n.texte)] as const),
    );
    return {
      prompt: `${n.texte} Écris le pilier du développement durable qui est négligé : économique, social ou écologique ?`,
      answer,
      traps,
      hint: 'Cherche ce que la décision met de côté : le coût, les personnes ou la nature.',
      steps: [
        'Lis la décision et repère ce qui est avantagé.',
        'Cherche ensuite ce qui est mis de côté : un coût, des personnes ou la nature.',
        `Retiens la réponse : **${n.pilier}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const o = rng.pick(OBJETS_COUT);
  const par = rng.int(o.par[0], o.par[1]);
  const annees = rng.int(o.ans[0], o.ans[1]);
  const prix = par * annees;
  const { answer, traps } = saisie(
    [String(par), `${par} €`, `${par}€`, `${par} euros`, `${par} € par an`, `${par} euros par an`],
    [[String(prix), 'Ce nombre est le prix d’achat : il faut encore le partager sur toutes les années d’utilisation.']],
  );
  return {
    prompt: `${maj(o.nom)} coûte ${prix} € et dure ${annees} ans. Écris son coût par année d’utilisation, en euros.`,
    answer,
    traps,
    hint: 'Partage le prix d’achat entre les années pendant lesquelles on se sert de l’objet.',
    steps: [
      'Repère le prix d’achat et la durée de vie.',
      'Divise le prix par le nombre d’années : tu obtiens ce que coûte une année d’utilisation.',
      `Calcule : ${prix} ÷ ${annees} = **${par}** € par an.`,
    ],
    targetSeconds: 50,
  };
};

const OBJETS_COUT: readonly { nom: string; par: [number, number]; ans: [number, number] }[] = [
  { nom: 'une paire d’écouteurs', par: [8, 25], ans: [2, 5] },
  { nom: 'une lampe de bureau', par: [6, 15], ans: [4, 9] },
  { nom: 'un sac à dos', par: [8, 20], ans: [3, 8] },
  { nom: 'une bouilloire', par: [5, 12], ans: [3, 8] },
  { nom: 'un vélo', par: [25, 50], ans: [6, 10] },
];

const COMPARAISONS_FIN: readonly { objet: string; prix: [number, number]; ans: [number, number] }[] = [
  { objet: 'un blender', prix: [45, 70], ans: [3, 8] },
  { objet: 'une paire d’enceintes', prix: [60, 95], ans: [4, 9] },
  { objet: 'un aspirateur', prix: [90, 140], ans: [5, 10] },
  { objet: 'une trottinette', prix: [120, 180], ans: [3, 8] },
  { objet: 'une bouilloire', prix: [20, 38], ans: [2, 6] },
  { objet: 'un sèche-cheveux', prix: [25, 49], ans: [2, 7] },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMPARAISONS_FIN);
  if (rng.int(0, 1) === 0) {
    // Prix réalistes pour l'objet : celui de A est dans la fourchette de l'objet, celui de B reste proche.
    const dA = rng.int(c.ans[0], c.ans[0] + 2);
    const parA = rng.int(Math.ceil(c.prix[0] / dA), Math.floor(c.prix[1] / dA));
    const dB = dA + rng.int(2, 4);
    const candidats: number[] = [];
    for (let p = 2; p <= parA * 3; p++) {
      if (Math.abs(p - parA) >= 2 && p * dB >= c.prix[0] && p * dB <= Math.round(c.prix[1] * 1.4)) candidats.push(p);
    }
    const parB = candidats.length > 0 ? rng.pick(candidats) : parA + 3;
    const A = { nom: 'Objet A', prix: parA * dA, ans: dA, par: parA };
    const B = { nom: 'Objet B', prix: parB * dB, ans: dB, par: parB };
    const meilleur = A.par < B.par ? A : B;
    const autre = meilleur === A ? B : A;
    const options = [A.nom, B.nom];
    const traps: Trap[] = [
      {
        option: options.indexOf(autre.nom),
        why: `L’objet ${autre.nom.slice(-1)} coûte ${autre.prix} ÷ ${autre.ans} = ${autre.par} € par an, contre ${meilleur.par} € pour l’objet ${meilleur.nom.slice(-1)}.`,
      },
    ];
    return {
      prompt: `Une famille cherche ${c.objet} au coût le plus bas par année d’utilisation. Compare les deux objets et choisis le plus avantageux.`,
      figure: {
        kind: 'document',
        title: 'Deux objets comparés (valeurs inventées)',
        lines: [A, B].map((o) => `${o.nom} : ${o.prix} €, durée de vie ${o.ans} ans.`),
      },
      answer: { kind: 'choice', options, correct: options.indexOf(meilleur.nom) },
      traps,
      hint: 'Calcule le coût par année pour chaque objet, puis compare les deux résultats.',
      steps: [
        'Pour chaque objet, divise le prix par la durée de vie.',
        `Calcule : ${A.nom} = ${A.prix} ÷ ${A.ans} = ${A.par} € par an ; ${B.nom} = ${B.prix} ÷ ${B.ans} = ${B.par} € par an.`,
        `Compare : la réponse est **${meilleur.nom}**.`,
      ],
      targetSeconds: 80,
    };
  }
  const prixA = c.prix[0];
  const prixB = c.prix[1];
  const ansA = c.ans[0];
  const ansB = c.ans[1];
  const bon = `Choisir l’objet B : il dure ${ansB} ans contre ${ansA} et ses pièces se recyclent en fin de vie.`;
  return {
    prompt: `Une famille choisit ${c.objet}. Lis le document, puis choisis l’argument qui tient compte du cycle de vie.`,
    figure: {
      kind: 'document',
      title: 'Deux objets comparés (valeurs inventées)',
      lines: [
        `Objet A : ${prixA} €, durée de vie ${ansA} ans, jeté en entier en fin de vie.`,
        `Objet B : ${prixB} €, durée de vie ${ansB} ans, pièces recyclables en fin de vie.`,
      ],
    },
    ...qcm(rng, bon, [
      {
        label: `Choisir l’objet A : son prix d’achat est plus bas (${prixA} €), ce qui suffit pour décider.`,
        why: 'Le prix d’achat ne dit rien de la durée de vie ni de la fin de vie : le cycle de vie demande de regarder toutes les étapes.',
      },
      {
        label: 'Choisir l’objet A : jeté en entier, il est plus simple à la fin de sa vie.',
        why: 'Un objet jeté en entier produit des déchets : à la fin de vie, des pièces recyclables sont préférables.',
      },
      {
        label: 'Choisir l’objet B : il coûte plus cher, donc il est forcément meilleur.',
        why: 'Un prix élevé ne prouve rien : l’argument doit s’appuyer sur la durée de vie et la fin de vie.',
      },
    ]),
    hint: 'Cherche l’argument qui parle de la durée d’usage et de ce qui arrive à l’objet à la fin.',
    steps: [
      'Lis les deux lignes et note la durée de vie et la fin de vie de chaque objet.',
      'Écarte les arguments qui parlent seulement du prix d’achat.',
      `Retiens la réponse : **${bon}**`,
    ],
    targetSeconds: 70,
  };
};

export const cycleVieArgumenter = notion(
  {
    id: 't3-cycle-vie',
    title: 'Cycle de vie et piliers du développement durable',
    memo: [
      'Le **cycle de vie** d’un objet va de l’extraction de la matière à sa fin de vie ; des transports relient les étapes.',
      'Le **développement durable** s’appuie sur **trois piliers** : économique (les coûts), social (les personnes) et écologique (la nature).',
      'Pour choisir un objet, on compare ses étapes : à prix égal, un objet qui dure plus longtemps coûte moins cher par année d’utilisation.',
    ],
    classe: '3e',
    attendu:
      'Choisir un OST et argumenter ce choix en prenant en compte son cycle de vie et les trois piliers du développement durable',
    sources: ['insee-developpement-durable'],
    sens: [
      {
        type: 'usage',
        text: 'Quand tu choisis un objet, tu peux comparer son coût, les personnes et la nature.',
        source: 'insee-developpement-durable',
        citation:
          'celle des trois piliers (économie/écologie/social) : un développement économiquement efficace, socialement équitable et écologiquement soutenable',
      },
      {
        type: 'histoire',
        text: 'En 1992, le Sommet de la Terre à Rio a officialisé le développement durable.',
        source: 'insee-developpement-durable',
        citation:
          "En 1992, le Sommet de la Terre à Rio, tenu sous l'égide des Nations unies, officialise la notion de développement durable",
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
