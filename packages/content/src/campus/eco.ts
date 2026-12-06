import type { Rng } from '../rng.ts';
import { buildN1, buildN2, buildN3, drawN1, drawN2, drawN3, N1_DEFAULT, N2_DEFAULT, N3_DEFAULT } from './mare.ts';
import { choose, draw, fr, gen, journal, MONTHS, num, sort, table, yesNo } from './cards.ts';
import { fill, type Campaign, type CardDef, type Term } from './model.ts';

/**
 * Quartier Écologie (vert). Jardin expérimental et Serre en cartes de décision ; la Station de la mare reprend le parcours
 * « mare » (observer, comparer à durée égale, vérifier sur plusieurs jours). Notions : démarches scientifiques du cycle 4
 * (question, hypothèse, expérience, interprétation), proportionnalité, lecture de graphique. Sources à vérifier.
 */

const T = {
  releve: { word: 'relevé', definition: 'ce qu’on note pendant une observation, avec la durée.' },
  observe: { word: 'observé', definition: 'constaté par toi pendant le relevé (vu, compté).' },
  suppose: { word: 'supposé', definition: 'une idée qu’on n’a pas encore vérifiée.' },
  hypothese: { word: 'hypothèse', definition: 'une réponse possible qu’on va tester.' },
  densite: { word: 'par m²', definition: 'le nombre d’espèces ramené à une surface de 1 m².' },
  temoin: { word: 'pot témoin', definition: 'le pot qu’on ne change pas : il sert de point de comparaison.' },
  facteur: { word: 'facteur', definition: 'ce qui peut changer dans l’expérience (lumière, eau, chaleur).' },
} as const satisfies Record<string, Term>;

// ——— Jardin expérimental ————————————————————————————————————————————————

interface Fact {
  readonly text: string;
  readonly observed: boolean;
  readonly reply?: string;
  readonly reason?: string;
}
const GARDEN: readonly Fact[] = [
  { text: 'J’ai compté {a} abeilles sur les fleurs.', observed: true },
  { text: 'Un papillon jaune s’est posé sur la lavande.', observed: true },
  { text: 'Il y a {c} coccinelles sur le rosier.', observed: true },
  { text: 'Le sol du bac est humide ce matin.', observed: true },
  {
    text: 'Les abeilles préfèrent la lavande parce qu’elle sent bon.',
    observed: false,
    reply: 'Tu leur as demandé ?',
    reason: 'Personne n’a testé pourquoi : c’est une idée à vérifier.',
  },
  {
    text: 'Il y aura plus de papillons demain.',
    observed: false,
    reply: 'Demain n’est pas encore arrivé !',
    reason: 'Demain n’a pas eu lieu : ce n’est qu’une prévision.',
  },
  {
    text: 'Les coccinelles viennent pour manger des pucerons.',
    observed: false,
    reply: 'Tu as vu un puceron, toi ?',
    reason: 'Aucun puceron n’a été noté : c’est une hypothèse à tester.',
  },
  {
    text: 'Le jardin attire plus d’insectes que la prairie.',
    observed: false,
    reply: 'On n’a pas regardé la prairie !',
    reason: 'La prairie n’a pas été observée : il faudrait la comparer.',
  },
];

function jardin1(rng: Rng): Campaign {
  const a = rng.int(3, 7);
  const p = rng.int(2, 5);
  const c = rng.int(2, 5);
  const b = rng.int(1, 4);
  const total = a + p + c + b;
  const values = { a, c, total };
  const obs = rng.shuffle(GARDEN.filter((f) => f.observed)).slice(0, 2);
  const sup = rng.shuffle(GARDEN.filter((f) => !f.observed)).slice(0, 2);
  const picks = rng.shuffle([...obs, ...sup]);
  const releve = table(
    'Relevé du jardin, fin de matinée (durée : 30 minutes)',
    ['Insecte', 'Nombre'],
    [
      ['Abeilles', a],
      ['Papillons', p],
      ['Coccinelles', c],
      ['Bourdons', b],
    ],
  );
  const tri = picks.map((f, i): CardDef => {
    const text = fill(f.text, values);
    return sort(
      {
        id: `t${i + 1}`,
        intro:
          i === 0
            ? 'Ton premier relevé au jardin. Durée : 30 minutes. Chaque insecte est compté une seule fois.'
            : null,
        table: releve,
        prompt: `Observé ou supposé ? « ${text} »`,
        terms: i === 0 ? [T.releve, T.observe, T.suppose] : [],
      },
      [
        { id: 'observe', label: 'Observé' },
        { id: 'suppose', label: 'Supposé' },
      ],
      f.observed ? 'observe' : 'suppose',
      f.observed
        ? 'C’est noté dans ton relevé : tu l’as vu toi-même.'
        : `Le panneau du jardin affiche « ${text} ». Un visiteur répond : « ${f.reply ?? ''} » La mention est barrée. ${f.reason ?? ''}`,
    );
  });
  const calcul = num(
    rng,
    { id: 'calcul', prompt: 'Combien d’insectes as-tu notés en 30 minutes ?', table: releve },
    total,
    [
      [total - 2, `Ton carnet dirait ${total - 2}, mais le tableau en compte ${total}. Recompte ligne par ligne.`],
      [total + 3, `Ton carnet dirait ${total + 3}, mais le tableau en compte ${total}. Recompte ligne par ligne.`],
    ],
    '',
  );
  return {
    cards: [...tri, calcul],
    journal: journal(
      `J’ai séparé ce que j’ai vu (${total} insectes en 30 minutes) de ce que je suppose.`,
      'Le relevé du jardin : chaque insecte compté une fois, durée notée.',
    ),
  };
}

function jardin2(rng: Rng): Campaign {
  // Deux parcelles : la plus petite est plus riche par m², la plus grande a plus d'espèces au total (piège).
  const p = draw(
    () => {
      const dLow = rng.int(1, 4);
      const dHigh = dLow + rng.int(1, 3);
      const sBig = rng.pick([10, 12, 15, 20]);
      const sSmall = rng.pick([4, 5, 6, 8]);
      return { dLow, dHigh, sBig, sSmall, nBig: dLow * sBig, nSmall: dHigh * sSmall };
    },
    (x) => x.sBig >= 2 * x.sSmall && x.nBig > x.nSmall + 1,
  );
  const aIsBig = rng.next() < 0.5;
  const A = aIsBig ? { s: p.sBig, n: p.nBig, d: p.dLow } : { s: p.sSmall, n: p.nSmall, d: p.dHigh };
  const B = aIsBig ? { s: p.sSmall, n: p.nSmall, d: p.dHigh } : { s: p.sBig, n: p.nBig, d: p.dLow };
  const best = A.d > B.d ? 'A' : 'B';
  const worst = best === 'A' ? 'B' : 'A';
  const bigName = aIsBig ? 'A' : 'B';
  const rel = table(
    'Espèces de plantes recensées dans deux parcelles',
    ['Parcelle', 'Surface', 'Espèces'],
    [
      ['A', `${A.s} m²`, A.n],
      ['B', `${B.s} m²`, B.n],
    ],
  );
  const dens = (x: { d: number }) => x.d;
  const cards = [
    yesNo(
      {
        id: 'vf',
        intro: 'Deux parcelles du jardin n’ont pas la même surface. On a compté leurs espèces de plantes.',
        table: rel,
        prompt: `La parcelle ${bigName} a plus d’espèces : on peut dire qu’elle est plus riche que l’autre.`,
        terms: [T.densite],
      },
      'faux',
      `Le panneau annonce « la parcelle ${bigName} est la plus riche ». Un visiteur répond : « Elle est ${fr(
        Math.max(A.s, B.s) / Math.min(A.s, B.s),
      )} fois plus grande ! » Il faut comparer à surface égale.`,
    ),
    num(
      rng,
      { id: 'dA', table: rel, prompt: 'Combien d’espèces par m² dans la parcelle A ?', terms: [T.densite] },
      dens(A),
      [
        [A.n, `Tu as repris le nombre total (${A.n}) sans diviser par ${A.s} m².`],
        [A.s, `Tu as repris la surface (${A.s} m²) : ce n’est pas un nombre d’espèces.`],
      ].filter(([n]) => n !== dens(A)) as [number, string][],
      ' par m²',
    ),
    choose(
      rng,
      {
        id: 'compare',
        table: rel,
        prompt: 'Quelle parcelle est la plus riche à surface égale (par m²) ?',
        kind: 'comparaison',
      },
      { label: `La parcelle ${best}` },
      [
        {
          label: `La parcelle ${worst}`,
          why: `La parcelle ${worst} n’a que ${dens(best === 'A' ? B : A)} espèces par m², contre ${dens(best === 'A' ? A : B)} pour la parcelle ${best}.`,
        },
      ],
      'comparaison',
    ),
    choose(
      rng,
      { id: 'methode', table: rel, prompt: 'Pour comparer deux parcelles de surfaces différentes, que fais-tu ?' },
      { label: 'Je ramène chaque parcelle à 1 m² (je divise)' },
      [
        {
          label: 'Je garde la parcelle qui a le plus d’espèces',
          why: `Tu choisirais la parcelle ${bigName} uniquement parce qu’elle est plus grande.`,
        },
        {
          label: 'J’additionne les deux surfaces',
          why: `Tu obtiens ${A.s + B.s} m², mais tu ne sais toujours pas quelle parcelle est la plus riche.`,
        },
      ],
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que la parcelle ${best} est la plus riche : ${dens(best === 'A' ? A : B)} espèces par m².`,
      `Je me suis appuyé sur le nombre d’espèces par m², pas sur le nombre total.`,
    ),
  };
}

/** Courbe de floraison : nombre d'espèces en fleur par mois (mars à octobre), un seul maximum. */
function jardin3(rng: Rng): Campaign {
  const months = MONTHS.slice(2);
  const peak = rng.int(3, 5);
  const values = draw(
    () => months.map((_, i) => Math.max(2, 14 - 3 * Math.abs(i - peak) + rng.int(-1, 1))),
    (v) => v.filter((x) => x === Math.max(...v)).length === 1 && new Set(v).size >= 6,
  );
  const max = Math.max(...values);
  const peakName = months[values.indexOf(max)] ?? '';
  const visual = {
    kind: 'courbe' as const,
    caption: 'Espèces de plantes en fleur dans le jardin, mois par mois',
    xLabel: 'Mois',
    yLabel: 'Espèces en fleur',
    points: months.map((m, i) => ({ x: m, y: values[i] ?? 0 })),
  };
  const iAsk = rng.pick([0, 1, 6, 7].filter((i) => values[i] !== max));
  const askName = months[iAsk] ?? '';
  const askValue = values[iAsk] ?? 0;
  const others = rng.shuffle(months.filter((m) => m !== peakName)).slice(0, 2);
  const cards = [
    num(
      rng,
      {
        id: 'lire',
        visual,
        prompt: `Combien d’espèces sont en fleur en ${askName} ?`,
        intro: 'Le graphique montre la floraison du jardin de mars à octobre.',
      },
      askValue,
      [
        [askValue + 2, `Sur la courbe, le point de ${askName} est à ${askValue}, pas ${askValue + 2}.`],
        [askValue + 4, `Sur la courbe, le point de ${askName} est à ${askValue}, pas ${askValue + 4}.`],
      ],
    ),
    choose(
      rng,
      { id: 'pic', visual, prompt: 'Quel mois a le plus d’espèces en fleur ?', kind: 'comparaison' },
      { label: peakName },
      others.map((m) => ({
        label: m,
        why: `En ${m}, il y en a ${values[months.indexOf(m)] ?? 0} : moins que le maximum de ${max}.`,
      })),
      'comparaison',
    ),
    num(
      rng,
      { id: 'ecart', visual, prompt: `Combien d’espèces de plus en ${peakName} qu’en ${askName} ?` },
      max - askValue,
      [
        [max, `Tu as pris le maximum (${max}) sans retrancher les ${askValue} de ${askName}.`],
        [max + askValue, `Tu as additionné (${max} + ${askValue}) au lieu de soustraire.`],
      ],
    ),
    choose(
      rng,
      { id: 'conclure', visual, prompt: 'Quelle conclusion peux-tu écrire dans ton carnet ?', kind: 'justification' },
      { label: `Le plus d’espèces fleurissent en ${peakName} (${max} espèces).` },
      [
        {
          label: 'Il y a toujours le même nombre d’espèces en fleur.',
          why: `La courbe monte et descend : ${askValue} en ${askName}, ${max} en ${peakName}.`,
        },
        {
          label: `Toutes les espèces du jardin fleurissent en ${peakName}.`,
          why: `Le graphique compte ${max} espèces en fleur ce mois-là, pas toutes celles du jardin.`,
        },
      ],
      'justification',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que la floraison est la plus forte en ${peakName} (${max} espèces).`,
      'Je me suis appuyé sur la courbe de floraison relevée de mars à octobre.',
    ),
  };
}

// ——— Station de la mare (inchangée) ———————————————————————————————————————

function mare(level: 1 | 2 | 3, rng: Rng | null): Campaign {
  if (level === 1) {
    const s = buildN1(rng ? drawN1(rng) : N1_DEFAULT, rng);
    return {
      cards: s.cards,
      journal: journal(
        `J’ai séparé l’observé du supposé : ${String(s.notebook.total)} animaux notés en 30 minutes.`,
        'Je me suis appuyé sur le relevé de la mare.',
      ),
    };
  }
  if (level === 2) {
    const s = buildN2(rng ? drawN2(rng) : N2_DEFAULT, rng);
    return {
      cards: s.cards,
      journal: journal(
        `J’ai décidé de comparer à durée égale : mare ${String(s.notebook.mare)}, ruisseau ${String(s.notebook.ruisseau)} en 10 minutes.`,
        'Je me suis appuyé sur deux relevés de la même durée.',
      ),
    };
  }
  const s = buildN3(rng ? drawN3(rng) : N3_DEFAULT, rng);
  return {
    cards: s.cards,
    journal: journal(
      `J’ai posé le panneau ${s.notebook.winner === 'ruisseau' ? 'au ruisseau' : 'à la mare'} : ${String(s.notebook.sWin)} animaux contre ${String(s.notebook.sLose)} sur 3 jours.`,
      'Je me suis appuyé sur trois jours de relevés, à durée égale.',
    ),
  };
}

// ——— Serre ———————————————————————————————————————————————————————————————

const FACTORS = [
  { key: 'lumiere', name: 'la lumière', a: 'au soleil', b: 'à l’ombre' },
  { key: 'eau', name: 'l’eau', a: 'arrosé chaque jour', b: 'arrosé une fois par semaine' },
  { key: 'chaleur', name: 'la chaleur', a: 'au chaud (22 °C)', b: 'au frais (12 °C)' },
] as const;

function serre1(rng: Rng): Campaign {
  const obs = [
    'Les feuilles du bac {x} sont jaunes.',
    'Le plant près de la vitre a {n} tomates vertes.',
    'La terre du pot de gauche est sèche au toucher.',
  ];
  const sup = [
    {
      t: 'Les tomates poussent mal parce qu’il manque de lumière.',
      r: 'Tu as mesuré la lumière ?',
      why: 'Rien n’a été mesuré : c’est une hypothèse à tester.',
    },
    {
      t: 'Elles manquent d’eau.',
      r: 'Le pot est mouillé, regarde !',
      why: 'Personne n’a comparé l’arrosage : c’est une hypothèse.',
    },
    {
      t: 'La nuit, il fait trop froid dans la serre.',
      r: 'Tu as un thermomètre ?',
      why: 'Aucune température n’a été relevée : c’est une idée à vérifier.',
    },
  ];
  const x = rng.pick(['A', 'B', 'C']);
  const n = rng.int(2, 6);
  const pickO = rng.shuffle(obs).slice(0, 2);
  const pickS = rng.shuffle(sup).slice(0, 2);
  const mix = rng.shuffle([
    ...pickO.map((t) => ({ o: true as const, t })),
    ...pickS.map((s) => ({ o: false as const, t: s.t, s })),
  ]);
  const cats = [
    { id: 'observation', label: 'Observation' },
    { id: 'hypothese', label: 'Hypothèse' },
  ];
  const cards: CardDef[] = mix.map((m, i) => {
    const text = fill(m.t, { x, n });
    return sort(
      {
        id: `t${i + 1}`,
        intro:
          i === 0 ? 'Les tomates de la serre poussent mal. Avant de chercher pourquoi, trie ce que tu sais.' : null,
        prompt: `Observation ou hypothèse ? « ${text} »`,
        terms: i === 0 ? [T.hypothese] : [],
      },
      cats,
      m.o ? 'observation' : 'hypothese',
      m.o
        ? 'Ce que tu as noté de tes yeux est une observation : elle ne dit pas encore pourquoi.'
        : `Tu notes « ${text} » comme un fait. Un visiteur répond : « ${'s' in m ? m.s.r : ''} » ${'s' in m ? m.s.why : ''}`,
    );
  });
  const f = rng.pick(FACTORS);
  cards.push(
    choose(
      rng,
      {
        id: 'tester',
        prompt: `Comment tester l’idée « il manque ${f.key === 'lumiere' ? 'de lumière' : f.key === 'eau' ? 'd’eau' : 'de chaleur'} » ?`,
      },
      { label: `Comparer deux plants dont seul ${f.name} change` },
      [
        {
          label: 'Changer tout dans la serre en même temps',
          why: 'Les plants vont mieux… mais tu ne sais pas lequel des changements a aidé.',
        },
        {
          label: 'Demander à un ami ce qu’il pense',
          why: 'Ton ami a une idée de plus : une autre hypothèse, pas un test.',
        },
      ],
    ),
  );
  return {
    cards,
    journal: journal(
      'J’ai trié ce que je vois (observations) de ce que je suppose (hypothèses) sur les tomates.',
      `Je me suis appuyé sur ce qui a été noté dans la serre, et je testerai ${f.name}.`,
    ),
  };
}

function serre2(rng: Rng): Campaign {
  const f = rng.pick(FACTORS);
  const others = FACTORS.filter((x) => x.key !== f.key);
  const [o1, o2] = others;
  if (!o1 || !o2) throw new Error('facteurs');
  const state = (changed: readonly string[]) => FACTORS.map((x) => (changed.includes(x.key) ? x.b : x.a));
  const pots = rng.shuffle([
    { name: 'Pot 2', changed: [f.key] },
    { name: 'Pot 3', changed: [f.key, o1.key] },
    { name: 'Pot 4', changed: [o2.key] },
  ]);
  const rel = table(
    'Conditions des pots (le pot 1 est le pot témoin)',
    ['Pot', 'Lumière', 'Eau', 'Chaleur'],
    [['Pot 1 (témoin)', ...state([])], ...pots.map((p) => [p.name, ...state(p.changed)])].sort((x, y) =>
      String(x[0]).localeCompare(String(y[0])),
    ),
  );
  const right = pots.find((p) => p.changed.length === 1 && p.changed[0] === f.key);
  const two = pots.find((p) => p.changed.length === 2);
  const other = pots.find((p) => p.changed.length === 1 && p.changed[0] === o2.key);
  if (!right || !two || !other) throw new Error('pots');
  const cards = [
    choose(
      rng,
      {
        id: 'quel-pot',
        intro: 'Tu veux savoir si ' + f.name + ' joue sur la croissance des tomates. Le pot 1 est le pot témoin.',
        table: rel,
        prompt: `Avec quel pot compares-tu le pot 1 pour tester ${f.name} ?`,
        terms: [T.temoin, T.facteur],
      },
      { label: right.name },
      [
        {
          label: two.name,
          why: `${two.name} change ${f.name} ET ${o1.name}. Si la plante pousse mieux, tu ne sais pas lequel a joué.`,
        },
        { label: other.name, why: `${other.name} change ${o2.name}, pas ${f.name} : tu testerais autre chose.` },
      ],
    ),
    num(rng, { id: 'compte', table: rel, prompt: `Combien de facteurs changent entre le pot 1 et ${two.name} ?` }, 2, [
      [1, `Regarde bien : ${two.name} diffère du pot 1 par ${f.name} et par ${o1.name}.`],
      [3, `Un des trois facteurs est identique au pot 1 : il n’y en a pas 3 de différents.`],
    ]),
    yesNo(
      { id: 'vf', table: rel, prompt: `En comparant le pot 1 et ${two.name}, on peut savoir si ${f.name} agit.` },
      'faux',
      `Le pot ${two.name.slice(4)} pousse mieux. Est-ce ${f.name} ? ${o1.name} ? Impossible de trancher : deux choses ont changé.`,
    ),
    choose(rng, { id: 'temoin', prompt: 'À quoi sert le pot témoin ?' }, { label: 'À comparer : on n’y change rien' }, [
      {
        label: 'À recevoir tous les changements à la fois',
        why: 'Un pot où tout change ne sert plus de point de comparaison.',
      },
      {
        label: 'À remplacer les pots qui poussent mal',
        why: 'Le témoin reste là jusqu’à la fin : on le compare, on ne le remplace pas.',
      },
    ]),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé de ne changer que ${f.name} entre ${right.name.toLowerCase()} et le pot témoin.`,
      'Je me suis appuyé sur le principe « un seul facteur change à la fois ».',
    ),
  };
}

function serre3(rng: Rng): Campaign {
  const weeks = ['sem. 0', 'sem. 1', 'sem. 2', 'sem. 3', 'sem. 4', 'sem. 5'];
  const step = rng.int(2, 4);
  const values = [3, ...Array.from({ length: 5 }, (_, i) => 3 + step * (i + 1) + (i === 2 ? rng.int(1, 2) : 0))];
  const visual = {
    kind: 'courbe' as const,
    caption: 'Hauteur d’un plant de tomate, semaine par semaine',
    xLabel: 'Semaine',
    yLabel: 'Hauteur (cm)',
    points: weeks.map((w, i) => ({ x: w, y: values[i] ?? 0 })),
  };
  const a = rng.int(1, 2);
  const b = a + rng.int(2, 3);
  const grow = (values[b] ?? 0) - (values[a] ?? 0);
  const tem = rng.int(10, 14);
  const lum = tem + rng.int(5, 9);
  const rel = table(
    'Hauteur après 5 semaines',
    ['Plant', 'Hauteur (cm)'],
    [
      ['Pot témoin', tem],
      ['Pot avec lampe', lum],
    ],
  );
  const cards = [
    num(
      rng,
      {
        id: 'lire',
        visual,
        intro: 'Tu suis un plant de tomate pendant 5 semaines. La courbe donne sa hauteur en cm.',
        prompt: `Quelle hauteur à la ${weeks[b]} ?`,
      },
      values[b] ?? 0,
      [
        [(values[b] ?? 0) + 3, `À la ${weeks[b]}, la courbe est à ${values[b]} cm, pas ${(values[b] ?? 0) + 3}.`],
        [values[a] ?? 0, `${values[a]} cm, c’est la hauteur de la ${weeks[a]} : décale-toi d’un cran sur l’axe.`],
      ],
      ' cm',
    ),
    num(
      rng,
      {
        id: 'pousse',
        visual,
        prompt: `De combien de cm le plant a-t-il grandi entre la ${weeks[a]} et la ${weeks[b]} ?`,
      },
      grow,
      [
        [values[b] ?? 0, `Tu as lu la hauteur (${values[b]} cm) sans retrancher celle de la ${weeks[a]}.`],
        [(values[b] ?? 0) + (values[a] ?? 0), 'Tu as additionné les deux hauteurs au lieu de calculer l’écart.'],
      ],
      ' cm',
    ),
    num(
      rng,
      {
        id: 'ecart',
        table: rel,
        prompt: 'De combien de cm le pot avec lampe dépasse-t-il le pot témoin ?',
        intro: 'Deuxième expérience : deux pots identiques, seule la lumière change.',
      },
      lum - tem,
      [
        [lum, `${lum} cm est la hauteur du pot avec lampe, pas l’écart avec le témoin (${tem} cm).`],
        [lum + tem, 'Tu as additionné les deux hauteurs au lieu de calculer l’écart.'],
      ],
      ' cm',
    ),
    choose(
      rng,
      { id: 'conclure', table: rel, prompt: 'Que peux-tu conclure dans ton carnet ?', kind: 'justification' },
      { label: `Avec la lampe, le plant mesure ${lum - tem} cm de plus : la lumière semble aider.` },
      [
        {
          label: 'La lumière fait forcément pousser toutes les plantes plus vite.',
          why: 'Tu n’as testé qu’une plante : tu ne peux pas parler de toutes les plantes.',
        },
        {
          label: 'La lampe ne change rien.',
          why: `Les deux pots ne mesurent pas pareil : ${lum} cm contre ${tem} cm.`,
        },
      ],
      'justification',
    ),
  ];
  return {
    cards,
    journal: journal(
      `J’ai décidé que la lumière aide : +${lum - tem} cm après 5 semaines.`,
      'Je me suis appuyé sur une courbe de croissance et un pot témoin.',
    ),
  };
}

export const ECO_GENERATORS = {
  'eco-jardin': [gen(jardin1), gen(jardin2), gen(jardin3)],
  'eco-mare': [1, 2, 3].map((l) => (rng: Rng | null) => mare(l as 1 | 2 | 3, rng)),
  'eco-serre': [gen(serre1), gen(serre2), gen(serre3)],
} as const;
