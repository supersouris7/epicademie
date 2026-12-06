import type { Rng } from '../rng.ts';
import { choose, draw, gen, journal, must, num, order, sort, table, yesNo } from './cards.ts';
import type { Campaign, CardDef, Term } from './model.ts';

/**
 * Quartier Technologie (orange) : passerelle, éolienne, toit solaire. Notions : technologie cycle 4 (besoin, cahier des
 * charges, matériaux, chaîne d'énergie) et physique-chimie cycle 4 (énergie, puissance, durée), moyenne. Sources à vérifier.
 */

const T = {
  cdc: { word: 'cahier des charges', definition: 'la liste de ce que l’objet doit faire et respecter.' },
  exigence: { word: 'exigence', definition: 'ce qui est indispensable : sans cela, l’objet est refusé.' },
  souhait: { word: 'souhait', definition: 'ce qui serait bien, mais qui n’est pas obligatoire.' },
  prototype: { word: 'prototype', definition: 'un premier modèle qu’on teste avant de fabriquer pour de bon.' },
  moyenne: { word: 'moyenne', definition: 'la somme des valeurs divisée par leur nombre.' },
  wh: { word: 'wattheure (Wh)', definition: 'l’unité d’énergie : 1 W pendant 1 h.' },
  puissance: { word: 'puissance (W)', definition: 'ce qu’un appareil utilise à chaque instant.' },
} as const satisfies Record<string, Term>;

// ——— Atelier de fabrication ——————————————————————————————————————————————

function atelier1(rng: Rng): Campaign {
  const kg = rng.pick([100, 150, 200]);
  const m = rng.pick([4, 5, 6]);
  const must = rng
    .shuffle([
      {
        t: `Elle doit supporter ${kg} kg.`,
        why: `Tu l’as rangée en souhait : le constructeur l’oublie, la passerelle plie sous ${kg} kg et tombe dans le ruisseau.`,
      },
      {
        t: `Elle doit mesurer au moins ${m} m de long.`,
        why: `Tu l’as rangée en souhait : la passerelle sort de l’atelier trop courte et n’atteint pas l’autre rive.`,
      },
      { t: 'Elle doit résister à la pluie.', why: 'Tu l’as rangée en souhait : le bois pourrit en un hiver.' },
      {
        t: 'Elle doit avoir une rambarde.',
        why: 'Tu l’as rangée en souhait : sans rambarde, un étudiant glisse dans l’eau.',
      },
    ])
    .slice(0, 2);
  const nice = rng
    .shuffle([
      {
        t: 'Elle est de couleur orange.',
        why: 'Tu l’as rangée en exigence : la passerelle est refusée parce qu’elle est verte, alors qu’elle tient très bien.',
      },
      {
        t: 'Elle a des petits lampions décoratifs.',
        why: 'Tu l’as rangée en exigence : le chantier s’arrête, faute de lampions, alors que la passerelle est solide.',
      },
      {
        t: 'Elle porte un banc au milieu.',
        why: 'Tu l’as rangée en exigence : la passerelle est refusée sans banc, alors qu’on peut traverser sans.',
      },
    ])
    .slice(0, 2);
  const mix = rng.shuffle([...must.map((x) => ({ ...x, ex: true })), ...nice.map((x) => ({ ...x, ex: false }))]);
  const cards: CardDef[] = mix.map((x, i) =>
    sort(
      {
        id: `t${i + 1}`,
        intro:
          i === 0
            ? 'Le campus a besoin d’une passerelle sur le ruisseau. Avant de la fabriquer, on écrit le cahier des charges.'
            : null,
        prompt: `Exigence ou souhait ? « ${x.t} »`,
        terms: i === 0 ? [T.cdc, T.exigence, T.souhait] : [],
      },
      [
        { id: 'exigence', label: 'Exigence' },
        { id: 'souhait', label: 'Souhait' },
      ],
      x.ex ? 'exigence' : 'souhait',
      x.why,
    ),
  );
  cards.push(
    choose(
      rng,
      { id: 'sert', prompt: 'À quoi sert le cahier des charges ?' },
      { label: 'À écrire ce que la passerelle doit respecter avant de la fabriquer' },
      [
        {
          label: 'À dessiner la passerelle terminée',
          why: 'Le dessin vient après : sans liste d’exigences, on ne sait pas quoi dessiner.',
        },
        {
          label: 'À choisir la couleur de la peinture',
          why: 'La couleur est un souhait parmi d’autres : le cahier des charges décrit surtout l’indispensable.',
        },
      ],
    ),
  );
  return {
    cards,
    journal: journal(
      `J’ai décidé de séparer les exigences (par ex. ${kg} kg) des souhaits.`,
      'Je me suis appuyé sur le cahier des charges de la passerelle.',
    ),
  };
}

interface Material {
  readonly name: string;
  readonly mass: number;
  readonly solid: number;
  readonly price: number;
  readonly recyclable: boolean;
}
/** Propriétés approchées de matériaux courants (ordres de grandeur, au mètre de passerelle). */
const MATERIALS: readonly Material[] = [
  { name: 'Bois', mass: 6, solid: 3, price: 20, recyclable: true },
  { name: 'Acier', mass: 12, solid: 5, price: 40, recyclable: true },
  { name: 'Aluminium', mass: 4, solid: 4, price: 60, recyclable: true },
  { name: 'Plastique', mass: 3, solid: 2, price: 15, recyclable: false },
];

interface Rule {
  readonly text: string;
  readonly ok: (m: Material) => boolean;
  /** Pourquoi un matériau est écarté par cette règle. */
  readonly fail: string;
}
const RULES = {
  solid: {
    text: 'solidité d’au moins 4 sur 5',
    ok: (m: Material) => m.solid >= 4,
    fail: 'sa solidité est inférieure à 4',
  },
  light: {
    text: 'masse de 8 kg le mètre au plus',
    ok: (m: Material) => m.mass <= 8,
    fail: 'il pèse plus de 8 kg le mètre',
  },
  cheap50: {
    text: 'prix de 50 € le mètre au plus',
    ok: (m: Material) => m.price <= 50,
    fail: 'son prix dépasse 50 € le mètre',
  },
  cheap25: {
    text: 'prix de 25 € le mètre au plus',
    ok: (m: Material) => m.price <= 25,
    fail: 'son prix dépasse 25 € le mètre',
  },
  recycle: { text: 'recyclable', ok: (m: Material) => m.recyclable, fail: 'il n’est pas recyclable' },
} as const satisfies Record<string, Rule>;
/** Cahiers des charges possibles : chacun désigne exactement un matériau (vérifié par les tests). */
export const CDC_VARIANTS: readonly { readonly rules: readonly Rule[]; readonly answer: string }[] = [
  { rules: [RULES.solid, RULES.light, RULES.recycle], answer: 'Aluminium' },
  { rules: [RULES.solid, RULES.cheap50, RULES.recycle], answer: 'Acier' },
  { rules: [RULES.cheap25, RULES.recycle], answer: 'Bois' },
];
export const CDC_MATERIALS = MATERIALS;

function atelier2(rng: Rng): Campaign {
  const variant = rng.pick(CDC_VARIANTS);
  const mats = rng.shuffle(MATERIALS);
  const right = must(mats.find((m) => variant.rules.every((r) => r.ok(m))));
  const fail = (m: Material) => variant.rules.find((r) => !r.ok(m))?.fail ?? '';
  const rel = table(
    'Matériaux possibles pour la passerelle (par mètre)',
    ['Matériau', 'Masse (kg)', 'Solidité (sur 5)', 'Prix (€)', 'Recyclable'],
    mats.map((m) => [m.name, m.mass, m.solid, m.price, m.recyclable ? 'oui' : 'non']),
  );
  const wrong = mats.filter((m) => m !== right);
  const n = rng.int(3, 6);
  const nonOk = rng.pick(wrong);
  const cards = [
    choose(
      rng,
      {
        id: 'choix',
        intro: `Cahier des charges : ${variant.rules.map((r) => r.text).join(' ; ')}.`,
        table: rel,
        prompt: 'Quel matériau respecte tout le cahier des charges ?',
      },
      { label: right.name },
      rng
        .shuffle(wrong)
        .slice(0, 2)
        .map((m) => ({
          label: m.name,
          why: `${m.name} est écarté : ${fail(m)}. Un seul critère manqué suffit à le refuser.`,
        })),
    ),
    num(
      rng,
      { id: 'cout', table: rel, prompt: `Combien coûtent ${n} m de ${right.name.toLowerCase()} ?` },
      n * right.price,
      [
        [right.price, `Tu as lu le prix d’un seul mètre (${right.price} €), pas de ${n} m.`],
        [right.price + n, `Tu as additionné ${right.price} et ${n} au lieu de multiplier.`],
      ],
      ' €',
    ),
    yesNo(
      { id: 'vf1', table: rel, prompt: `${nonOk.name} respecte le cahier des charges.` },
      'faux',
      `Tu commandes ${nonOk.name.toLowerCase()} : à la livraison, on voit que ${fail(nonOk)}. La commande est refusée.`,
    ),
    yesNo(
      { id: 'vf2', table: rel, prompt: `${right.name} respecte le cahier des charges.` },
      'vrai',
      `Tu écartes ${right.name.toLowerCase()} : pourtant tous les critères sont respectés (solidité ${right.solid}, ${right.price} €, ${right.mass} kg).`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai choisi ${right.name.toLowerCase()} pour la passerelle.`,
      'Je me suis appuyé sur le tableau des matériaux : solidité, prix, masse, recyclage.',
    ),
  };
}

function atelier3(rng: Rng): Campaign {
  const a = rng.pick([60, 70, 80, 90, 100]);
  const gain = rng.pick([40, 50, 60, 70, 80]);
  const b = a + gain;
  const need = a + rng.pick([10, 20, 30]);
  const rel = table(
    'Essai de charge de deux prototypes de passerelle',
    ['Prototype', 'Charge maximale (kg)'],
    [
      ['Sans triangle', a],
      ['Avec triangle', b],
    ],
  );
  const cards = [
    num(
      rng,
      {
        id: 'lire',
        table: rel,
        intro: 'On teste deux prototypes : on charge la passerelle jusqu’à ce qu’elle plie.',
        prompt: 'Quelle charge maximale supporte le prototype avec triangle ?',
        terms: [T.prototype],
      },
      b,
      [
        [a, `${a} kg est la charge du prototype sans triangle.`],
        [a + b, 'Tu as additionné les deux charges au lieu de lire la bonne ligne.'],
      ],
      ' kg',
    ),
    choose(
      rng,
      {
        id: 'choix',
        table: rel,
        prompt: `La passerelle doit supporter ${need} kg. Quel prototype gardes-tu ?`,
        kind: 'recommandation',
      },
      { label: 'Celui avec triangle' },
      [
        {
          label: 'Celui sans triangle',
          why: `Le prototype sans triangle plie à ${a} kg : à ${need} kg, il casse devant les étudiants.`,
        },
      ],
      'recommandation',
    ),
    num(
      rng,
      { id: 'gain', table: rel, prompt: 'Combien de kg de plus la passerelle supporte-t-elle grâce au triangle ?' },
      gain,
      [
        [b, `${b} kg est la charge avec triangle, pas le gain.`],
        [gain + 10, `Retire bien ${a} de ${b} : le gain est de ${gain} kg.`],
      ],
      ' kg',
    ),
    choose(
      rng,
      { id: 'pourquoi', prompt: 'Pourquoi renforcer la passerelle avec un triangle ?' },
      { label: 'Le triangle ne se déforme pas : il garde la forme sous la charge' },
      [
        {
          label: 'Il rend la passerelle plus légère',
          why: 'Ajouter des barres n’allège pas : la passerelle pèse un peu plus.',
        },
        {
          label: 'Il rend la passerelle plus jolie',
          why: 'Le test le montre : la différence est la charge supportée, pas l’apparence.',
        },
      ],
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé de renforcer la passerelle avec un triangle : +${gain} kg.`,
      'Je me suis appuyé sur la charge maximale mesurée sur deux prototypes.',
    ),
  };
}

// ——— Éolienne ————————————————————————————————————————————————————————————

const CHAINS = [
  {
    source: 'Le vent souffle',
    steps: [
      'Le vent souffle',
      'Les pales tournent',
      'Le générateur produit du courant',
      'Le câble transporte l’électricité',
      'La lampe s’allume',
    ],
    conv: 'Le générateur produit du courant',
    other: ['La lampe s’allume', 'Le câble transporte l’électricité'],
  },
  {
    source: 'L’eau du ruisseau coule',
    steps: [
      'L’eau du ruisseau coule',
      'La turbine tourne',
      'L’alternateur produit du courant',
      'Le câble transporte l’électricité',
      'La lampe s’allume',
    ],
    conv: 'L’alternateur produit du courant',
    other: ['La lampe s’allume', 'Le câble transporte l’électricité'],
  },
] as const;

function eolienne1(rng: Rng): Campaign {
  const c = rng.pick(CHAINS);
  const cards = [
    order(
      rng,
      {
        id: 'ordre',
        intro:
          'Le campus est dans le noir le soir. Pour l’éclairer, il faut une chaîne d’énergie : de la source jusqu’à la lampe.',
        prompt: 'Remets la chaîne d’énergie dans l’ordre, de la source à la lampe.',
      },
      c.steps,
      'La lampe reste éteinte : une étape est au mauvais endroit, l’énergie n’arrive pas jusqu’à la lampe.',
    ),
    choose(
      rng,
      { id: 'source', prompt: 'Quelle est la source d’énergie de cette chaîne ?' },
      { label: c.source },
      c.other.map((o) => ({ label: o, why: `« ${o} » est à la fin de la chaîne : l’énergie n’y commence pas.` })),
    ),
    choose(
      rng,
      { id: 'conv', prompt: 'Quelle étape transforme le mouvement en électricité ?' },
      { label: c.conv },
      c.other.map((o) => ({
        label: o,
        why: `« ${o} » ne produit pas de courant : sans le bon maillon, la lampe reste éteinte.`,
      })),
    ),
    choose(
      rng,
      { id: 'lampe', prompt: 'Que fait la lampe dans la chaîne ?' },
      { label: 'Elle transforme l’électricité en lumière' },
      [
        {
          label: 'Elle produit l’électricité',
          why: 'Une lampe consomme du courant : elle n’en produit pas. Le campus resterait dans le noir.',
        },
        {
          label: 'Elle transporte l’électricité',
          why: 'C’est le rôle du câble : la lampe est tout au bout de la chaîne.',
        },
      ],
    ),
  ];
  return {
    cards,
    journal: journal(
      'J’ai remis la chaîne d’énergie dans l’ordre, de la source à la lampe.',
      'Je me suis appuyé sur le rôle de chaque étape.',
    ),
  };
}

const SITES = ['Colline', 'Pré', 'Parking'] as const;

function eolienne2(rng: Rng): Campaign {
  const g = draw(
    () => {
      const means = rng.shuffle([12, 15, 18, 21, 24]).slice(0, 3);
      return SITES.map((name, k) => {
        const mean = means[k] ?? 12;
        const days = Array.from({ length: 4 }, () => rng.int(3, 36));
        const last = mean * 5 - days.reduce((s, x) => s + x, 0);
        return { name, mean, days: [...days, last] };
      });
    },
    (s) => {
      if (s.some((x) => x.days.some((d) => d < 3 || d > 40))) return false;
      const bestMean = s.reduce((a, b) => (b.mean > a.mean ? b : a));
      const bestDay = s.reduce((a, b) => (Math.max(...b.days) > Math.max(...a.days) ? b : a));
      const maxes = s.map((x) => Math.max(...x.days));
      const dayUnique = maxes.filter((m) => m === Math.max(...maxes)).length === 1;
      return bestMean.name !== bestDay.name && dayUnique && s.every((x) => new Set(x.days).size >= 4);
    },
  );
  const best = g.reduce((a, b) => (b.mean > a.mean ? b : a));
  const bestDay = g.reduce((a, b) => (Math.max(...b.days) > Math.max(...a.days) ? b : a));
  const rel = table(
    'Vitesse du vent (km/h) sur 5 jours',
    ['Site', 'Jour 1', 'Jour 2', 'Jour 3', 'Jour 4', 'Jour 5'],
    g.map((x) => [x.name, ...x.days]),
  );
  const ask = rng.pick(g.filter((x) => x.name !== best.name));
  const sum = (d: readonly number[]) => d.reduce((a, b) => a + b, 0);
  const cards = [
    num(
      rng,
      {
        id: 'moyenne',
        intro: 'Où poser l’éolienne ? On a relevé le vent pendant 5 jours sur trois sites.',
        table: rel,
        prompt: `Quelle est la vitesse moyenne du vent sur le site « ${ask.name} » ?`,
        terms: [T.moyenne],
      },
      ask.mean,
      [
        [
          Math.max(...ask.days),
          `Tu as pris le jour le plus venté (${Math.max(...ask.days)} km/h) : ce n’est pas une moyenne.`,
        ],
        [sum(ask.days), `Tu as additionné les 5 jours (${sum(ask.days)}) sans diviser par 5.`],
      ],
      ' km/h',
    ),
    choose(
      rng,
      { id: 'site', table: rel, prompt: 'Quel site a le meilleur vent en moyenne ?', kind: 'recommandation' },
      { label: best.name },
      g
        .filter((x) => x.name !== best.name)
        .map((x) => ({
          label: x.name,
          why: `${x.name} a ${x.mean} km/h en moyenne : l’éolienne y tournerait moins souvent qu’à ${best.name} (${best.mean} km/h).`,
        })),
      'recommandation',
    ),
    yesNo(
      {
        id: 'vf',
        table: rel,
        prompt: `Le site « ${bestDay.name} » a eu le jour le plus venté : il a donc forcément la meilleure moyenne.`,
      },
      'faux',
      `Tu poses l’éolienne à ${bestDay.name}, séduit par un seul jour de ${Math.max(...bestDay.days)} km/h. Les autres jours, elle tourne au ralenti : sa moyenne n’est que de ${bestDay.mean} km/h.`,
    ),
    num(
      rng,
      { id: 'moyenne2', table: rel, prompt: `Quelle est la vitesse moyenne du vent sur le site « ${best.name} » ?` },
      best.mean,
      [
        [
          Math.max(...best.days),
          `Tu as pris le jour le plus venté (${Math.max(...best.days)} km/h) : ce n’est pas une moyenne.`,
        ],
        [sum(best.days), `Tu as additionné les 5 jours (${sum(best.days)}) sans diviser par 5.`],
      ],
      ' km/h',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai posé l’éolienne sur le site « ${best.name} » : ${best.mean} km/h en moyenne.`,
      'Je me suis appuyé sur la moyenne de 5 jours, pas sur un seul jour.',
    ),
  };
}

function eolienne3(rng: Rng): Campaign {
  const t = rng.int(3, 8);
  const n = rng.int(2, 6);
  const e1 = 10 * t;
  const total = n * e1;
  const p2 = rng.pick([5, 15, 20, 25]);
  const t2 = rng.int(2, 6);
  const cards = [
    num(
      rng,
      {
        id: 'une',
        intro: 'L’énergie, c’est la puissance multipliée par la durée : E = P × t. Une lampe de 10 W reste allumée.',
        prompt: `Quelle énergie utilise une lampe de 10 W allumée pendant ${t} h ?`,
        terms: [T.puissance, T.wh],
      },
      e1,
      [
        [10 + t, `Tu as additionné 10 et ${t} au lieu de multiplier.`],
        [10 * t - 5, `La lampe de 10 W reste ${t} h : l’énergie est 10 × ${t}.`],
      ],
      ' Wh',
    ),
    num(
      rng,
      {
        id: 'nb',
        prompt: `L’éolienne a produit ${total} Wh. Combien de lampes de 10 W peut-elle alimenter pendant ${t} h ?`,
        kind: 'calcul',
      },
      n,
      [
        [n * t, `Tu as divisé par 10 seulement (${total} ÷ 10) : tu as oublié que chaque lampe reste ${t} h.`],
        [n * 10, `Tu as divisé par ${t} seulement (${total} ÷ ${t}) : tu as oublié la puissance de 10 W.`],
      ],
      ' lampes',
    ),
    choose(rng, { id: 'unite', prompt: 'Quelle unité mesure une énergie ?' }, { label: 'Le wattheure (Wh)' }, [
      {
        label: 'Le watt (W)',
        why: 'Le watt mesure une puissance (à chaque instant), pas une quantité d’énergie sur une durée.',
      },
      { label: 'Le kilogramme (kg)', why: 'Le kilogramme mesure une masse : rien à voir avec l’électricité.' },
    ]),
    num(
      rng,
      { id: 'calc', prompt: `Une lampe de ${p2} W reste allumée ${t2} h. Quelle énergie utilise-t-elle ?` },
      p2 * t2,
      [
        [p2 + t2, `Tu as additionné ${p2} et ${t2} au lieu de multiplier.`],
        [p2 * t2 + 10, `Il suffit de multiplier la puissance par la durée : ${p2} × ${t2}.`],
      ],
      ' Wh',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que ${total} Wh alimentent ${n} lampes de 10 W pendant ${t} h.`,
      'Je me suis appuyé sur la relation énergie = puissance × durée.',
    ),
  };
}

// ——— Toit solaire et batterie ————————————————————————————————————————————

const HOURS = ['6 h', '8 h', '10 h', '12 h', '14 h', '16 h', '18 h', '20 h'] as const;

function solaire1(rng: Rng): Campaign {
  const peak = rng.pick([3, 4]);
  const values = draw(
    () => HOURS.map((_, i) => Math.max(0, 800 - 150 * Math.abs(i - peak) + rng.int(-2, 2) * 10)),
    (v) => v.filter((x) => x === Math.min(...v)).length === 1 && v.filter((x) => x === Math.max(...v)).length === 1,
  );
  const visual = {
    kind: 'courbe' as const,
    caption: 'Ensoleillement du toit pendant une journée',
    xLabel: 'Heure',
    yLabel: 'Ensoleillement (W/m²)',
    points: HOURS.map((h, i) => ({ x: h, y: values[i] ?? 0 })),
  };
  const max = Math.max(...values);
  const min = Math.min(...values);
  const hourMax = HOURS[values.indexOf(max)] ?? '';
  const hourMin = HOURS[values.indexOf(min)] ?? '';
  const ask = rng.pick([1, 2, 5, 6].filter((i) => values[i] !== max));
  const askV = values[ask] ?? 0;
  const others = (exclude: string) => rng.shuffle(HOURS.filter((h) => h !== exclude)).slice(0, 2);
  const cards = [
    num(
      rng,
      {
        id: 'lire',
        visual,
        intro: 'Le toit de la cantine reçoit plus ou moins de soleil au fil de la journée. Lis la courbe.',
        prompt: `Quel est l’ensoleillement à ${HOURS[ask]} ?`,
      },
      askV,
      (
        [
          [askV + 100, `Sur la courbe, à ${HOURS[ask]}, le point est à ${askV} W/m², pas ${askV + 100}.`],
          [max, `${max} W/m² est le maximum de la journée, pas la valeur de ${HOURS[ask]}.`],
        ] as [number, string][]
      ).filter(([n]) => n !== askV && n > 0),
      ' W/m²',
    ),
    choose(
      rng,
      { id: 'pic', visual, prompt: 'À quelle heure le panneau produit-il le plus ?', kind: 'comparaison' },
      { label: hourMax },
      others(hourMax).map((h) => ({
        label: h,
        why: `À ${h}, l’ensoleillement est de ${values[HOURS.indexOf(h)] ?? 0} W/m² : moins que ${max} W/m² à ${hourMax}.`,
      })),
      'comparaison',
    ),
    choose(
      rng,
      { id: 'creux', visual, prompt: 'À quelle heure le panneau produit-il le moins ?', kind: 'comparaison' },
      { label: hourMin },
      others(hourMin).map((h) => ({
        label: h,
        why: `À ${h}, il y a encore ${values[HOURS.indexOf(h)] ?? 0} W/m² : plus qu’à ${hourMin} (${min} W/m²).`,
      })),
      'comparaison',
    ),
    choose(
      rng,
      { id: 'conclure', visual, prompt: 'Quelle conclusion peux-tu écrire ?', kind: 'justification' },
      { label: `Le toit capte le plus de soleil vers ${hourMax}, pas le soir.` },
      [
        {
          label: 'Le panneau produit autant toute la journée.',
          why: `La courbe varie de ${min} à ${max} W/m² : la production aussi.`,
        },
        {
          label: 'Le panneau produit le plus à la tombée de la nuit.',
          why: `À 20 h, la courbe est à ${values[7] ?? 0} W/m² : très loin du maximum.`,
        },
      ],
      'justification',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que le toit produit le plus vers ${hourMax}.`,
      'Je me suis appuyé sur la courbe d’ensoleillement d’une journée.',
    ),
  };
}

function solaire2(rng: Rng): Campaign {
  const cap = rng.pick([200, 400, 600, 800]);
  const load = rng.pick([20, 25, 40, 50]);
  const hours = cap / load;
  const pair = draw(
    () => ({
      c1: rng.pick([200, 400, 600]),
      l1: rng.pick([20, 25, 40, 50]),
      c2: rng.pick([400, 600, 800]),
      l2: rng.pick([20, 25, 40, 50]),
    }),
    (p) => p.c2 > p.c1 && p.c1 / p.l1 > p.c2 / p.l2,
  );
  const a1 = pair.c1 / pair.l1;
  const a2 = pair.c2 / pair.l2;
  const night = 12;
  const rel = table(
    'Deux batteries',
    ['Batterie', 'Capacité (Wh)', 'Consommation (W)'],
    [
      ['A', pair.c1, pair.l1],
      ['B', pair.c2, pair.l2],
    ],
  );
  const cards = [
    num(
      rng,
      {
        id: 'auto',
        intro: 'L’autonomie d’une batterie est le temps qu’elle peut alimenter un appareil : capacité ÷ consommation.',
        prompt: `Une batterie de ${cap} Wh alimente une lampe de ${load} W. Quelle est son autonomie ?`,
        terms: [T.wh],
      },
      hours,
      [
        [cap * load, `Tu as multiplié ${cap} par ${load} : pour une durée, il faut diviser.`],
        [cap - load, `Tu as soustrait ${load} de ${cap} : une durée se calcule par une division.`],
      ],
      ' h',
    ),
    num(
      rng,
      {
        id: 'double',
        prompt: `Si la lampe de ${load} W est remplacée par deux lampes identiques (${2 * load} W en tout), quelle est l’autonomie de la batterie de ${cap} Wh ?`,
      },
      cap / (2 * load),
      [
        [hours, `L’autonomie ne reste pas à ${hours} h : la consommation a doublé.`],
        [hours * 2, `Tu as doublé l’autonomie : avec deux lampes, la batterie se vide plus vite.`],
      ],
      ' h',
    ),
    choose(
      rng,
      { id: 'compare', table: rel, prompt: 'Quelle batterie tient le plus longtemps ?', kind: 'comparaison' },
      { label: 'La batterie A' },
      [
        {
          label: 'La batterie B',
          why: `B a plus de capacité mais consomme plus : ${pair.c2} ÷ ${pair.l2} = ${a2} h, contre ${a1} h pour A.`,
        },
      ],
      'comparaison',
    ),
    yesNo(
      {
        id: 'nuit',
        prompt: `La nuit dure ${night} h. Une batterie de ${cap} Wh avec une lampe de ${load} W tient toute la nuit.`,
      },
      hours >= night ? 'vrai' : 'faux',
      hours >= night
        ? `Tu penses que la batterie lâche : elle tient ${hours} h, soit plus que la nuit de ${night} h.`
        : `Au bout de ${hours} h, la batterie est vide : le campus s’éteint avant la fin de la nuit de ${night} h.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que ${cap} Wh tiennent ${hours} h avec ${load} W.`,
      'Je me suis appuyé sur autonomie = capacité ÷ consommation.',
    ),
  };
}

function solaire3(rng: Rng): Campaign {
  const day = draw(
    () => ({ morning: rng.int(2, 6) * 20, noon: rng.int(6, 10) * 20, evening: rng.int(2, 6) * 20 }),
    () => true,
  );
  const cons = { morning: rng.int(1, 3) * 20, noon: rng.int(1, 3) * 20, evening: rng.int(1, 3) * 20 };
  const stored = day.morning + day.noon + day.evening - cons.morning - cons.noon - cons.evening;
  const need = draw(
    () => rng.int(2, 10) * 20,
    (n) => Math.abs(stored - n) >= 20 && stored > 0,
  );
  const covers = stored >= need;
  const gap = Math.abs(stored - need);
  const rel = table(
    'Bilan du toit solaire (en Wh)',
    ['Période', 'Production', 'Consommation'],
    [
      ['Matin', day.morning, cons.morning],
      ['Midi', day.noon, cons.noon],
      ['Soir', day.evening, cons.evening],
      ['Nuit', 0, need],
    ],
  );
  const cards = [
    num(
      rng,
      {
        id: 'bilan',
        table: rel,
        intro:
          'La batterie se remplit le jour avec ce qui reste de la production. La nuit, il n’y a plus de production.',
        prompt:
          'Combien de Wh restent dans la batterie à la fin du soir (production − consommation, sur le matin, midi et soir) ?',
      },
      stored,
      [
        [
          day.morning + day.noon + day.evening,
          'Tu as compté toute la production sans retirer ce que le campus a consommé.',
        ],
        [stored + 40, 'Recompte ligne par ligne : production moins consommation, pour les trois périodes du jour.'],
      ],
      ' Wh',
    ),
    yesNo(
      { id: 'couvre', table: rel, prompt: `La nuit demande ${need} Wh. La batterie couvre la nuit.` },
      covers ? 'vrai' : 'faux',
      covers
        ? `Tu penses que la batterie ne suffit pas : elle contient ${stored} Wh pour ${need} Wh de besoin.`
        : `Vers le milieu de la nuit, la batterie est vide : il manque ${gap} Wh et le campus retombe dans le noir.`,
    ),
    num(
      rng,
      {
        id: 'ecart',
        table: rel,
        prompt: covers ? 'Combien de Wh restent-ils au matin ?' : 'Combien de Wh manquent-ils pour la nuit ?',
      },
      gap,
      [
        [stored, `${stored} Wh est le contenu de la batterie au coucher, pas l’écart avec les ${need} Wh de la nuit.`],
        [stored + need, 'Tu as additionné le contenu de la batterie et le besoin au lieu de les comparer.'],
      ],
      ' Wh',
    ),
    choose(
      rng,
      { id: 'decision', prompt: 'Que décides-tu pour le toit solaire ?', kind: 'recommandation' },
      covers
        ? { label: 'Garder l’installation : la batterie couvre la nuit' }
        : { label: 'Ajouter un panneau ou une batterie' },
      covers
        ? [
            {
              label: 'Ajouter un panneau ou une batterie',
              why: 'La batterie couvre déjà la nuit : tu dépenserais pièces et place pour rien.',
            },
          ]
        : [
            {
              label: 'Garder l’installation telle quelle',
              why: `La nuit, il manque ${gap} Wh : le campus s’éteindrait avant l’aube.`,
            },
          ],
      'recommandation',
    ),
  ];
  return {
    cards,
    journal: journal(
      covers
        ? 'J’ai décidé que la batterie couvre la nuit.'
        : `J’ai décidé d’ajouter de quoi produire ${gap} Wh de plus.`,
      'Je me suis appuyé sur le bilan production et consommation, heure par heure.',
    ),
  };
}

export const TECH_GENERATORS = {
  'tech-atelier': [gen(atelier1), gen(atelier2), gen(atelier3)],
  'tech-eolienne': [gen(eolienne1), gen(eolienne2), gen(eolienne3)],
  'tech-solaire': [gen(solaire1), gen(solaire2), gen(solaire3)],
} as const;
