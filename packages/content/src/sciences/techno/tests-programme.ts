import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { notion, ordre, qcm, saisie } from './outils.ts';

// ——— Tester un programme : résultat attendu, résultat obtenu, écart, protocole, mise au point ———

interface Banc {
  readonly objet: string;
  readonly grandeur: string;
  readonly unite: string;
  /** Seuil demandé par le besoin : l'action a lieu si la mesure est strictement supérieure. */
  readonly seuils: readonly number[];
  readonly marche: string;
  readonly arret: string;
}

const BANCS: readonly Banc[] = [
  {
    objet: 'un ventilateur automatique',
    grandeur: 'température',
    unite: '°C',
    seuils: [22, 25, 28],
    marche: 'le ventilateur tourne',
    arret: 'le ventilateur est arrêté',
  },
  {
    objet: 'une pompe de cuve',
    grandeur: 'hauteur d’eau',
    unite: 'cm',
    seuils: [30, 40, 50],
    marche: 'la pompe fonctionne',
    arret: 'la pompe est arrêtée',
  },
  {
    objet: 'une alarme de bruit',
    grandeur: 'valeur du niveau sonore',
    unite: 'dB',
    seuils: [60, 70, 80],
    marche: 'le voyant est allumé',
    arret: 'le voyant est éteint',
  },
];

const besoinDe = (b: Banc, seuil: number) =>
  `Besoin : pour ${b.objet}, si la ${b.grandeur} est supérieure à ${seuil} ${b.unite}, ${b.marche} ; sinon, ${b.arret}.`;

const niveau1 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BANCS);
  if (rng.int(0, 1) === 0) {
    const bonne = 'vérifier que ce qu’il fait correspond à ce qui est attendu';
    return {
      prompt: `On vient d’écrire le programme d’${b.objet}. Que signifie le tester ?`,
      ...qcm(rng, bonne, [
        {
          label: 'le lancer sans regarder ce que fait le système',
          why: 'Sans observer le résultat, on ne peut rien comparer à ce qui est attendu.',
        },
        {
          label: 'recopier le programme une deuxième fois',
          why: 'Une copie fait exactement la même chose : rien n’est vérifié.',
        },
      ]),
      hint: 'Tester, c’est comparer deux choses.',
      steps: [
        'Retiens : tester, c’est faire fonctionner le programme et observer.',
        'Compare ensuite le résultat obtenu avec le résultat attendu.',
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const bonne = 'le résultat attendu';
  return {
    prompt: `${besoinDe(b, rng.pick(b.seuils))} Avant l’essai, on note ce que le système devrait faire d’après le besoin. Comment l’appelle-t-on ?`,
    ...qcm(rng, bonne, [
      { label: 'le résultat obtenu', why: 'Le résultat obtenu est ce que l’on observe pendant l’essai.' },
      { label: 'l’écart', why: 'L’écart est une différence entre le résultat obtenu et celui prévu.' },
    ]),
    hint: 'On ne l’a pas encore observé : on le prévoit.',
    steps: [
      'Repère le moment : l’essai n’a pas encore eu lieu.',
      'Distingue ce que l’on prévoit de ce que l’on observera.',
      `Choisis **${bonne}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BANCS);
  const seuil = rng.pick(b.seuils);
  const dessus = rng.int(0, 1) === 0;
  const mesure = dessus ? seuil + rng.int(2, 6) : seuil - rng.int(2, 6);
  const conforme = rng.int(0, 1) === 0;
  const attendu = dessus ? b.marche : b.arret;
  const obtenu = conforme ? attendu : dessus ? b.arret : b.marche;
  const bonne = conforme
    ? 'le résultat est conforme : cet essai ne montre pas d’écart'
    : 'il y a un écart : le résultat obtenu n’est pas celui attendu';
  return {
    prompt: `${besoinDe(b, seuil)} Essai à ${mesure} ${b.unite} : on observe que ${obtenu}. Que conclure ?`,
    ...qcm(rng, bonne, [
      {
        label: conforme
          ? 'il y a un écart : le résultat obtenu n’est pas celui attendu'
          : 'le résultat est conforme : cet essai ne montre pas d’écart',
        why: `Pour ${mesure} ${b.unite}, le résultat attendu est : « ${attendu} ». Compare avec l’observation.`,
      },
      {
        label: 'on ne peut rien comparer, car le besoin ne prévoit rien dans ce cas',
        why: 'Le besoin dit quoi faire au-dessus du seuil et dans tous les autres cas.',
      },
      {
        label: 'le programme est prouvé juste pour toutes les valeurs',
        why: 'Un seul essai ne vérifie qu’une situation.',
      },
    ]),
    hint: 'Commence par trouver ce que le besoin prévoit pour cette valeur.',
    steps: [
      `Cherche dans le besoin le cas ${mesure} ${b.unite} : « ${attendu} ».`,
      `Compare avec ce que l’on observe : « ${obtenu} ».`,
      `Conclus : **${bonne}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BANCS);
  if (rng.int(0, 2) === 0) {
    return {
      prompt: `Pendant le test d’${b.objet}, le résultat obtenu est différent du résultat attendu. Quel mot de la leçon, commençant par « é », désigne cette différence ?`,
      ...saisie(
        ['écart', 'un écart', 'l’écart', 'ecart', 'un ecart'],
        [
          ['protocole', 'Le protocole prévoit les essais à faire : ce n’est pas une différence.'],
          ['besoin', 'Le besoin dit ce que le système doit faire.'],
        ],
      ),
      hint: 'Cherche le nom de la différence entre ce que l’on voulait et ce que l’on observe.',
      steps: [
        'Compare le résultat obtenu avec le résultat attendu.',
        'Cherche le mot de la leçon qui nomme leur différence.',
        'Écris le mot **écart**.',
      ],
      targetSeconds: 30,
    };
  }
  const suite = [
    'exécuter le programme dans la situation à essayer',
    'relever le résultat obtenu',
    'comparer avec le résultat attendu et constater un écart',
    'modifier le programme pour corriger cet écart',
    'refaire le même essai avec le programme modifié',
  ];
  return {
    prompt: `Pour ${b.objet}, le résultat attendu est déjà écrit. Range les étapes de la mise au point dans l’ordre.`,
    answer: ordre(rng, suite),
    hint: 'On ne corrige qu’après avoir constaté un problème, et on vérifie la correction à la fin.',
    steps: [
      'Commence par l’essai : exécute le programme, puis note le résultat obtenu.',
      'Compare ensuite ; corrige seulement si tu vois un écart.',
      'Termine en refaisant l’essai pour vérifier la correction.',
      'Range ainsi : **exécuter → relever → comparer → modifier → refaire**.',
    ],
    targetSeconds: 60,
  };
};

const programmeSeuil = (b: Banc, seuil: number, comparaison: '>' | '≥' = '>') => [
  'répéter indéfiniment',
  `    si ${b.grandeur} ${comparaison} ${seuil} ${b.unite} alors`,
  `        ordre : ${b.marche}`,
  '    sinon',
  `        ordre : ${b.arret}`,
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BANCS);
  const seuil = rng.pick(b.seuils);
  const faux = seuil + rng.pick([4, 5, 6]);
  const figure = { kind: 'document' as const, title: 'Programme à tester', lines: programmeSeuil(b, faux) };
  if (rng.int(0, 1) === 0) {
    // Entre les deux seuils, l'essai montre un écart ; en dehors, le résultat est conforme.
    const mesure = rng.pick([
      rng.int(seuil + 1, faux - 1),
      rng.int(seuil + 1, faux - 1),
      seuil - rng.int(2, 6),
      faux + rng.int(2, 6),
    ]);
    const obtenu = mesure > faux;
    const conforme = obtenu === mesure > seuil;
    const issue = (action: boolean, ok: boolean) =>
      `${action ? b.marche : b.arret} : c’est ${ok ? 'conforme' : 'non conforme'} au besoin`;
    const lecture = `Dans le programme, la condition « ${b.grandeur} > ${faux} ${b.unite} » est ${obtenu ? 'vraie' : 'fausse'} à ${mesure} ${b.unite}.`;
    const attendu = `À ${mesure} ${b.unite}, le besoin demande : « ${mesure > seuil ? b.marche : b.arret} ».`;
    const bonne = issue(obtenu, conforme);
    return {
      prompt: `${besoinDe(b, seuil)} Essai à ${mesure} ${b.unite} : d’après le programme, qu’obtient-on, et est-ce conforme au besoin ?`,
      figure,
      ...qcm(rng, bonne, [
        { label: issue(obtenu, !conforme), why: attendu },
        { label: issue(!obtenu, true), why: lecture },
        { label: issue(!obtenu, false), why: lecture },
      ]),
      hint: 'Lis d’abord la condition du programme, puis compare avec le besoin.',
      steps: [
        `Lis le programme : ${mesure} > ${faux} est ${obtenu ? 'vrai' : 'faux'}.`,
        `Lis le besoin à ${mesure} ${b.unite} : « ${mesure > seuil ? b.marche : b.arret} ».`,
        `Compare les deux et choisis : **${bonne}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const revele = seuil + rng.int(1, 3);
  const essais = [seuil - rng.int(2, 6), revele, faux + rng.int(2, 6)];
  const bonne = `${revele} ${b.unite}`;
  return {
    prompt: `${besoinDe(b, seuil)} Parmi ces valeurs d’essai, laquelle fait apparaître l’erreur du programme ?`,
    figure,
    ...qcm(
      rng,
      bonne,
      essais
        .filter((v) => v !== revele)
        .map((v) => ({
          label: `${v} ${b.unite}`,
          why: `À ${v} ${b.unite}, le programme fait la même chose que ce que demande le besoin.`,
        })),
    ),
    hint: 'Cherche une valeur située entre le seuil demandé et le seuil écrit dans le programme.',
    steps: [
      `Compare les seuils : le besoin dit ${seuil}, le programme dit ${faux}.`,
      'Cherche la valeur située entre ces deux seuils.',
      `Choisis **${bonne}**.`,
    ],
    targetSeconds: 60,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BANCS);
  const seuil = rng.pick(b.seuils);
  // Le besoin inclut la valeur du seuil ; le programme l'exclut : seul l'essai à la limite le montre.
  const essais = rng.shuffle([seuil - 5, seuil, seuil + 5]);
  const etat = (action: boolean) => (action ? b.marche : b.arret);
  const lines = [
    `Besoin : à partir de ${seuil} ${b.unite} (${seuil} compris), ${b.marche} ; en dessous, ${b.arret}.`,
    ...programmeSeuil(b, seuil),
    ...essais.map((v, i) => `Essai ${i + 1} : mesure ${v} ${b.unite} → obtenu : ${etat(v > seuil)}.`),
  ];
  const figure = { kind: 'document' as const, title: `Dossier de test : ${b.objet}`, lines };
  if (rng.int(0, 1) === 0) {
    const rang = essais.indexOf(seuil) + 1;
    const bonne = `l’essai ${rang}`;
    return {
      prompt: `Compare chaque essai au besoin (seuil de ${seuil} ${b.unite}). Quel essai montre un écart ?`,
      figure,
      ...qcm(
        rng,
        bonne,
        [1, 2, 3]
          .filter((i) => i !== rang)
          .map((i) => ({
            label: `l’essai ${i}`,
            why: `Dans l’essai ${i}, le résultat obtenu est celui que demande le besoin.`,
          })),
      ),
      hint: 'Que demande le besoin quand la mesure est exactement égale au seuil ?',
      steps: [
        `Lis le besoin : à ${seuil} ${b.unite} pile, ${b.marche}.`,
        `Regarde le programme : la condition « ${seuil} > ${seuil} » est fausse.`,
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 75,
    };
  }
  const bonne = `remplacer la condition par « ${b.grandeur} ≥ ${seuil} ${b.unite} »`;
  return {
    prompt: `Les essais montrent un écart à la limite de ${seuil} ${b.unite}. Quelle modification rend le programme conforme au besoin ?`,
    figure,
    ...qcm(rng, bonne, [
      {
        label: `remplacer la condition par « ${b.grandeur} > ${seuil + 1} ${b.unite} »`,
        why: `Avec ce seuil, à ${seuil} ${b.unite} la condition reste fausse.`,
      },
      {
        label: `remplacer la condition par « ${b.grandeur} < ${seuil} ${b.unite} »`,
        why: 'La condition serait inversée : l’action aurait lieu en dessous du seuil.',
      },
      { label: 'supprimer l’essai qui pose problème', why: 'Cacher l’essai ne corrige pas le programme.' },
    ]),
    hint: '« À partir de » inclut la valeur elle-même.',
    steps: [
      `Repère la règle : la valeur ${seuil} doit déclencher l’action.`,
      'Cherche le signe « ≥ », qui veut dire « supérieur ou égal à ».',
      `Choisis : **${bonne}**, puis refais les essais.`,
    ],
    targetSeconds: 70,
  };
};

export const testsProgramme = notion(
  {
    id: 't5-tester-programme',
    title: 'Tester un programme',
    memo: [
      'Un **test** compare le résultat obtenu au résultat attendu ; une différence est un **écart**.',
      'En cas d’écart, modifie le programme puis refais les essais prévus par le **protocole**.',
      'Exemple : pour une lampe à allumer à partir de 18 h, essaie avant, à 18 h pile et après.',
    ],
    attendu: 'Analyser un programme simple fourni et tester s’il répond au besoin ou au problème posé',
    sources: [],
    version: 2,
    sens: [
      {
        type: 'usage',
        text: 'Tester puis corriger un programme permet qu’il réponde au besoin.',
        source: PROGRAMME,
        citation:
          'Une phase de tests et de mise au point permet d’aboutir à un programme répondant aux besoins spécifiés.',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
