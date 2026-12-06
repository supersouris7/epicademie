import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { maj, notion, qcm } from './outils.ts';

// ——— Conditions : instruction conditionnelle, sinon, opérateurs ET / OU / NON, conditions enchaînées ———

const REGLES: readonly { cond: string; action: string }[] = [
  { cond: 'un obstacle est proche', action: 's’arrêter' },
  { cond: 'la luminosité est faible', action: 'allumer la lampe' },
  { cond: 'la porte est ouverte', action: 'faire sonner l’alarme' },
  { cond: 'le niveau d’eau est trop bas', action: 'démarrer la pompe' },
  { cond: 'la batterie est presque vide', action: 'afficher un avertissement' },
];
const BOUCLES = [
  'répéter 4 fois : avancer',
  'répéter 10 fois : faire clignoter la DEL',
  'répéter 3 fois : émettre un bip',
];
const EVENEMENTS = [
  'quand on appuie sur le bouton : allumer la DEL',
  'quand un message arrive : afficher le texte',
  'quand la minuterie se termine : faire sonner le réveil',
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const reg = rng.pick(REGLES);
  const bonne = `si ${reg.cond}, alors ${reg.action}`;
  return {
    prompt: 'Trois lignes figurent dans des programmes différents. Choisis l’instruction conditionnelle.',
    ...qcm(rng, maj(bonne), [
      { label: maj(rng.pick(BOUCLES)), why: 'C’est une boucle : elle répète des instructions, sans condition.' },
      {
        label: maj(rng.pick(EVENEMENTS)),
        why: 'C’est un événement qui déclenche une séquence : on ne teste pas de condition.',
      },
    ]),
    hint: 'Une instruction conditionnelle commence par « si » : elle n’agit que si quelque chose est vrai.',
    steps: [
      'Lis les trois lignes une par une.',
      'Cherche celle qui teste une condition avec « si … alors ».',
      `Choisis **${maj(bonne)}**.`,
    ],
    targetSeconds: 30,
  };
};

interface Mesure {
  readonly condition: (s: number) => string;
  readonly vrai: (v: number, s: number) => boolean;
  readonly valeurs: readonly number[];
  readonly seuils: readonly number[];
  readonly unite: string;
  readonly mesure: string;
  readonly a: string;
  readonly b: string;
}

const MESURES: readonly Mesure[] = [
  {
    condition: (s) => `la température dépasse ${s} °C`,
    vrai: (v, s) => v > s,
    valeurs: [12, 18, 22, 27, 31, 36],
    seuils: [20, 25, 30],
    unite: '°C',
    mesure: 'La température mesurée est de',
    a: 'le ventilateur démarre',
    b: 'le ventilateur reste arrêté',
  },
  {
    condition: (s) => `la luminosité est inférieure à ${s} lux`,
    vrai: (v, s) => v < s,
    valeurs: [40, 90, 150, 320, 480],
    seuils: [100, 200, 300],
    unite: 'lux',
    mesure: 'La luminosité mesurée est de',
    a: 'la lampe s’allume',
    b: 'la lampe reste éteinte',
  },
  {
    condition: (s) => `la distance mesurée est inférieure à ${s} cm`,
    vrai: (v, s) => v < s,
    valeurs: [8, 15, 35, 60, 90],
    seuils: [20, 30, 50],
    unite: 'cm',
    mesure: 'La distance mesurée est de',
    a: 'le robot s’arrête',
    b: 'le robot avance',
  },
  {
    condition: (s) => `l’humidité de la terre est inférieure à ${s} %`,
    vrai: (v, s) => v < s,
    valeurs: [15, 25, 45, 55, 70],
    seuils: [30, 40, 50],
    unite: '%',
    mesure: 'L’humidité mesurée est de',
    a: 'la pompe démarre',
    b: 'la pompe reste arrêtée',
  },
];

/** Valeur éloignée du seuil (pas de cas limite à ce niveau). */
const loin = (rng: Rng, m: Mesure, s: number) => rng.pick(m.valeurs.filter((v) => v !== s));

const niveau2 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MESURES);
  const s = rng.pick(m.seuils);
  const v = loin(rng, m, s);
  const ok = m.vrai(v, s);
  const bonne = maj(ok ? m.a : m.b);
  const fausse = maj(ok ? m.b : m.a);
  return {
    prompt: `Un programme contient : « si ${m.condition(s)} alors ${m.a}, sinon ${m.b} ». ${m.mesure} ${v} ${m.unite}. Choisis ce que fait le programme.`,
    ...qcm(rng, bonne, [
      {
        label: fausse,
        why: ok
          ? 'Ici la condition est vraie : c’est la première action qui s’exécute.'
          : 'Ici la condition est fausse : c’est l’action du « sinon » qui s’exécute.',
      },
      { label: 'Les deux actions', why: 'Avec « sinon », une seule des deux actions s’exécute, jamais les deux.' },
      {
        label: 'Aucune des deux actions',
        why: 'L’une des deux actions s’exécute toujours : la condition est vraie ou fausse.',
      },
    ]),
    hint: 'Compare la mesure au seuil : la condition est-elle vraie ou fausse ?',
    steps: [
      `Repère la condition et la mesure : ${v} ${m.unite}.`,
      `Compare : la condition est ${ok ? 'vraie' : 'fausse'}, donc le programme choisit ${ok ? 'l’action du « alors »' : 'l’action du « sinon »'}.`,
      `Choisis **${bonne}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MESURES);
  const s = rng.pick(m.seuils);
  const n = rng.int(5, 6);
  const releves = rng.shuffle(m.valeurs.filter((v) => v !== s)).slice(0, n);
  const k = releves.filter((v) => m.vrai(v, s)).length;
  return {
    prompt:
      'Le programme traite chaque mesure de la liste, une par une, avec la règle ci-dessous. Écris la valeur de « alertes » à la fin.',
    figure: {
      kind: 'document',
      title: 'Programme',
      lines: [
        'alertes ← 0',
        `Pour chaque mesure : si ${m.condition(s)}, alors alertes ← alertes + 1`,
        `Mesures reçues (${m.unite}) : ${releves.join(' ; ')}`,
      ],
    },
    answer: num(k),
    traps: traps(r(k), [
      [releves.length, 'Toutes les mesures ne comptent pas : seules celles qui rendent la condition vraie ajoutent 1.'],
      [releves.length - k, 'Tu as compté les mesures qui ne respectent pas la condition : relis le sens du test.'],
      [k + 1, 'Relis chaque mesure : compare-la au seuil une par une.'],
    ]),
    hint: 'Teste chaque mesure l’une après l’autre et coche celles pour lesquelles la condition est vraie.',
    steps: [
      'Relis la condition et le seuil.',
      'Vérifie chaque mesure : la condition est-elle vraie ? Coche celles qui la rendent vraie.',
      `Compte les mesures cochées : **${k}**.`,
    ],
    targetSeconds: 55,
  };
};

type Booleen = 'activee' | 'porte' | 'fenetre' | 'toit';

interface Cas {
  readonly regle: (s: number) => string;
  readonly action: string;
  readonly ligne: (v: Releve, s: number) => string;
  readonly test: (v: Releve, s: number, variante: 'normal' | 'ou' | 'sans-non' | 'strict') => boolean;
  readonly seuils: readonly number[];
}

interface Releve {
  readonly t: number;
  readonly b: Record<Booleen, boolean>;
}

const CAS: readonly Cas[] = [
  {
    regle: () => 'l’alarme est activée ET la porte est ouverte',
    action: 'la sirène sonne',
    ligne: (v) => `alarme ${v.b.activee ? 'activée' : 'désactivée'}, porte ${v.b.porte ? 'ouverte' : 'fermée'}`,
    test: (v, _s, variante) => (variante === 'ou' ? v.b.activee || v.b.porte : v.b.activee && v.b.porte),
    seuils: [0],
  },
  {
    regle: () => 'la porte est ouverte OU la fenêtre est ouverte',
    action: 'la lampe d’entrée s’allume',
    ligne: (v) => `porte ${v.b.porte ? 'ouverte' : 'fermée'}, fenêtre ${v.b.fenetre ? 'ouverte' : 'fermée'}`,
    test: (v, _s, variante) => (variante === 'ou' ? v.b.porte && v.b.fenetre : v.b.porte || v.b.fenetre),
    seuils: [0],
  },
  {
    regle: (s) => `la température est supérieure ou égale à ${s} °C ET NON (le toit est ouvert)`,
    action: 'le toit s’ouvre',
    ligne: (v) => `température ${v.t} °C, toit ${v.b.toit ? 'ouvert' : 'fermé'}`,
    test: (v, s, variante) => {
      const chaud = variante === 'strict' ? v.t > s : v.t >= s;
      return variante === 'sans-non' ? chaud && v.b.toit : variante === 'ou' ? chaud || !v.b.toit : chaud && !v.b.toit;
    },
    seuils: [26, 28, 30],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const cas = rng.pick(CAS);
    const s = rng.pick(cas.seuils);
    const releves: Releve[] = Array.from({ length: 6 }, (_, i) => ({
      t: i === 0 && cas.seuils[0] !== 0 ? s : s + rng.int(-4, 4),
      b: {
        activee: rng.int(0, 1) === 1,
        porte: rng.int(0, 1) === 1,
        fenetre: rng.int(0, 1) === 1,
        toit: rng.int(0, 1) === 1,
      },
    }));
    const compte = (variante: 'normal' | 'ou' | 'sans-non' | 'strict') =>
      releves.filter((v) => cas.test(v, s, variante)).length;
    const k = compte('normal');
    if (k < 1 || k > 4) continue;
    const ordre = rng.shuffle(releves);
    return {
      prompt: `À chaque relevé, le programme teste la condition ci-dessous. Écris combien de relevés font que ${cas.action}.`,
      figure: {
        kind: 'document',
        title: `Condition : ${cas.regle(s)}`,
        lines: ordre.map((v, i) => `Relevé ${i + 1} : ${cas.ligne(v, s)}.`),
      },
      answer: num(k),
      traps: traps(r(k), [
        [
          compte('ou'),
          'ET exige que les deux conditions soient vraies ; OU en exige une seule : ne confonds pas les deux.',
        ],
        [compte('sans-non'), 'NON inverse la condition : « NON (toit ouvert) » veut dire toit fermé.'],
        [compte('strict'), '« Supérieur ou égal » inclut le seuil lui-même : une température égale au seuil compte.'],
        [ordre.length, 'Tous les relevés ne déclenchent pas l’action : teste-les un par un.'],
      ]),
      hint: 'Pour chaque relevé, dis si chaque partie de la condition est vraie, puis applique ET, OU ou NON.',
      steps: [
        'Lis la condition : repère ET, OU ou NON, et chaque partie à tester.',
        'Pour chaque relevé, note vrai ou faux pour chaque partie, puis applique l’opérateur.',
        `Compte les relevés où toute la condition est vraie : **${k}**.`,
      ],
      targetSeconds: 80,
    };
  }
};

interface Chaine {
  readonly v: string;
  readonly nom: string;
  readonly sens: '<' | '>';
  readonly seuils: readonly [number, number, number][];
  readonly drapeau: string;
  readonly vrai: string;
  readonly faux: string;
}

const CHAINES: readonly Chaine[] = [
  {
    v: 'puissance',
    nom: 'du chauffage',
    sens: '<',
    seuils: [
      [12, 16, 19],
      [10, 14, 18],
    ],
    drapeau: 'pièce vide',
    vrai: 'la pièce est vide',
    faux: 'la pièce est occupée',
  },
  {
    v: 'vitesse',
    nom: 'du ventilateur',
    sens: '>',
    seuils: [
      [32, 28, 24],
      [34, 30, 26],
    ],
    drapeau: 'fenêtre ouverte',
    vrai: 'la fenêtre est ouverte',
    faux: 'la fenêtre est fermée',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CHAINES);
  const [a, b, d] = rng.pick(c.seuils);
  const avant = (t: number, x: number) => (c.sens === '<' ? t < x : t > x);
  const drapeau = rng.int(0, 1) === 1;
  // Température tirée dans une zone différente à chaque graine, au plus près des seuils.
  const bornes = c.sens === '<' ? [a - 3, a + 2, b + 1, d + 3] : [a + 3, a - 2, b - 1, d - 3];
  const t = rng.pick(bornes);
  const valeur = (t0: number) => (avant(t0, a) ? 3 : avant(t0, b) ? 2 : avant(t0, d) ? 1 : 0);
  const base = valeur(t);
  const final = drapeau && base > 1 ? base - 1 : base;
  // Erreur typique : toutes les conditions testées l'une après l'autre sans « sinon » (la dernière vraie l'emporte).
  const sansSinon = avant(t, d) ? 1 : avant(t, b) ? 2 : avant(t, a) ? 3 : 0;
  const op = c.sens;
  return {
    prompt: `Lis le programme ${c.nom}. La température est de ${t} °C et ${drapeau ? c.vrai : c.faux}. Écris la valeur de « ${c.v} » à la fin.`,
    figure: {
      kind: 'document',
      title: 'Programme',
      lines: [
        `${c.v} ← 0`,
        `si température ${op} ${a} : ${c.v} ← 3`,
        `sinon si température ${op} ${b} : ${c.v} ← 2`,
        `sinon si température ${op} ${d} : ${c.v} ← 1`,
        `si ${c.drapeau} = vrai ET ${c.v} > 1 : ${c.v} ← ${c.v} − 1`,
      ],
    },
    answer: num(final),
    traps: traps(r(final), [
      [base, 'La dernière ligne a aussi son test : si ses deux parties sont vraies, la valeur baisse de 1.'],
      [
        drapeau && sansSinon > 1 ? sansSinon - 1 : sansSinon,
        'Avec « sinon si », dès qu’un test est vrai, les suivants sont ignorés.',
      ],
      [drapeau ? final + 1 : final - 1, 'Relis le dernier test : ET exige que les deux parties soient vraies.'],
    ]),
    hint: 'Teste les lignes dans l’ordre ; dès qu’un test « si » ou « sinon si » est vrai, saute les « sinon si » suivants.',
    steps: [
      `Compare ${t} °C aux seuils, dans l’ordre, jusqu’au premier test vrai : « ${c.v} » vaut alors ${base}.`,
      `Vérifie la dernière ligne : ${c.drapeau} est ${drapeau ? 'vrai' : 'faux'} et ${c.v} ${base > 1 ? 'dépasse 1' : 'ne dépasse pas 1'}.`,
      `Écris la valeur finale : **${final}**.`,
    ],
    targetSeconds: 90,
  };
};

export const conditions3e = notion(
  {
    id: 't3-conditions',
    title: 'Conditions et opérateurs logiques',
    memo: [
      'Une **instruction conditionnelle** n’exécute ses actions que si sa **condition** est vraie ; « sinon » prévoit l’autre cas.',
      'Une condition vaut vrai ou faux : c’est un **booléen**.',
      'Les **opérateurs logiques** les combinent : ET exige les deux conditions vraies, OU en exige une seule, NON inverse.',
    ],
    classe: '3e',
    attendu: 'opérateurs arithmétiques et logiques (ET, OU, NON)',
    sources: ['maths-cycle4-2026'],
    sens: [
      {
        type: 'usage',
        text: 'Un programme choisit quoi faire selon une mesure, par exemple ouvrir une fenêtre s’il fait chaud.',
        source: PROGRAMME,
        citation: 'instruction conditionnelle',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
