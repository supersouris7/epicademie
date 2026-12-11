import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Trap } from '../../types.ts';
import { associationNumerotee, notion, qcm, saisie } from './outils.ts';

// ——— Impact environnemental : indicateurs, comparaison d'objets, critères de choix ———

type Indicateur = 'air' | 'eau' | 'sol' | 'santé';
const INDICATEURS: readonly Indicateur[] = ['air', 'eau', 'sol', 'santé'];
const LIBELLE: Readonly<Record<Indicateur, string>> = {
  air: 'l’air',
  eau: 'l’eau',
  sol: 'le sol',
  santé: 'la santé',
};

const EFFETS: Readonly<Record<Indicateur, readonly string[]>> = {
  air: [
    'L’air autour d’une usine contient plus de fumées et de gaz.',
    'Les gaz d’échappement salissent l’air d’une rue.',
    'Une cheminée envoie des poussières dans l’air du quartier.',
  ],
  eau: [
    'L’eau d’une rivière est troublée par des produits rejetés par une usine.',
    'Des résidus de peinture sont versés dans un cours d’eau.',
    'Un lavage industriel déverse ses produits dans l’eau d’un étang.',
  ],
  sol: [
    'Des déchets enterrés abîment le sol d’une décharge.',
    'Un produit chimique déversé sur un terrain empêche les plantes d’y pousser.',
    'Des piles abandonnées dans un champ laissent des métaux dans la terre.',
  ],
  santé: [
    'Des habitants ont du mal à dormir à cause du bruit permanent d’une usine.',
    'Des ouvriers attrapent des allergies de peau à cause d’un produit de nettoyage.',
    'Des riverains d’un chantier se plaignent de maux de tête à cause du bruit des machines.',
  ],
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const trois = ['air', 'eau', 'sol'] as const;
  const bon = rng.pick(trois);
  const effet = rng.pick(EFFETS[bon]);
  return {
    prompt: `${effet} Choisis l’élément de l’environnement touché.`,
    ...qcm(
      rng,
      LIBELLE[bon],
      trois
        .filter((i) => i !== bon)
        .map((i) => ({
          label: LIBELLE[i],
          why: `Ici, ${LIBELLE[i]} n’est pas l’élément touché : « ${effet.replace(/\.$/, '')} ».`,
        })),
    ),
    hint: 'Repère dans le texte ce qui est abîmé : l’air qu’on respire, l’eau ou la terre.',
    steps: [
      'Lis la phrase et repère ce qui est abîmé.',
      'Cherche le mot qui indique l’endroit de l’effet.',
      `Retiens la réponse : **${LIBELLE[bon]}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(INDICATEURS);
  const effet = rng.pick(EFFETS[bon]);
  return {
    prompt: `Dans le bilan d’un objet, on relève : « ${effet.replace(/\.$/, '')} ». Choisis l’indicateur d’impact concerné.`,
    ...qcm(
      rng,
      LIBELLE[bon],
      INDICATEURS.filter((i) => i !== bon).map((i) => ({
        label: LIBELLE[i],
        why: `L’indicateur « ${i} » ne correspond pas à l’effet relevé : « ${effet.replace(/\.$/, '')} ».`,
      })),
    ),
    hint: 'Les quatre indicateurs sont l’air, l’eau, le sol et la santé : cherche celui que l’effet touche directement.',
    steps: [
      'Repère dans l’effet relevé ce qui est touché : un milieu ou des personnes.',
      'Retiens : un milieu est l’air, l’eau ou le sol ; des personnes touchées relèvent de la santé.',
      `Retiens la réponse : **${LIBELLE[bon]}**.`,
    ],
    targetSeconds: 35,
  };
};

const APPAREILS = ['réfrigérateur', 'sèche-linge', 'lave-vaisselle', 'congélateur', 'téléviseur'];

const niveau3 = (rng: Rng): QuestionDraft => {
  const appareil = rng.pick(APPAREILS);
  const a = rng.int(20, 40) * 10;
  const ecart = rng.int(3, 12) * 10;
  const b = a - ecart;
  const annees = rng.int(5, 12);
  const reponse = ecart * annees;
  const { answer, traps } = saisie(
    [String(reponse), `${reponse} kWh`, `${reponse}kWh`],
    [
      [String(ecart), `${ecart} est l’économie sur une seule année : il faut la multiplier par ${annees} ans.`],
      [
        String(a * annees),
        `${a * annees} est la consommation du modèle A seul sur ${annees} ans, pas l’économie réalisée.`,
      ],
    ],
  );
  return {
    prompt: `Un ${appareil} A consomme ${a} kWh par an et un modèle B en consomme ${b}. Écris l’énergie économisée, en kWh, en choisissant B plutôt que A pendant ${annees} ans.`,
    answer,
    traps,
    hint: 'Calcule d’abord l’économie sur une année, puis passe à plusieurs années.',
    steps: [
      `Calcule l’économie par an : ${a} − ${b} = ${ecart} kWh.`,
      `Multiplie par la durée : ${ecart} × ${annees}.`,
      `Retiens la réponse : **${reponse} kWh** économisés.`,
    ],
    targetSeconds: 60,
  };
};

type Critere = 'qualité' | 'efficacité énergétique' | 'durabilité' | 'recyclabilité' | 'réparabilité';
const CRITERES: readonly Critere[] = [
  'qualité',
  'efficacité énergétique',
  'durabilité',
  'recyclabilité',
  'réparabilité',
];

const CAS: Readonly<Record<Critere, readonly string[]>> = {
  qualité: [
    'Les finitions sont soignées et l’objet est livré sans défaut de fabrication.',
    'Chaque pièce est contrôlée en usine pour éviter les défauts.',
  ],
  'efficacité énergétique': [
    'Pour le même service, l’appareil consomme moins d’électricité qu’un autre.',
    'À puissance d’éclairage égale, la lampe dépense moins d’énergie.',
  ],
  durabilité: [
    'L’objet résiste à l’usure et reste utilisable pendant dix ans.',
    'Le cadre ne se déforme pas, même après des années d’usage quotidien.',
  ],
  recyclabilité: [
    'À la fin de sa vie, ses matériaux peuvent être séparés puis recyclés.',
    'L’objet est fait d’un seul métal, facile à fondre pour fabriquer d’autres objets.',
  ],
  réparabilité: [
    'Les pièces détachées sont disponibles et l’objet se démonte facilement.',
    'Une notice explique comment remplacer la batterie en quelques minutes.',
  ],
};

const ACCEPTE_CRITERE: Readonly<Record<Exclude<Critere, 'réparabilité'>, readonly string[]>> = {
  qualité: ['qualité', 'la qualité'],
  'efficacité énergétique': ['efficacité énergétique', 'l’efficacité énergétique', "l'efficacité énergétique"],
  durabilité: ['durabilité', 'la durabilité'],
  recyclabilité: ['recyclabilité', 'la recyclabilité'],
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = CRITERES.map((c) => [rng.pick(CAS[c]), c] as const);
    return {
      prompt: 'Lis les situations, puis associe chacune au critère de choix qu’elle illustre.',
      ...associationNumerotee(
        rng,
        'Situation',
        paires.map(([t, c]) => [t.replace(/\.$/, ''), c] as const),
      ),
      hint: 'Repère le mot-clé de chaque situation : défaut, électricité, usure, recycler, pièces détachées.',
      steps: [
        'Lis chaque situation et repère le mot-clé.',
        'Associe d’abord les critères les plus clairs, puis termine par élimination.',
        `Retiens la réponse : **${paires.map(([, c], i) => `situation ${i + 1} → ${c}`).join(' ; ')}**.`,
      ],
      targetSeconds: 90,
    };
  }
  const quatre = ['qualité', 'efficacité énergétique', 'durabilité', 'recyclabilité'] as const;
  const critere = rng.pick(quatre);
  const texte = rng.pick(CAS[critere]);
  const { answer, traps } = saisie(
    ACCEPTE_CRITERE[critere],
    quatre
      .filter((c) => c !== critere)
      .map(
        (c) => [c, `Le critère « ${c} » ne correspond pas à la situation : « ${texte.replace(/\.$/, '')} ».`] as const,
      ),
  );
  return {
    prompt: `${texte} Écris le critère de choix illustré : qualité, efficacité énergétique, durabilité ou recyclabilité ?`,
    answer,
    traps,
    hint: 'Repère le mot-clé de la situation : défaut, électricité, usure ou recycler.',
    steps: [
      'Lis la situation et repère le mot-clé.',
      'Relie ce mot-clé au critère qui lui correspond.',
      `Retiens la réponse : **${critere}**.`,
    ],
    targetSeconds: 50,
  };
};

const NOTES = [2.5, 3.8, 4.6, 5.9, 6.7, 7.4, 8.1, 9.3];
const nombre = (n: number) => String(n).replace('.', ',');

const niveau5 = (rng: Rng): QuestionDraft => {
  const noms = ['A', 'B', 'C'] as const;
  if (rng.int(0, 1) === 0) {
    let objets: { nom: string; conso: number; ans: number; total: number }[] = [];
    for (let essai = 0; essai < 30; essai++) {
      objets = noms.map((n) => {
        const conso = rng.int(10, 40) * 10;
        const ans = rng.int(3, 12);
        return { nom: `Objet ${n}`, conso, ans, total: conso * ans };
      });
      const totaux = objets.map((o) => o.total);
      const min = Math.min(...totaux);
      if (
        new Set(totaux).size === 3 &&
        objets.find((o) => o.total === min) !== objets.reduce((m, o) => (o.conso < m.conso ? o : m))
      )
        break;
    }
    const bon = objets.reduce((m, o) => (o.total < m.total ? o : m));
    const options = objets.map((o) => o.nom);
    const traps: Trap[] = objets.flatMap((o, i) =>
      o === bon
        ? []
        : [
            {
              option: i,
              why: `${o.nom} consomme ${o.conso} × ${o.ans} = ${o.total} kWh sur sa vie, plus que l’objet ${bon.nom.slice(-1)} (${bon.total} kWh).`,
            },
          ],
    );
    return {
      prompt:
        'Une famille veut l’objet qui consomme le moins d’énergie sur toute sa durée de vie. Compare les objets et choisis le meilleur.',
      figure: {
        kind: 'document',
        title: 'Trois objets comparés (valeurs inventées)',
        lines: objets.map((o) => `${o.nom} : ${o.conso} kWh par an, durée de vie ${o.ans} ans.`),
      },
      answer: { kind: 'choice', options, correct: objets.indexOf(bon) },
      traps,
      hint: 'La consommation par an ne suffit pas : multiplie-la par la durée de vie.',
      steps: [
        'Pour chaque objet, multiplie la consommation par an par la durée de vie.',
        `Calcule : ${objets.map((o) => `${o.nom} = ${o.conso} × ${o.ans} = ${o.total} kWh`).join(' ; ')}.`,
        `Compare les totaux : la réponse est **${bon.nom}**.`,
      ],
      targetSeconds: 90,
    };
  }
  let objets: { nom: string; conso: number; note: number }[] = [];
  let limite = 0;
  let bon = objets[0];
  for (let essai = 0; essai < 50; essai++) {
    const notes = rng.shuffle(NOTES).slice(0, 3);
    objets = noms.map((n, i) => ({ nom: `Objet ${n}`, conso: rng.int(10, 40) * 10, note: notes[i] ?? 0 }));
    if (new Set(objets.map((o) => o.conso)).size < 3) continue;
    limite = rng.pick(objets.map((o) => o.conso));
    const eligibles = objets.filter((o) => o.conso <= limite);
    if (eligibles.length < 2) continue;
    bon = eligibles.reduce((m, o) => (o.note > m.note ? o : m));
    const meilleureNote = objets.reduce((m, o) => (o.note > m.note ? o : m));
    if (bon !== meilleureNote) break;
  }
  if (!bon) throw new Error('aucun objet retenu');
  const retenu = bon;
  const options = objets.map((o) => o.nom);
  const traps: Trap[] = objets.flatMap((o, i) =>
    o === retenu
      ? []
      : [
          {
            option: i,
            why:
              o.conso > limite
                ? `${o.nom} consomme ${o.conso} kWh par an, plus que la limite de ${limite} kWh : il est écarté.`
                : `${o.nom} respecte la limite, mais son indice de réparabilité (${nombre(o.note)} sur 10) est plus bas que celui de l’objet ${retenu.nom.slice(-1)} (${nombre(retenu.note)} sur 10).`,
          },
        ],
  );
  return {
    prompt: `Une famille veut l’objet le plus réparable (meilleur indice de réparabilité), à condition qu’il consomme au plus ${limite} kWh par an. Choisis l’objet.`,
    figure: {
      kind: 'document',
      title: 'Trois objets comparés (valeurs inventées)',
      lines: objets.map((o) => `${o.nom} : ${o.conso} kWh par an, indice de réparabilité ${nombre(o.note)} sur 10.`),
    },
    answer: { kind: 'choice', options, correct: objets.indexOf(retenu) },
    traps,
    hint: 'Commence par écarter les objets qui consomment trop, puis compare les indices des autres.',
    steps: [
      `Écarte les objets qui consomment plus de ${limite} kWh par an.`,
      'Compare les indices de réparabilité des objets restants : la note la plus haute est la plus réparable.',
      `Retiens la réponse : **${retenu.nom}**.`,
    ],
    targetSeconds: 90,
  };
};

export const impactEnvironnemental = notion(
  {
    id: 't3-impact-environnemental',
    title: 'Impact environnemental et critères de choix',
    memo: [
      'L’**impact environnemental** d’un objet se mesure avec quatre indicateurs : l’air, l’eau, le sol et la santé.',
      'Pour choisir, on compare la qualité, l’**efficacité énergétique**, la **durabilité** et la **recyclabilité**, avec l’**indice de réparabilité**.',
      'Le **bilan carbone** mesure les gaz à effet de serre émis par un objet : on le compare pour arrêter un choix.',
    ],
    classe: '3e',
    attendu:
      'Évaluer les OST selon des exigences ou des critères identifiés (caractéristiques, performances, coût, indice de réparabilité)',
    sources: ['ecologie-indice-reparabilite', 'academie-recyclage', 'academie-durabilite', 'academie-incidence'],
    sens: [
      {
        type: 'usage',
        text: 'L’indice de réparabilité t’aide à choisir un appareil qu’on pourra réparer plutôt que jeter.',
        source: 'ecologie-indice-reparabilite',
        citation:
          'En affichant une note de 0 à 10, cet indice informe les consommateurs sur le caractère plus ou moins réparable des produits concernés.',
      },
      {
        type: 'savais-tu',
        text: 'L’indice de réparabilité s’affiche en magasin sur des lave-vaisselle et des ordinateurs portables.',
        source: 'ecologie-indice-reparabilite',
        citation:
          'Il concerne les catégories suivantes : ordinateurs portables, tondeuses à gazon électriques, lave-vaisselles, aspirateurs et nettoyeurs à haute-pression.',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
