import type { CampusVisual } from '@epicademie/shared';
import type { Rng } from '../rng.ts';
import { choose, draw, fr, gen, journal, nth, num, table, yesNo } from './cards.ts';
import type { Campaign, Term } from './model.ts';

/**
 * Quartier Maths appliquées (violet) : plans, cantine, stade. Notions : mathématiques cycle 4 (« Nombres et calculs »,
 * « Organisation et gestion de données, fonctions », « Grandeurs et mesures », « Espace et géométrie »). Sources à vérifier ;
 * l'agrandissement et les pourcentages sont à confirmer par niveau.
 */

const T = {
  echelle: { word: 'échelle', definition: 'le rapport entre une longueur sur le plan et la longueur réelle.' },
  perimetre: { word: 'périmètre', definition: 'la longueur du tour d’une figure.' },
  aire: { word: 'aire', definition: 'la place que prend une surface (en m²).' },
  agrandissement: { word: 'agrandissement', definition: 'on multiplie toutes les longueurs par le même nombre k.' },
  proportionnalite: {
    word: 'proportionnalité',
    definition: 'quand une quantité est multipliée, l’autre l’est par le même nombre.',
  },
  pourcentage: { word: 'pourcentage', definition: 'une proportion sur 100 : 20 % veut dire 20 pour 100.' },
  mediane: { word: 'médiane', definition: 'la valeur du milieu quand on range les valeurs dans l’ordre.' },
  etendue: { word: 'étendue', definition: 'la plus grande valeur moins la plus petite.' },
  moyenne: { word: 'moyenne', definition: 'la somme des valeurs divisée par leur nombre.' },
  vitesse: { word: 'vitesse moyenne', definition: 'la distance parcourue divisée par la durée.' },
} as const satisfies Record<string, Term>;

// ——— Bureau des plans ————————————————————————————————————————————————————

function plans1(rng: Rng): Campaign {
  const scale = rng.pick([5, 10, 20, 25]);
  const d = draw(
    () => ({ ab: rng.int(2, 9), bc: rng.int(2, 9), ac: rng.int(2, 9) }),
    (x) => new Set([x.ab, x.bc, x.ac, x.ab + x.bc]).size === 4 && x.ab + x.bc !== x.ac,
  );
  const visual: CampusVisual = {
    kind: 'plan',
    caption: `Plan du campus : 1 cm sur le plan = ${scale} m dans la réalité`,
    places: [
      { id: 'A', label: 'Bibliothèque', x: 10, y: 50 },
      { id: 'B', label: 'Cantine', x: 50, y: 12 },
      { id: 'C', label: 'Stade', x: 90, y: 50 },
    ],
    links: [
      { from: 'A', to: 'B', label: `${d.ab} cm` },
      { from: 'B', to: 'C', label: `${d.bc} cm` },
      { from: 'A', to: 'C', label: `${d.ac} cm` },
    ],
  };
  const real = scale * 10 * rng.int(1, 3);
  const direct = d.ac;
  const detour = d.ab + d.bc;
  const cards = [
    num(
      rng,
      {
        id: 'reel',
        visual,
        intro: `Sur le plan du campus, 1 cm représente ${scale} m. C’est l’échelle du plan.`,
        prompt: `Entre la bibliothèque et la cantine, le plan mesure ${d.ab} cm. Quelle est la distance réelle ?`,
        terms: [T.echelle],
      },
      d.ab * scale,
      [
        [d.ab, `Tu as repris la mesure du plan (${d.ab} cm) : il faut la multiplier par ${scale} m par cm.`],
        [d.ab + scale, `Tu as additionné ${d.ab} et ${scale} au lieu de multiplier.`],
      ],
      ' m',
    ),
    num(
      rng,
      { id: 'plan', visual, prompt: `Une allée fait ${real} m en vrai. Combien mesure-t-elle sur le plan ?` },
      real / scale,
      [
        [real * scale, `Tu as multiplié : sur le plan, les longueurs sont plus petites. Il faut diviser par ${scale}.`],
        [real - scale, `Tu as soustrait ${scale} : pour passer à la longueur du plan, on divise.`],
      ],
      ' cm',
    ),
    choose(
      rng,
      {
        id: 'court',
        visual,
        prompt: 'Pour aller de la bibliothèque au stade, quel chemin est le plus court en vrai ?',
        kind: 'comparaison',
      },
      direct < detour ? { label: 'Tout droit (bibliothèque – stade)' } : { label: 'Par la cantine' },
      [
        direct < detour
          ? {
              label: 'Par la cantine',
              why: `Par la cantine : ${d.ab} + ${d.bc} = ${detour} cm sur le plan, soit ${detour * scale} m, contre ${direct * scale} m tout droit.`,
            }
          : {
              label: 'Tout droit (bibliothèque – stade)',
              why: `Tout droit : ${direct} cm sur le plan, soit ${direct * scale} m, contre ${detour * scale} m par la cantine.`,
            },
      ],
      'comparaison',
    ),
    yesNo(
      { id: 'vf', visual, prompt: `Sur ce plan, 3 cm représentent 3 m dans la réalité.` },
      'faux',
      `3 cm représentent 3 × ${scale} = ${3 * scale} m, pas 3 m : une allée construite avec 3 m serait ${scale} fois trop courte.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que ${d.ab} cm sur le plan font ${d.ab * scale} m en vrai.`,
      `Je me suis appuyé sur l’échelle : 1 cm = ${scale} m.`,
    ),
  };
}

function plans2(rng: Rng): Campaign {
  const P = rng.pick([20, 24, 28, 32, 36]);
  const half = P / 2;
  const pick = draw(
    () => rng.shuffle(Array.from({ length: half - 1 }, (_, i) => i + 1)).slice(0, 3),
    (ls) => new Set(ls.map((l) => Math.min(l, half - l))).size === 3,
  );
  const encl = pick.map((l, i) => ({ name: String.fromCharCode(65 + i), l, w: half - l, area: l * (half - l) }));
  const best = encl.reduce((a, b) => (b.area > a.area ? b : a));
  const rel = table(
    'Trois enclos avec le même grillage',
    ['Enclos', 'Longueur', 'Largeur'],
    encl.map((e) => [e.name, `${e.l} m`, `${e.w} m`]),
  );
  const e0 = nth(encl, 0);
  const square = (P / 4) * (P / 4);
  const cards = [
    num(
      rng,
      {
        id: 'perim',
        table: rel,
        intro: `Le campus a ${P} m de grillage pour clôturer un enclos rectangulaire. Le périmètre est la longueur du tour : c’est le grillage utilisé.`,
        prompt: `Quel est le périmètre de l’enclos ${e0.name} ?`,
        terms: [T.perimetre, T.aire],
      },
      P,
      [
        [e0.area, `${e0.area} est son aire (longueur × largeur), pas la longueur du tour.`],
        [
          e0.l + e0.w,
          `Tu as additionné une longueur et une largeur seulement : le tour compte deux longueurs et deux largeurs.`,
        ],
      ],
      ' m',
    ),
    num(
      rng,
      { id: 'aire', table: rel, prompt: `Quelle est l’aire de l’enclos ${e0.name} ?` },
      e0.area,
      [
        [P, `${P} m est son périmètre, pas son aire.`],
        [e0.l + e0.w, `Tu as additionné la longueur et la largeur : l’aire se calcule en les multipliant.`],
      ],
      ' m²',
    ),
    choose(
      rng,
      { id: 'place', table: rel, prompt: 'Quel enclos donne le plus de place aux animaux ?', kind: 'comparaison' },
      { label: `L’enclos ${best.name}` },
      encl
        .filter((e) => e !== best)
        .map((e) => ({
          label: `L’enclos ${e.name}`,
          why: `L’enclos ${e.name} a une aire de ${e.area} m² : moins que les ${best.area} m² de l’enclos ${best.name}.`,
        })),
      'comparaison',
    ),
    num(
      rng,
      {
        id: 'carre',
        prompt: `Avec ${P} m de grillage, quelle est la plus grande aire possible ? (Le carré est le plus spacieux.)`,
      },
      square,
      [
        [P, `${P} m est le périmètre : ici on cherche une aire en m².`],
        [P / 2, `Un côté du carré fait ${P / 4} m : l’aire est le côté multiplié par lui-même.`],
      ],
      ' m²',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que l’enclos ${best.name} (${best.l} m sur ${best.w} m) offre le plus de place : ${best.area} m².`,
      `Je me suis appuyé sur l’aire, avec le même périmètre de ${P} m.`,
    ),
  };
}

function plans3(rng: Rng): Campaign {
  const k = rng.pick([2, 3]);
  const a = rng.int(2, 6);
  const b = draw(
    () => rng.int(2, 6),
    (x) => x !== a,
  );
  const area = a * b;
  const cards = [
    num(
      rng,
      {
        id: 'long',
        intro: `La maquette du campus est un agrandissement du plan : toutes les longueurs sont multipliées par k = ${k}.`,
        prompt: `Un côté mesure ${a} cm sur le plan. Combien mesure-t-il sur la maquette ?`,
        terms: [T.agrandissement],
      },
      a * k,
      [
        [a + k, `Tu as additionné ${a} et ${k} : agrandir, c’est multiplier.`],
        [a * k * k, `Les longueurs sont multipliées par ${k} une seule fois (les aires, elles, le sont par ${k * k}).`],
      ],
      ' cm',
    ),
    num(
      rng,
      { id: 'aire1', prompt: `Le plan est un rectangle de ${a} cm sur ${b} cm. Quelle est son aire ?` },
      area,
      [
        [2 * (a + b), `${2 * (a + b)} cm est le périmètre. L’aire se calcule en multipliant.`],
        [a + b, `Tu as additionné la longueur et la largeur au lieu de les multiplier.`],
      ],
      ' cm²',
    ),
    num(
      rng,
      {
        id: 'aire2',
        prompt: `Sur la maquette, les côtés sont multipliés par ${k}. Quelle est l’aire du rectangle agrandi ?`,
      },
      area * k * k,
      [
        [
          area * k,
          `Tu as multiplié l’aire par ${k} seulement : les deux côtés sont multipliés par ${k}, l’aire l’est donc par ${k} × ${k}.`,
        ],
        [area + k, `Tu as additionné ${k} à l’aire : l’aire est multipliée par ${k * k}.`],
      ],
      ' cm²',
    ),
    yesNo(
      { id: 'vf', prompt: `Si on multiplie toutes les longueurs par ${k}, l’aire est aussi multipliée par ${k}.` },
      'faux',
      `L’aire n’est pas ${k} fois plus grande mais ${k * k} fois : la maquette occupe ${k * k} fois plus de place sur la table que prévu.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que l’aire de la maquette est ${area * k * k} cm² (longueurs × ${k}, aire × ${k * k}).`,
      'Je me suis appuyé sur la règle de l’agrandissement : longueurs × k, aire × k².',
    ),
  };
}

// ——— Cantine ————————————————————————————————————————————————————————————

function cantine1(rng: Rng): Campaign {
  const n = rng.pick([8, 12, 20, 30]);
  const ings = rng
    .shuffle([
      { name: 'Riz', unit: 'g', q4: rng.pick([200, 300, 400]) },
      { name: 'Carottes', unit: 'g', q4: rng.pick([400, 600, 800]) },
      { name: 'Œufs', unit: '', q4: rng.pick([2, 4, 6]) },
      { name: 'Lait', unit: ' cl', q4: rng.pick([20, 40, 60]) },
    ])
    .slice(0, 3);
  const rel = table(
    'Recette pour 4 personnes',
    ['Ingrédient', 'Quantité'],
    ings.map((i) => [i.name, `${i.q4}${i.unit}`]),
  );
  const factor = n / 4;
  const ask = (i: (typeof ings)[number], id: string, intro: string | null) =>
    num(
      rng,
      {
        id,
        table: rel,
        intro,
        prompt: `Quelle est la quantité de « ${i.name.toLowerCase()} » pour ${n} personnes ?`,
        terms: intro ? [T.proportionnalite] : [],
      },
      i.q4 * factor,
      [
        [
          i.q4 + (n - 4),
          `Tu as ajouté ${n - 4} (les personnes en plus) à la quantité : mais les quantités se multiplient avec le nombre de personnes.`,
        ],
        [
          i.q4 * n,
          `Tu as multiplié par ${n} : la recette de base est pour 4 personnes, il faut multiplier par ${n} ÷ 4 = ${fr(factor)}.`,
        ],
      ],
      i.unit,
    );
  const [i1, i2, i3] = ings as [(typeof ings)[number], (typeof ings)[number], (typeof ings)[number]];
  const cards = [
    ask(
      i1,
      'q1',
      'La cantine doit préparer une recette prévue pour 4 personnes. Les quantités sont proportionnelles au nombre de personnes.',
    ),
    ask(i2, 'q2', null),
    ask(i3, 'q3', null),
    choose(
      rng,
      {
        id: 'facteur',
        table: rel,
        prompt: `Pour passer de 4 à ${n} personnes, par combien multiplies-tu chaque quantité ?`,
      },
      { label: fr(factor) },
      [
        {
          label: String(n - 4),
          why: `Tu as pris le nombre de personnes en plus : avec ×${n - 4}, la cantine préparerait un repas beaucoup trop copieux.`,
        },
        {
          label: String(n),
          why: `×${n} serait pour une recette d’une seule personne : ici la base est de 4 personnes.`,
        },
      ],
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé de multiplier chaque quantité par ${fr(factor)} pour ${n} personnes.`,
      'Je me suis appuyé sur la proportionnalité de la recette.',
    ),
  };
}

function cantine2(rng: Rng): Campaign {
  const W = rng.pick([20, 30, 40, 50, 60, 80]);
  const less = W / 5;
  // Deux menus : A gaspille moins en nombre (aA < aB) mais plus en proportion (rateA > rateB).
  const m = draw(
    () => {
      const tA = rng.pick([20, 25, 40, 50]);
      const tB = rng.pick([100, 200, 250]);
      const rA = rng.pick([20, 25, 30, 40]);
      const rB = rng.pick([5, 10, 15]);
      return { tA, tB, rA, rB, aA: (rA * tA) / 100, aB: (rB * tB) / 100 };
    },
    (x) => Number.isInteger(x.aA) && Number.isInteger(x.aB) && x.aA < x.aB,
  );
  const rel = table(
    'Deux menus de la semaine',
    ['Menu', 'Portions servies', 'Portions gaspillées'],
    [
      ['A', m.tA, m.aA],
      ['B', m.tB, m.aB],
    ],
  );
  const cards = [
    num(
      rng,
      {
        id: 'moins',
        intro: `La cantine gaspille ${W} kg de nourriture par semaine. Elle veut réduire ce gaspillage de 20 %. 20 % veut dire 20 pour 100.`,
        prompt: `De combien de kg doit-elle réduire le gaspillage ?`,
        terms: [T.pourcentage],
      },
      less,
      [
        [20, 'Tu as pris « 20 » comme un nombre de kg : 20 %, c’est 20 pour 100 du gaspillage.'],
        [W - less, `${W - less} kg est ce qui reste après la réduction, pas la réduction elle-même.`],
      ],
      ' kg',
    ),
    num(
      rng,
      { id: 'reste', prompt: `Après la réduction de 20 %, combien de kg la cantine gaspille-t-elle encore ?` },
      W - less,
      [
        [less, `${less} kg est la réduction : il reste ${W} − ${less} = ${W - less} kg.`],
        [W - 20, `Tu as retiré 20 kg au lieu de 20 % de ${W} kg (soit ${less} kg).`],
      ],
      ' kg',
    ),
    num(
      rng,
      { id: 'taux', table: rel, prompt: 'Quel pourcentage des portions du menu A est gaspillé ?' },
      m.rA,
      [
        [
          m.aA,
          `${m.aA} est un nombre de portions : pour un pourcentage, on rapporte à 100 portions servies (${m.aA} sur ${m.tA}).`,
        ],
        [
          Math.round((m.aA / m.tB) * 100),
          `Tu as divisé par les portions du menu B : le menu A a ${m.tA} portions servies.`,
        ],
      ].filter(([n]) => n !== m.rA && (n as number) > 0) as [number, string][],
      ' %',
    ),
    choose(
      rng,
      { id: 'compare', table: rel, prompt: 'Quel menu gaspille proportionnellement le moins ?', kind: 'comparaison' },
      { label: 'Le menu B' },
      [
        {
          label: 'Le menu A',
          why: `Le menu A gaspille seulement ${m.aA} portions, mais sur ${m.tA} servies : ${m.rA} %. Le menu B en gaspille ${m.aB} sur ${m.tB} : ${m.rB} %.`,
        },
      ],
      'comparaison',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que le menu B gaspille moins (${m.rB} % contre ${m.rA} %).`,
      'Je me suis appuyé sur des pourcentages, pas sur des nombres bruts.',
    ),
  };
}

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'] as const;

function cantine3(rng: Rng): Campaign {
  const data = draw(
    () => {
      const base = rng.int(16, 24) * 5;
      const normal = Array.from({ length: 4 }, () => base + rng.int(-6, 6));
      let outlier = base + rng.int(60, 100);
      const rest = normal.reduce((s, x) => s + x, 0);
      outlier += (5 - ((rest + outlier) % 5)) % 5;
      const pos = rng.int(0, 4);
      const list = [...normal];
      list.splice(pos, 0, outlier);
      return list;
    },
    (v) => new Set(v).size === 5 && v.reduce((s, x) => s + x, 0) % 5 === 0,
  );
  const sum = data.reduce((s, x) => s + x, 0);
  const mean = sum / 5;
  const sorted = [...data].sort((a, b) => a - b);
  const median = nth(sorted, 2);
  const visual: CampusVisual = {
    kind: 'barres',
    caption: 'Plats servis chaque jour de la semaine',
    unit: 'plats',
    bars: data.map((v, i) => ({ label: DAYS[i] ?? '', value: v })),
  };
  const biggest = Math.max(...data);
  const cards = [
    num(
      rng,
      {
        id: 'moyenne',
        visual,
        intro: 'La cantine compte les plats servis. Un jour, il y a eu une fête : les ventes ont explosé.',
        prompt: 'Quelle est la moyenne de plats servis par jour ?',
        terms: [T.moyenne],
      },
      mean,
      [
        [sum, `${sum} est le total de la semaine : il faut le diviser par 5 jours.`],
        [median, `${median} est la valeur du milieu (la médiane), pas la moyenne.`],
      ],
      ' plats',
    ),
    num(
      rng,
      { id: 'mediane', visual, prompt: 'Quelle est la médiane des plats servis ?', terms: [T.mediane] },
      median,
      [
        [mean, `${mean} est la moyenne. La médiane est la valeur du milieu quand on range les 5 jours dans l’ordre.`],
        [nth(data, 2), 'Tu as pris le jour du milieu de la semaine sans ranger les valeurs dans l’ordre.'],
      ],
      ' plats',
    ),
    choose(
      rng,
      {
        id: 'resume',
        visual,
        prompt: 'Pour dire combien de plats on sert un jour ordinaire, que prends-tu ?',
        kind: 'justification',
      },
      { label: `La médiane (${median} plats)` },
      [
        {
          label: `La moyenne (${mean} plats)`,
          why: `Le jour de fête (${biggest} plats) tire la moyenne vers le haut : 4 jours sur 5 sont en dessous de ${mean}. La cantine commanderait trop.`,
        },
        {
          label: `Le maximum (${biggest} plats)`,
          why: `${biggest} plats, c’est le jour de fête : la cantine préparerait bien trop pour un jour ordinaire.`,
        },
      ],
      'justification',
    ),
    yesNo(
      {
        id: 'vf',
        visual,
        prompt: `La moyenne est de ${mean} plats : chaque jour, la cantine a servi à peu près ${mean} plats.`,
      },
      'faux',
      `Un jour ordinaire, on sert environ ${median} plats, pas ${mean} : la fête (${biggest} plats) fausse la moyenne.`,
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé de préparer ${median} plats un jour ordinaire (la médiane), pas ${mean} (la moyenne).`,
      'Je me suis appuyé sur la médiane, car un jour de fête fausse la moyenne.',
    ),
  };
}

// ——— Stade ———————————————————————————————————————————————————————————————

function stade1(rng: Rng): Campaign {
  const v = rng.int(8, 14);
  const t = rng.int(2, 5);
  const d = v * t;
  const t2 = draw(
    () => rng.int(2, 6),
    (x) => x !== t,
  );
  const pair = draw(
    () => ({ vA: rng.int(6, 16), tA: rng.int(1, 3), vB: rng.int(6, 16), tB: rng.int(4, 6) }),
    (p) => p.vA > p.vB,
  );
  const dA = pair.vA * pair.tA;
  const dB = pair.vB * pair.tB;
  const rel = table(
    'Deux coureurs',
    ['Coureur', 'Distance', 'Durée'],
    [
      ['A', `${dA} km`, `${pair.tA} h`],
      ['B', `${dB} km`, `${pair.tB} h`],
    ],
  );
  const cards = [
    num(
      rng,
      {
        id: 'vitesse',
        intro: 'La vitesse moyenne se calcule avec la distance divisée par la durée.',
        prompt: `Un coureur parcourt ${d} km en ${t} h. Quelle est sa vitesse moyenne ?`,
        terms: [T.vitesse],
      },
      v,
      [
        [d * t, `Tu as multiplié ${d} par ${t} : pour une vitesse, on divise la distance par la durée.`],
        [d - t, `Tu as soustrait ${t} de ${d} : une vitesse se calcule par une division.`],
      ],
      ' km/h',
    ),
    num(
      rng,
      { id: 'distance', prompt: `À ${v} km/h, quelle distance le coureur parcourt-il en ${t2} h ?` },
      v * t2,
      [
        [v + t2, `Tu as additionné ${v} et ${t2} : distance = vitesse × durée.`],
        [
          Math.round((v / t2) * 100) / 100,
          `Tu as divisé ${v} par ${t2} : pour une distance, on multiplie la vitesse par la durée.`,
        ],
      ],
      ' km',
    ),
    choose(
      rng,
      { id: 'plus-vite', table: rel, prompt: 'Quel coureur est le plus rapide ?', kind: 'comparaison' },
      { label: 'Le coureur A' },
      [
        {
          label: 'Le coureur B',
          why: `B a couru plus loin (${dB} km) mais en ${pair.tB} h : ${pair.vB} km/h seulement. A fait ${pair.vA} km/h.`,
        },
      ],
      'comparaison',
    ),
    num(
      rng,
      { id: 'duree', prompt: `Un coureur à ${v} km/h doit parcourir ${d} km. Combien de temps met-il ?` },
      t,
      [
        [d * v, `Tu as multiplié : une durée se calcule en divisant la distance par la vitesse.`],
        [d - v, `Tu as soustrait ${v} de ${d} : une durée se calcule par une division.`],
      ],
      ' h',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que le coureur A est le plus rapide : ${pair.vA} km/h contre ${pair.vB} km/h.`,
      'Je me suis appuyé sur la vitesse moyenne : distance ÷ durée.',
    ),
  };
}

const mmss = (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;

function stade2(rng: Rng): Campaign {
  const m = rng.int(1, 3);
  const s = rng.int(5, 55);
  const total = m * 60 + s;
  const B = draw(
    () => total + rng.int(-12, 12),
    (x) => Math.abs(x - total) >= 3 && x > 20,
  );
  const faster = B < total ? 'B' : 'A';
  const relay = draw(
    () => ({ s1: rng.int(31, 58), s2: rng.int(31, 58), m1: rng.int(1, 2), m2: rng.int(1, 2) }),
    (r) => r.s1 + r.s2 >= 62,
  );
  const sumS = relay.m1 * 60 + relay.s1 + relay.m2 * 60 + relay.s2;
  const nocarry = `${relay.m1 + relay.m2} min ${relay.s1 + relay.s2} s`;
  const wrongCarry = mmss(sumS + 60);
  const gap = { a: rng.int(100, 140), d: rng.int(3, 9) };
  const cards = [
    num(
      rng,
      {
        id: 'secondes',
        intro: 'Au stade, les temps sont notés en minutes et en secondes. 1 minute = 60 secondes.',
        prompt: `Combien de secondes font ${mmss(total)} ?`,
      },
      total,
      [
        [m * 100 + s, `1 minute fait 60 secondes, pas 100 : ${m} × 60 = ${m * 60}, puis on ajoute ${s}.`],
        [m + s, `Tu as additionné ${m} et ${s} : il faut convertir les minutes en secondes (× 60).`],
      ],
      ' s',
    ),
    choose(
      rng,
      {
        id: 'plus-rapide',
        prompt: `Coureur A : ${mmss(total)}. Coureur B : ${B} s. Qui a été le plus rapide ?`,
        kind: 'comparaison',
      },
      { label: `Le coureur ${faster}` },
      [
        {
          label: `Le coureur ${faster === 'A' ? 'B' : 'A'}`,
          why: `A : ${mmss(total)} = ${total} s. B : ${B} s. Le plus petit temps gagne : c’est ${faster}.`,
        },
      ],
      'comparaison',
    ),
    choose(
      rng,
      {
        id: 'relais',
        prompt: `Relais : un coureur met ${relay.m1} min ${relay.s1} s, le suivant ${relay.m2} min ${relay.s2} s. Quel est le temps total ?`,
      },
      { label: mmss(sumS) },
      [
        {
          label: nocarry,
          why: `${relay.s1 + relay.s2} secondes dépassent 60 : on les transforme en minutes. Le tableau afficherait « ${relay.s1 + relay.s2} s », ce qui n’existe pas.`,
        },
        {
          label: wrongCarry,
          why: `Tu as compté une minute de trop en convertissant les secondes : le total est ${mmss(sumS)}.`,
        },
      ],
    ),
    num(
      rng,
      {
        id: 'ecart',
        prompt: `Deux coureurs arrivent à ${gap.a} s et ${gap.a + gap.d} s. De combien de secondes le plus rapide devance-t-il l’autre ?`,
      },
      gap.d,
      [
        [
          gap.a + gap.d,
          `${gap.a + gap.d} s est le temps du plus lent : l’écart est la différence entre les deux temps.`,
        ],
        [2 * gap.a + gap.d, `Tu as additionné les deux temps : l’écart est leur différence.`],
      ],
      ' s',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé de comparer les temps en secondes : ${mmss(total)} = ${total} s.`,
      'Je me suis appuyé sur la conversion des minutes en secondes.',
    ),
  };
}

function stade3(rng: Rng): Campaign {
  const teams = draw(
    () => ({
      A: Array.from({ length: 5 }, () => rng.int(8, 20)),
      B: Array.from({ length: 5 }, () => rng.int(8, 20)),
    }),
    (t) => Math.max(...t.A) - Math.min(...t.A) !== Math.max(...t.B) - Math.min(...t.B),
  );
  const stats = (l: number[]) => {
    const s = [...l].sort((a, b) => a - b);
    return { median: nth(s, 2), range: nth(s, 4) - nth(s, 0), max: nth(s, 4), sum: l.reduce((x, y) => x + y, 0) };
  };
  const a = stats(teams.A);
  const b = stats(teams.B);
  const rel = table(
    'Points marqués par chaque joueur',
    ['Équipe', 'J1', 'J2', 'J3', 'J4', 'J5'],
    [
      ['A', ...teams.A],
      ['B', ...teams.B],
    ],
  );
  const balanced = a.range < b.range ? 'A' : 'B';
  const cards = [
    num(
      rng,
      {
        id: 'med',
        table: rel,
        intro:
          'Pour former des équipes équilibrées, on regarde la médiane (le milieu) et l’étendue (l’écart entre le meilleur et le moins bon).',
        prompt: 'Quelle est la médiane des points de l’équipe A ?',
        terms: [T.mediane, T.etendue],
      },
      a.median,
      [
        [
          nth(teams.A, 2),
          'Tu as pris le joueur du milieu du tableau : il faut d’abord ranger les points dans l’ordre.',
        ],
        [a.max, `${a.max} est le meilleur score, pas la valeur du milieu.`],
      ],
      ' points',
    ),
    num(
      rng,
      { id: 'etA', table: rel, prompt: 'Quelle est l’étendue des points de l’équipe A ?' },
      a.range,
      [
        [a.max, `${a.max} est le plus grand score : l’étendue est la différence entre le plus grand et le plus petit.`],
        [a.median, `${a.median} est la médiane, pas l’étendue.`],
      ],
      ' points',
    ),
    num(
      rng,
      { id: 'etB', table: rel, prompt: 'Quelle est l’étendue des points de l’équipe B ?' },
      b.range,
      [
        [b.max, `${b.max} est le plus grand score : l’étendue est la différence entre le plus grand et le plus petit.`],
        [b.median, `${b.median} est la médiane, pas l’étendue.`],
      ],
      ' points',
    ),
    choose(
      rng,
      {
        id: 'equilibre',
        table: rel,
        prompt: 'Quelle équipe est la plus équilibrée (joueurs de niveaux proches) ?',
        kind: 'comparaison',
      },
      { label: `L’équipe ${balanced}` },
      [
        {
          label: `L’équipe ${balanced === 'A' ? 'B' : 'A'}`,
          why: `Son étendue est de ${balanced === 'A' ? b.range : a.range} points, contre ${balanced === 'A' ? a.range : b.range} : ses joueurs sont plus écartés.`,
        },
      ],
      'comparaison',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que l’équipe ${balanced} est la plus équilibrée (étendue ${balanced === 'A' ? a.range : b.range}).`,
      'Je me suis appuyé sur la médiane et l’étendue des points.',
    ),
  };
}

export const MATHS_GENERATORS = {
  'maths-plans': [gen(plans1), gen(plans2), gen(plans3)],
  'maths-cantine': [gen(cantine1), gen(cantine2), gen(cantine3)],
  'maths-stade': [gen(stade1), gen(stade2), gen(stade3)],
} as const;
