import { choice, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Figure, QuestionDraft } from '../../types.ts';
import { bossOf, NAMES } from '../kit.ts';
import { N2, sens } from './complements-outils.ts';
import { S, C, tenth, unit } from './commun.ts';

const DEG = Math.PI / 180;

// ——— Trigonométrie ———

/** Objectif et passage exacts du programme du cycle 4 (BO n° 10) sur la trigonométrie. */
const TRIGO_OBJ =
  'Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente';
const TRIGO_CIT =
  'Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente.';

const RAPPORTS = ['Le cosinus', 'Le sinus', 'La tangente'] as const;
const RAPPORT_WHY: Record<string, string> = {
  'Le cosinus': 'cos = côté adjacent ÷ hypoténuse.',
  'Le sinus': 'sin = côté opposé ÷ hypoténuse.',
  'La tangente': 'tan = côté opposé ÷ côté adjacent.',
};

const rightAt = (angleLabel: string, labels: [string | null, string | null, string | null]): Figure => ({
  kind: 'polygon',
  vertices: [
    { name: 'A', x: 0, y: 0 },
    { name: 'B', x: 7, y: 0 },
    { name: 'C', x: 0, y: 4 },
  ],
  sideLabels: labels,
  angleLabels: [null, angleLabel, null],
  rightAngles: [0],
});

/** Niveau 1 ou 5 : nommer le bon rapport (triangle nommé au niveau 5). */
function choisirCote(rng: Rng, level: 1 | 5): QuestionDraft {
  const known =
    level === 5
      ? rng.pick([
          { side: 'AB', known: 'l’hypoténuse BC et le côté adjacent AB', a: 'Le cosinus' },
          { side: 'AC', known: 'l’hypoténuse BC et le côté opposé AC', a: 'Le sinus' },
        ])
      : rng.pick([
          { side: '', known: 'le côté adjacent et l’hypoténuse', a: 'Le cosinus' },
          { side: '', known: 'le côté opposé et l’hypoténuse', a: 'Le sinus' },
          { side: '', known: 'le côté opposé et le côté adjacent', a: 'La tangente' },
        ]);
  const prompt =
    level === 5
      ? `Dans le triangle ABC rectangle en A, on connaît BC = ${rng.int(6, 20)} cm et l’angle B = ${rng.int(25, 65)}°. On veut calculer ${known.side}. Quel rapport choisir ?`
      : `${rng.pick(NAMES)} connaît ${known.known} d’un angle d’un triangle rectangle. Choisis le bon rapport.`;
  const wrong: { label: string; why: string }[] = RAPPORTS.filter((x) => x !== known.a).map((x) => ({
    label: x,
    why: RAPPORT_WHY[x] ?? '',
  }));
  if (level === 5)
    wrong.push({
      label: 'Le théorème de Pythagore',
      why: 'Un angle et l’hypoténuse sont connus : un rapport trigonométrique suffit.',
    });
  return {
    prompt,
    ...(level === 5
      ? { figure: rightAt('B', [known.side === 'AB' ? '?' : null, 'BC', known.side === 'AC' ? '?' : null]) }
      : {}),
    ...choice(rng, known.a, wrong),
    hint: 'Nomme les côtés connus : adjacent, opposé, hypoténuse.',
    steps: [
      level === 5
        ? `Repère le côté cherché : ${known.side} est ${known.side === 'AB' ? 'adjacent' : 'opposé'} à l’angle B.`
        : `Repère ce qui est connu : ${known.known}.`,
      'Cherche le rapport qui relie ces deux côtés : cos, sin ou tan.',
      `Conclus : on utilise **${known.a.toLowerCase()}**.`,
    ],
    targetSeconds: level === 5 ? 40 : 25,
  };
}

/** Niveau 2 : choisir le rapport dans une situation concrète. */
function situationConcrete(rng: Rng): QuestionDraft {
  const scenario = rng.pick([
    {
      ctx: 'on connaît la longueur de l’échelle (l’hypoténuse) et on cherche la hauteur atteinte (le côté opposé)',
      a: 'Le sinus',
    },
    {
      ctx: 'on connaît la distance au pied d’un mur (le côté adjacent) et la hauteur cherchée (le côté opposé)',
      a: 'La tangente',
    },
    {
      ctx: 'on connaît la longueur de l’échelle (l’hypoténuse) et la distance au pied du mur (le côté adjacent)',
      a: 'Le cosinus',
    },
  ]);
  return {
    prompt: `Situation : ${rng.pick(NAMES)} se demande — ${scenario.ctx}. Quel rapport trigonométrique choisir ?`,
    ...choice(rng, scenario.a, [
      ...RAPPORTS.filter((x) => x !== scenario.a).map((x) => ({ label: x, why: RAPPORT_WHY[x] ?? '' })),
      {
        label: 'Aucun : il faut le théorème de Pythagore',
        why: 'Deux côtés sont connus : un rapport trigonométrique suffit.',
      },
    ]),
    hint: 'Nomme les deux côtés connus : adjacent, opposé, hypoténuse.',
    steps: [
      `Repère ce qui est connu dans la situation : ${scenario.ctx}.`,
      'Cherche le rapport qui relie ces deux côtés : cos, sin ou tan.',
      `Conclus : on utilise **${scenario.a.toLowerCase()}**.`,
    ],
    targetSeconds: 30,
  };
}

/** Niveau 3 : associer chaque paire de côtés connus au bon rapport. */
function associerRapports(rng: Rng): QuestionDraft {
  const left = [
    'Avec l’hypoténuse et le côté adjacent',
    'Avec l’hypoténuse et le côté opposé',
    'Avec le côté opposé et le côté adjacent',
  ];
  const base = [...RAPPORTS];
  let shown = rng.shuffle(base);
  while (shown.every((x, i) => x === base[i])) shown = rng.shuffle(base);
  return {
    prompt: `${rng.pick(NAMES)} hésite : associe chaque paire de côtés connus au bon rapport trigonométrique (cos, sin ou tan).`,
    answer: {
      kind: 'match',
      left,
      right: shown,
      pairs: base.map((x) => shown.indexOf(x)),
    },
    traps: [],
    hint: 'cos = adjacent/hypoténuse ; sin = opposé/hypoténuse ; tan = opposé/adjacent.',
    steps: [
      'Repère dans chaque phrase les deux côtés nommés.',
      'Associe : adjacent + hypoténuse → cosinus ; opposé + hypoténuse → sinus ; opposé + adjacent → tangente.',
      'Vérifie que chaque rapport est utilisé une seule fois : **cosinus, sinus, tangente**.',
    ],
    targetSeconds: 40,
  };
}

/** Niveau 4 : deux côtés connus, aucun angle — Pythagore, pas cos/sin/tan. */
function pythagoreSansAngle(rng: Rng): QuestionDraft {
  const scenario = rng.pick([
    'on connaît les deux côtés de l’angle droit et on cherche l’hypoténuse',
    'on connaît l’hypoténuse et un côté de l’angle droit, et on cherche l’autre côté',
  ]);
  return {
    prompt: `${rng.pick(NAMES)} se demande : dans un triangle rectangle, ${scenario}. Que faut-il utiliser ?`,
    ...choice(rng, 'Le théorème de Pythagore', [
      { label: 'Le cosinus', why: 'cos, sin et tan ont besoin d’un angle ; ici, aucun angle n’est donné.' },
      { label: 'Le sinus', why: 'cos, sin et tan ont besoin d’un angle ; ici, aucun angle n’est donné.' },
      { label: 'La tangente', why: 'cos, sin et tan ont besoin d’un angle ; ici, aucun angle n’est donné.' },
    ]),
    hint: 'Quels sont les trois côtés connus ou cherchés ? Y a-t-il un angle ?',
    steps: [
      'Repère ce qui est connu et ce qu’on cherche : des longueurs de côtés.',
      'Vérifie : aucun angle n’est donné, donc cos, sin et tan ne s’appliquent pas.',
      'Conclus : on utilise **le théorème de Pythagore**.',
    ],
    targetSeconds: 30,
  };
}

const trigoChoisir = N2(
  'm3-trigo-choisir',
  'Quel rapport trigonométrique ?',
  TRIGO_OBJ,
  [
    'Dans un triangle rectangle : **cosinus** = {adjacent/hypoténuse}, **sinus** = {opposé/hypoténuse}, **tangente** = {opposé/adjacent}.',
    'Astuce : SOH CAH TOA.',
  ],
  sens('usage', 'Choisir le bon rapport pour calculer un côté d’un triangle rectangle.', TRIGO_CIT),
  (rng, level) => {
    if (level === 4) return pythagoreSansAngle(rng);
    if (level === 3) return associerRapports(rng);
    if (level === 2) return situationConcrete(rng);
    return choisirCote(rng, level);
  },
);

/** Niveaux 1 et 2 : cos(60°) ou sin(30°) = 0,5, au choix. */
function longueurRemarquable(rng: Rng, level: 1 | 2): QuestionDraft {
  const angle = level === 1 ? 60 : 30;
  const bc = rng.int(3, 10) * 2;
  const side = level === 1 ? 'AB' : 'AC';
  const v = bc / 2;
  const fn = level === 1 ? 'cos' : 'sin';
  const other = tenth(bc * (level === 1 ? Math.sin(angle * DEG) : Math.cos(angle * DEG)));
  return {
    prompt: `ABC est rectangle en A. BC = ${bc} cm et l’angle B mesure ${angle}°. Choisis ${side}.`,
    figure: rightAt(`${angle}°`, [side === 'AB' ? '?' : null, `${bc} cm`, side === 'AC' ? '?' : null]),
    ...choice(rng, `${v} cm`, [
      {
        label: `${fmt(other)} cm`,
        why: `${side} est ${side === 'AB' ? 'adjacent' : 'opposé'} à B : ce n’est pas ${fn === 'cos' ? 'sin' : 'cos'}(B).`,
      },
      { label: `${bc} cm`, why: 'BC est l’hypoténuse : le plus long côté.' },
    ]),
    hint: `${fn}(${angle}°) = 0,5.`,
    steps: [
      `Repère : ${side} est le côté ${side === 'AB' ? 'adjacent' : 'opposé'} à B, et BC est l’hypoténuse.`,
      `Calcule : ${fn}(${angle}°) = 0,5, donc ${side} = ${bc} × 0,5.`,
      `Calcule et conclus : ${side} = **${v} cm**.`,
    ],
    targetSeconds: 40,
  };
}

/** Niveau 3 : calculer un côté avec l’hypoténuse (cos ou sin), arrondi au dixième. */
function longueurAvecHypotenuse(rng: Rng): QuestionDraft {
  const angle = rng.int(20, 70);
  const bc = rng.int(5, 20);
  const kind = rng.pick(['cos', 'sin'] as const);
  const v = kind === 'cos' ? bc * Math.cos(angle * DEG) : bc * Math.sin(angle * DEG);
  const side = kind === 'cos' ? 'AB' : 'AC';
  const otherFn = kind === 'cos' ? Math.sin : Math.cos;
  return {
    prompt: `ABC est rectangle en A. BC = ${bc} cm et l’angle B mesure ${angle}°. Calcule ${side}, arrondi au dixième (en cm).`,
    figure: rightAt(`${angle}°`, [side === 'AB' ? '?' : null, `${bc} cm`, side === 'AC' ? '?' : null]),
    answer: { kind: 'number', value: tenth(v), unit: 'cm', round: 1 },
    traps: traps(tenth(v), [
      [
        tenth(bc * otherFn(angle * DEG)),
        `${side} est ${side === 'AB' ? 'adjacent' : 'opposé'} à B : c’est le ${kind}.`,
      ],
      [
        tenth(bc / (kind === 'cos' ? Math.cos(angle * DEG) : Math.sin(angle * DEG))),
        'On multiplie par l’hypoténuse, on ne divise pas.',
      ],
    ]),
    hint: `${kind}(B) = {${side}/BC}.`,
    steps: [
      `Repère : ${side} est ${side === 'AB' ? 'adjacent' : 'opposé'} à B, BC est l’hypoténuse.`,
      `Écris ${kind}(${angle}°) = {${side}/${bc}}, donc ${side} = ${bc} × ${kind}(${angle}°).`,
      `Calcule à la calculatrice (mode degrés) et conclus : ${side} ≈ **${fmt(tenth(v))} cm**.`,
    ],
    targetSeconds: 50,
  };
}

/** Niveau 4 : tangente, avec les deux côtés de l’angle droit. */
function longueurTangente(rng: Rng): QuestionDraft {
  const angle = rng.int(20, 70);
  const ab = rng.int(4, 15);
  const ac = ab * Math.tan(angle * DEG);
  return {
    prompt: `ABC est rectangle en A. AB = ${ab} cm et l’angle B mesure ${angle}°. Calcule AC, arrondi au dixième (en cm).`,
    figure: rightAt(`${angle}°`, [`${ab} cm`, null, '?']),
    answer: { kind: 'number', value: tenth(ac), unit: 'cm', round: 1 },
    traps: traps(tenth(ac), [
      [tenth(ab / Math.tan(angle * DEG)), 'tan(B) = {AC/AB} : on multiplie par AB, on ne divise pas.'],
      [tenth(ab * Math.sin(angle * DEG)), 'AC est opposé à B et AB adjacent : c’est la tangente.'],
    ]),
    hint: 'tan(B) = {AC/AB}.',
    steps: [
      'Repère : AC est opposé à B, AB est adjacent.',
      `Écris tan(${angle}°) = {AC/${ab}}, donc AC = ${ab} × tan(${angle}°).`,
      `Calcule et conclus : AC ≈ **${fmt(tenth(ac))} cm**.`,
    ],
    targetSeconds: 50,
  };
}

/** Niveau 5 : contexte du cerf-volant (corde = hypoténuse, hauteur = opposé). */
function longueurContexte(rng: Rng): QuestionDraft {
  const L = rng.int(20, 50);
  const a = rng.int(10, 50);
  const h = L * Math.sin(a * DEG);
  return {
    prompt: `Un cerf-volant vole au bout d’une corde de ${L} m. La corde fait un angle de ${a}° avec l’horizontal. Calcule la hauteur du cerf-volant, arrondie au dixième (en m).`,
    answer: { kind: 'number', value: tenth(h), unit: 'm', round: 1 },
    traps: traps(tenth(h), [
      [tenth(L * Math.cos(a * DEG)), 'C’est la distance horizontale au sol, pas la hauteur.'],
      [tenth(L), 'Oubli du sinus : la hauteur n’est pas la corde.'],
    ]),
    hint: 'La corde est l’hypoténuse, la hauteur est opposée à l’angle.',
    steps: [
      'Repère le triangle : la corde est l’hypoténuse, la hauteur est le côté opposé à l’angle.',
      `Écris sin(${a}°) = {h/${L}}, donc h = ${L} × sin(${a}°).`,
      `Calcule et conclus : h ≈ **${fmt(tenth(h))} m**.`,
    ],
    targetSeconds: 60,
  };
}

const trigoLongueur = N2(
  'm3-trigo-longueur',
  'Calculer une longueur avec la trigonométrie',
  TRIGO_OBJ,
  [
    'ABC rectangle en A : cos(B) = {AB/BC}, donc AB = BC × cos(B).',
    'BC, l’**hypoténuse**, est le plus long côté. Calculatrice en degrés !',
  ],
  sens('usage', 'Calculer la hauteur d’un mur ou d’une rampe avec un mètre et un angle.', TRIGO_CIT),
  (rng, level) => {
    if (level === 1 || level === 2) return longueurRemarquable(rng, level);
    if (level === 3) return longueurAvecHypotenuse(rng);
    if (level === 4) return longueurTangente(rng);
    return longueurContexte(rng);
  },
  { advice: 'calculatrice' },
);

/** Niveaux 1 et 2 : valeurs remarquables (cos 60°, sin 30°, tan 45°). */
function angleRemarquable(rng: Rng, level: 1 | 2): QuestionDraft {
  const t = rng.pick([
    { f: 'cos', val: dec(5, 1), angle: 60 },
    { f: 'sin', val: dec(5, 1), angle: 30 },
    { f: 'tan', val: r(1), angle: 45 },
  ]);
  const letter = rng.pick(['B', 'C', 'A']);
  const angles = level === 1 ? [30, 45, 60] : [30, 45, 60, 90];
  const wrong = angles
    .filter((a) => a !== t.angle)
    .map((a) => ({
      label: `${a}°`,
      why:
        a === 90
          ? 'Un angle aigu d’un triangle rectangle mesure moins de 90°.'
          : `Vérifie : ${t.f}(${a}°) ≠ ${fmt(t.val)}.`,
    }));
  return {
    prompt: `Dans le triangle de ${rng.pick(NAMES)}, ${t.f}(${letter}) = ${fmt(t.val)}. ${
      level === 1 ? 'Choisis' : 'Quelle est'
    } la mesure de l’angle ${letter} ?`,
    ...choice(rng, `${t.angle}°`, wrong),
    hint: `Quelle valeur remarquable donne ${t.f} ?`,
    steps: [
      `Repère le rapport et sa valeur : ${t.f}(${letter}) = ${fmt(t.val)}.`,
      'Cherche l’angle connu dont le rapport vaut cette valeur.',
      `Conclus : ${letter} = **${t.angle}°**.`,
    ],
    targetSeconds: 30,
  };
}

/** Niveau 3 : angle avec le cosinus (adjacent et hypoténuse connus). */
function angleCosinus(rng: Rng): QuestionDraft {
  const ab = rng.int(3, 12);
  const bc = rng.int(ab + 2, ab + 12);
  const angle = Math.acos(ab / bc) / DEG;
  return {
    prompt: `ABC est rectangle en A. AB = ${ab} cm et BC = ${bc} cm. Calcule l’angle B, arrondi au degré.`,
    figure: rightAt('?', [`${ab} cm`, `${bc} cm`, null]),
    answer: { kind: 'number', value: unit(angle), unit: '°', round: 0 },
    traps: traps(unit(angle), [
      [unit(Math.asin(ab / bc) / DEG), 'AB est adjacent à B : c’est le cosinus.'],
      [unit(90 - angle), 'C’est la mesure de l’autre angle aigu.'],
    ]),
    hint: 'AB est adjacent à B, BC est l’hypoténuse : cos(B) = {AB/BC}.',
    steps: [
      'Repère : AB est adjacent à B, BC est l’hypoténuse.',
      `Écris cos(B) = {${ab}/${bc}}.`,
      `Calcule B = cos⁻¹(${ab}/${bc}) à la calculatrice et conclus : B ≈ **${fmt(unit(angle))}°**.`,
    ],
    targetSeconds: 50,
  };
}

/** Niveau 4 : angle avec la tangente (deux côtés de l’angle droit connus). */
function angleTangente(rng: Rng): QuestionDraft {
  const ab = rng.int(3, 12);
  const ac = rng.int(3, 15);
  const angle = Math.atan(ac / ab) / DEG;
  return {
    prompt: `ABC est rectangle en A. AB = ${ab} cm et AC = ${ac} cm. Calcule l’angle B, arrondi au degré.`,
    figure: rightAt('?', [`${ab} cm`, null, `${ac} cm`]),
    answer: { kind: 'number', value: unit(angle), unit: '°', round: 0 },
    traps: traps(unit(angle), [
      [unit(Math.atan(ab / ac) / DEG), 'tan(B) = {AC/AB} : opposé sur adjacent.'],
      [unit(90 - angle), 'C’est l’angle C.'],
    ]),
    hint: 'tan(B) = {AC/AB}.',
    steps: [
      'Repère : AC est opposé à B, AB est adjacent.',
      `Écris tan(B) = {${ac}/${ab}}.`,
      `Calcule B = tan⁻¹(${ac}/${ab}) et conclus : B ≈ **${fmt(unit(angle))}°**.`,
    ],
    targetSeconds: 50,
  };
}

/** Niveau 5 : contexte de la rampe (hauteur et distance horizontale connues). */
function angleContexte(rng: Rng): QuestionDraft {
  const h = rng.int(2, 6);
  const d = rng.int(4, 12);
  const angle = Math.atan(h / d) / DEG;
  return {
    prompt: `Une rampe d’accès monte de ${h} m sur une distance horizontale de ${d} m. Calcule l’angle de la rampe avec le sol, arrondi au degré.`,
    answer: { kind: 'number', value: unit(angle), unit: '°', round: 0 },
    traps: traps(unit(angle), [
      [unit(Math.atan(d / h) / DEG), 'Inverse : tan = hauteur ÷ horizontale.'],
      [unit(90 - angle), 'Vérifie : une rampe fait un angle aigu avec le sol.'],
    ]),
    hint: 'tan(angle) = {hauteur/distance horizontale}.',
    steps: [
      'Repère : la hauteur est opposée à l’angle, la distance horizontale est adjacente.',
      `Écris tan(angle) = {${h}/${d}}.`,
      `Calcule et conclus : angle ≈ **${fmt(unit(angle))}°**.`,
    ],
    targetSeconds: 60,
  };
}

const trigoAngle = N2(
  'm3-trigo-angle',
  'Calculer un angle avec la trigonométrie',
  TRIGO_OBJ,
  ['Si cos(B) = 0,5, alors B = arccos(0,5) = 60°.', 'Sur la calculatrice, utilise la touche « cos⁻¹ » (ou « Acs »).'],
  sens('usage', 'Retrouver l’angle d’une pente, d’un toit ou d’une rampe d’accès.', TRIGO_CIT),
  (rng, level) => {
    if (level === 1 || level === 2) return angleRemarquable(rng, level);
    if (level === 3) return angleCosinus(rng);
    if (level === 4) return angleTangente(rng);
    return angleContexte(rng);
  },
  { advice: 'calculatrice' },
);

export const trigonometrie = C(
  'm3-trigonometrie',
  'geometrie',
  'Trigonométrie',
  [trigoChoisir, trigoLongueur, trigoAngle],
  bossOf(
    [
      S(
        'm3-boss-trigo-rampe',
        'Problème : la rampe d’accès',
        'Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente',
        ['Une rampe de longueur L qui monte d’un angle a s’élève de L × sin(a).'],
        (rng) => {
          const L = rng.int(4, 12);
          const a = rng.int(3, 10);
          const h = L * Math.sin(a * DEG);
          return {
            prompt: `Une rampe de ${L} m de long fait un angle de ${a}° avec le sol. De quelle hauteur monte-t-elle, en m, arrondi au centième ?`,
            answer: { ...num(r(Math.round(h * 100), 100), 'm'), round: 2 },
            traps: traps(r(Math.round(h * 100), 100), [
              [r(Math.round(L * Math.cos(a * DEG) * 100), 100), 'La hauteur est **opposée** à l’angle : sinus.'],
            ]),
            hint: 'La rampe est l’hypoténuse, la hauteur est opposée à l’angle.',
            steps: [
              `Écris sin(${a}°) = {h/${L}}, donc h = ${L} × sin(${a}°).`,
              `h ≈ **${fmt(r(Math.round(h * 100), 100))} m**.`,
            ],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm3-boss-trigo-cerf',
        'Problème : la hauteur de l’immeuble',
        'Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente',
        ['À d mètres d’un immeuble, on voit son sommet sous un angle a : hauteur = d × tan(a).'],
        (rng) => {
          const d = rng.int(20, 60);
          const a = rng.int(25, 60);
          const h = d * Math.tan(a * DEG);
          return {
            prompt: `À ${d} m du pied d’un immeuble, on voit son sommet sous un angle de ${a}° avec l’horizontale. Quelle est sa hauteur, arrondie au mètre ?`,
            answer: { ...num(unit(h), 'm'), round: 0 },
            traps: traps(unit(h), [
              [unit(d * Math.sin(a * DEG)), 'On connaît le côté adjacent et on cherche l’opposé : tangente.'],
            ]),
            hint: 'tan(angle) = {hauteur/distance}.',
            steps: [`tan(${a}°) = {h/${d}}, donc h = ${d} × tan(${a}°).`, `h ≈ **${fmt(unit(h))} m**.`],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm3-boss-trigo-piege',
        'Piège : un cosinus plus grand que 1 ?',
        'Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente',
        [
          'cos = adjacent ÷ hypoténuse, et l’hypoténuse est le plus grand côté : un cosinus est toujours **inférieur à 1**.',
        ],
        (rng) => {
          const v = dec(rng.int(11, 19), 1);
          return {
            prompt: `Tao trouve cos(B) = ${fmt(v)}. Est-ce possible ?`,
            ...choice(
              rng,
              'Non',
              [{ label: 'Oui', why: 'L’hypoténuse est le plus grand côté : adjacent ÷ hypoténuse < 1.' }],
              true,
            ),
            hint: 'Quel est le plus grand côté d’un triangle rectangle ?',
            steps: [
              'cos(B) = adjacent ÷ hypoténuse, et l’hypoténuse est plus longue que l’adjacent.',
              `Donc cos(B) < 1 : **non**, ${fmt(v)} est impossible.`,
            ],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
