import { choice, distinct, nonZero, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import { r } from '../../rational.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { bossOf, sgn } from '../kit.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-3e-n04 : les notions du chapitre « Translations et vecteurs » passent à 5 niveaux.
 * Programme de 3e en vigueur pour le brevet : cycle 4 (BOEN n° 31 du 30 juillet 2020, version Éduscol),
 * extrait « Troisième — Translations et vecteurs ».
 */
const PROG = 'cycle4-2020';

/** Phrase de « sens » appuyée sur un passage exact du programme du cycle 4 (2020). */
const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROG, citation });

/** Notion existante portée à 5 niveaux : identifiant conservé, version 2, sens et sources du registre. */
const N5 = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: Sens | readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill => {
  const s = S(id, title, objective, memo, generate);
  const list: readonly Sens[] = Array.isArray(why) ? (why as readonly Sens[]) : [why as Sens];
  return { ...s, levels: 5, version: 2, sens: list, lesson: { ...s.lesson, sources: [PROG, 'maths-cycle4-2026'] } };
};

// ——— Translations et vecteurs ———

/** « de 3 carreaux vers la droite et de 2 vers le haut » (composante nulle omise). */
const depl = (dx: number, dy: number) =>
  [
    dx ? `de ${Math.abs(dx)} carreau${Math.abs(dx) > 1 ? 'x' : ''} vers la ${dx > 0 ? 'droite' : 'gauche'}` : '',
    dy ? `de ${Math.abs(dy)} carreau${Math.abs(dy) > 1 ? 'x' : ''} vers le ${dy > 0 ? 'haut' : 'bas'}` : '',
  ]
    .filter(Boolean)
    .join(' et ');

/** Tire M et le déplacement (dx, dy) tels que l’image de M tient dans le quadrillage. */
const tirage = (rng: Rng, lim: number, dx: number, dy: number) => {
  for (;;) {
    const m = { x: rng.int(-lim, lim), y: rng.int(-lim, lim) };
    const img = { x: m.x + dx, y: m.y + dy };
    if (Math.abs(img.x) > lim || Math.abs(img.y) > lim) continue;
    return { m, img };
  }
};

/** Question « touche l’image de M » pour un déplacement donné. */
const imageDe = (
  rng: Rng,
  lim: number,
  dx: number,
  dy: number,
  prompt: (m: { x: number; y: number }) => string,
  coord: boolean,
): QuestionDraft => {
  const { m, img } = tirage(rng, lim, dx, dy);
  return {
    prompt: prompt(m),
    figure: {
      kind: 'grid',
      xMin: -lim,
      xMax: lim,
      yMin: -lim,
      yMax: lim,
      axes: coord,
      points: [{ name: 'M', x: m.x, y: m.y, color: 'accent' }],
      pick: true,
    },
    answer: { kind: 'point', ...img },
    traps: (() => {
      const candidats = [
        { point: { x: m.x - dx, y: m.y - dy }, why: 'Attention au sens du vecteur : on recule au lieu d’avancer.' },
        ...(dx !== dy && dx !== -dy
          ? [
              {
                point: { x: m.x + dy, y: m.y + dx },
                why: 'L’ordre compte : d’abord vers la droite, puis vers le haut.',
              },
            ]
          : []),
        { point: { x: m.x + dx, y: m.y }, why: 'Seule la composante horizontale a été appliquée.' },
        { point: { x: m.x, y: m.y }, why: 'Tu es resté sur M : applique à M le déplacement de u.' },
      ];
      const vus = new Set<string>();
      const out: typeof candidats = [];
      for (const t of candidats) {
        const cle = `${t.point.x};${t.point.y}`;
        if (vus.has(cle)) continue;
        if (t.point.x === img.x && t.point.y === img.y) continue;
        if (Math.abs(t.point.x) > lim || Math.abs(t.point.y) > lim) continue;
        vus.add(cle);
        out.push(t);
        if (out.length === 2) break;
      }
      return out;
    })(),
    hint: 'Fais subir à M le même déplacement que le vecteur u.',
    steps: coord
      ? [
          `Repère les coordonnées de u : (${sgn(dx)} ; ${sgn(dy)}) et de M : (${sgn(m.x)} ; ${sgn(m.y)}).`,
          `Additionne : (${sgn(dx)} ; ${sgn(dy)}) + (${sgn(m.x)} ; ${sgn(m.y)}) = (${sgn(img.x)} ; ${sgn(img.y)}).`,
          `Conclus : M′ a pour coordonnées **(${img.x} ; ${img.y})**.`,
        ]
      : [
          `Repère le déplacement de u : ${depl(dx, dy)}.`,
          'Pars de M et applique ce même déplacement.',
          `Touche le nœud **(${img.x} ; ${img.y})**.`,
        ],
    targetSeconds: 40,
  };
};

const vecteurImage = N5(
  'm3-vecteur-image',
  'Translation de vecteur donné',
  'Définir et utiliser la translation : définition ponctuelle avec parallélogramme',
  [
    'L’**image** de M par la translation de **vecteur** u est le point M′ tel que ABM′M soit un **parallélogramme**.',
    'M′ s’obtient en appliquant à M le même déplacement que celui de A vers B.',
  ],
  sens(
    'usage',
    'Un vecteur modélise un déplacement : un pas de côté, un courant marin, une pente de toboggan.',
    'Définir et utiliser la translation : définition ponctuelle avec parallélogramme.',
  ),
  (rng, level) => {
    if (level === 1) {
      const dx = nonZero(rng, -4, 4);
      return imageDe(
        rng,
        5,
        dx,
        0,
        () => `Le vecteur u se déplace ${depl(dx, 0)}. Touche l’image de M par la translation de vecteur u.`,
        false,
      );
    }
    if (level === 2) {
      const dy = nonZero(rng, -4, 4);
      return imageDe(
        rng,
        5,
        0,
        dy,
        () => `Le vecteur u se déplace ${depl(0, dy)}. Touche l’image de M par la translation de vecteur u.`,
        false,
      );
    }
    if (level === 3) {
      const dx = nonZero(rng, -4, 4);
      const dy = nonZero(rng, -4, 4);
      return imageDe(
        rng,
        5,
        dx,
        dy,
        () => `Le vecteur u se déplace ${depl(dx, dy)}. Touche l’image de M par la translation de vecteur u.`,
        false,
      );
    }
    if (level === 4) {
      const dx = nonZero(rng, -5, 5);
      const dy = nonZero(rng, -5, 5);
      return imageDe(
        rng,
        6,
        dx,
        dy,
        () =>
          `Le vecteur u a pour coordonnées (${sgn(dx)} ; ${sgn(dy)}). Touche l’image de M par la translation de vecteur u.`,
        true,
      );
    }
    const dx = nonZero(rng, -5, 5);
    const dy = nonZero(rng, -5, 5);
    return imageDe(
      rng,
      6,
      dx,
      dy,
      (m) =>
        `Un pion est en M(${sgn(m.x)} ; ${sgn(m.y)}) sur un plan quadrillé. Il subit la translation de vecteur u = (${sgn(dx)} ; ${sgn(dy)}). Touche son image M′.`,
      true,
    );
  },
);

const chasles = N5(
  'm3-chasles',
  'Somme de vecteurs, relation de Chasles',
  'Découvrir et utiliser la relation de Chasles',
  [
    '**Relation de Chasles** : →AB + →BC = →AC ; le point du milieu « s’efface ».',
    '→AB + →BA = **vecteur nul** : un aller-retour ne déplace pas.',
  ],
  sens(
    'usage',
    'Chasles simplifie une chaîne de déplacements : seuls le départ et l’arrivée comptent.',
    'Découvrir et utiliser la relation de Chasles.',
  ),
  (rng, level) => {
    if (level === 1) {
      return {
        prompt: 'Simplifie →AB + →BC.',
        ...choice(rng, '→AC', [
          { label: '→CA', why: 'Attention au sens : on part de A, pas de C.' },
          { label: '→BB', why: 'C’est B qui « s’efface », pas le résultat.' },
          { label: '→ABC', why: 'Un vecteur n’a que deux extrémités.' },
        ]),
        hint: 'Le point du milieu s’efface : garde le départ et l’arrivée.',
        steps: [
          'Regarde le point B : il termine le 1er vecteur et commence le 2e.',
          'Efface-le dans la somme.',
          'Conclus : →AB + →BC = **→AC**.',
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const [a, b, c] = distinct(rng, 3, () => rng.pick(['A', 'B', 'C', 'D', 'E', 'M', 'N']));
      const good = `→${a}${c}`;
      return {
        prompt: `Simplifie →${a}${b} + →${b}${c}.`,
        ...choice(rng, good, [
          { label: `→${c}${a}`, why: `Attention au sens : on part de ${a}.` },
          { label: `→${b}${b}`, why: `C’est ${b} qui « s’efface ».` },
          { label: `→${a}${b}${c}`, why: 'Un vecteur n’a que deux extrémités.' },
        ]),
        hint: 'Le point du milieu s’efface : garde le départ et l’arrivée.',
        steps: [
          `Regarde le point ${b} : il termine le 1er vecteur et commence le 2e.`,
          'Efface-le dans la somme.',
          `Conclus : →${a}${b} + →${b}${c} = **${good}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const [a, b, c] = distinct(rng, 3, () => rng.pick(['A', 'B', 'C', 'D', 'E', 'M', 'N']));
      const good = `→${c}${b}`;
      return {
        prompt: `Simplifie →${c}${a} + →${a}${b}.`,
        ...choice(rng, good, [
          { label: `→${a}${c}`, why: `Le départ du total est ${c}, pas ${a}.` },
          { label: `→${b}${c}`, why: 'Attention au sens : on arrive en ' + String(b) + '.' },
          { label: `→${c}${a}`, why: 'Il reste un vecteur à ajouter.' },
        ]),
        hint: 'Cherche le point partagé par les deux vecteurs.',
        steps: [
          `Regarde le point ${a} : il termine le 1er vecteur et commence le 2e.`,
          'Efface-le dans la somme.',
          `Conclus : la chaîne va de ${c} à ${b}, **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const [a, b, c, d] = distinct(rng, 4, () => rng.pick(['A', 'B', 'C', 'D', 'E', 'F']));
      const good = `→${a}${d}`;
      return {
        prompt: `Simplifie →${a}${b} + →${b}${b} + →${b}${c} + →${c}${d}.`,
        ...choice(rng, good, [
          { label: `→${a}${c}`, why: 'Il reste encore un vecteur à ajouter.' },
          { label: `→${d}${a}`, why: `Le départ est ${a}.` },
          {
            label: `→${b}${d}`,
            why: `→${b}${b} est le vecteur nul : il ne compte pas, mais ${b} ne s’efface pas ici.`,
          },
        ]),
        hint: `→${b}${b} est le vecteur nul : enlève-le d’abord.`,
        steps: [
          `Repère le vecteur nul →${b}${b} au milieu de la somme.`,
          'Enlève-le, puis applique Chasles.',
          `Conclus : →${a}${b} + →${b}${c} + →${c}${d} = **${good}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const dx1 = rng.int(1, 5);
    const dy1 = nonZero(rng, -5, 5);
    const dx2 = nonZero(rng, -5, 5);
    const dy2 = rng.int(1, 5);
    const sx = dx1 + dx2;
    const sy = dy1 + dy2;
    const good = `(${sgn(sx)} ; ${sgn(sy)})`;
    return {
      prompt: `→AB a pour coordonnées (${sgn(dx1)} ; ${sgn(dy1)}) et →BC (${sgn(dx2)} ; ${sgn(dy2)}). Quelles sont les coordonnées de →AB + →BC ?`,
      ...choice(rng, good, [
        {
          label: `(${sgn(dx1 - dx2)} ; ${sgn(dy1 - dy2)})`,
          why: 'On additionne les coordonnées une à une : x avec x, y avec y, signes compris.',
        },
        { label: `(${sgn(dx1)} ; ${sgn(sy)})`, why: 'Les deux abscisses s’additionnent aussi.' },
        { label: `(${sgn(sx)} ; ${sgn(dy1)})`, why: 'Les deux ordonnées s’additionnent aussi.' },
      ]),
      hint: 'Additionne les abscisses entre elles, puis les ordonnées entre elles.',
      steps: [
        `Additionne les abscisses : ${sgn(dx1)} + ${sgn(dx2)} = ${sgn(sx)}.`,
        `Additionne les ordonnées : ${sgn(dy1)} + ${sgn(dy2)} = ${sgn(sy)}.`,
        `Conclus : **${good}**.`,
      ],
      targetSeconds: 40,
    };
  },
);

const vecteursEgaux = N5(
  'm3-vecteurs-egaux',
  'Vecteurs égaux et parallélogramme',
  'Définir et utiliser les notions de vecteur, de vecteurs égaux, de vecteur nul, d’opposé d’un vecteur',
  [
    'Deux **vecteurs** égaux ont même direction, même sens et même longueur.',
    'L’**opposé** de →AB est →BA ; dans un parallélogramme ABCD, →AB = →DC.',
  ],
  sens(
    'usage',
    'Dire que deux vecteurs sont égaux sert à reconnaître qu’un quadrilatère est un parallélogramme.',
    'Définir et utiliser les notions de vecteur, de vecteurs égaux, de vecteur nul, d’opposé d’un vecteur.',
  ),
  (rng, level) => {
    if (level === 1 || level === 2) {
      const q =
        level === 1
          ? { p: 'ABCD est un parallélogramme. Quel vecteur est égal à →AB ?', a: '→DC', w: ['→CD', '→BC', '→AD'] }
          : { p: 'ABCD est un parallélogramme. Quel vecteur est égal à →AD ?', a: '→BC', w: ['→CB', '→DC', '→AB'] };
      return {
        prompt: q.p,
        ...choice(
          rng,
          q.a,
          q.w.map((w) => ({ label: w, why: 'Vérifie direction, sens et longueur : l’ordre des lettres compte.' })),
        ),
        hint: 'Dans un parallélogramme, les côtés opposés sont parallèles et de même longueur.',
        steps: [
          'Rappelle-toi la règle des côtés opposés du parallélogramme.',
          'Compare direction, sens et longueur des deux vecteurs.',
          `Conclus : le vecteur égal est **${q.a}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const [e, f] = distinct(rng, 2, () => rng.pick(['E', 'F', 'G', 'H', 'K', 'L']));
      return {
        prompt: `Quel est l’opposé du vecteur →${e}${f} ?`,
        ...choice(rng, `→${f}${e}`, [
          { label: `→${e}${f}`, why: 'L’opposé a le sens contraire : les lettres sont inversées.' },
          { label: `→${e}${e}`, why: `→${e}${e} est le vecteur nul, pas l’opposé.` },
          { label: `→${f}${f}`, why: `→${f}${f} est aussi le vecteur nul.` },
        ]),
        hint: 'Inverse les deux lettres du vecteur.',
        steps: [
          `Écris le vecteur à l’envers : de ${f} vers ${e}.`,
          'Vérifie le sens : les lettres sont inversées.',
          `Conclus : **→${f}${e}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const [a, b, c] = distinct(rng, 3, () => rng.pick(['A', 'B', 'C', 'M', 'N', 'P']));
      return {
        prompt: 'Quel vecteur est égal au vecteur nul ?',
        ...choice(rng, `→${a}${a}`, [
          { label: `→${a}${b}`, why: 'Ses deux extrémités sont distinctes : ce n’est pas le vecteur nul.' },
          { label: `→${b}${a}`, why: 'Le vecteur nul a ses deux extrémités confondues.' },
          { label: `→${a}${c}`, why: 'Un vecteur nul s’écrit avec deux fois la même lettre.' },
        ]),
        hint: 'Le vecteur nul part d’un point et y revient.',
        steps: [
          'Cherche un vecteur dont les deux extrémités sont confondues.',
          'Vérifie chaque proposition, lettre par lettre.',
          `Conclus : seule **→${a}${a}** convient.`,
        ],
        targetSeconds: 25,
      };
    }
    return {
      prompt: 'ABCD est un parallélogramme et M est le milieu de [AC]. Quel vecteur est égal à →AM ?',
      ...choice(rng, '→MC', [
        { label: '→CM', why: '→CM est l’opposé de →MC : le sens est inversé.' },
        {
          label: '→AB',
          why: 'Dans un parallélogramme, les diagonales se coupent en leur milieu : compare les directions.',
        },
        { label: '→AD', why: 'M est sur la diagonale [AC], pas sur le côté [AD].' },
      ]),
      hint: 'Les diagonales d’un parallélogramme se coupent en leur milieu.',
      steps: [
        'Place M, milieu de [AC] : A, M et C sont alignés, avec AM = MC.',
        'Compare direction, sens et longueur de →AM et →MC.',
        'Conclus : **→MC** est égal à →AM.',
      ],
      targetSeconds: 35,
    };
  },
);

export const vecteurs = C(
  'm3-vecteurs',
  'geometrie',
  'Translations et vecteurs',
  [vecteurImage, vecteursEgaux, chasles],
  bossOf(
    [
      S(
        'm3-boss-vecteurs-bateau',
        'Problème : le bateau et le courant',
        'Définir et utiliser la somme de deux vecteurs par enchainement de deux translations',
        [
          'Deux déplacements à la suite : on additionne les vecteurs (on additionne les déplacements en largeur, puis en hauteur).',
        ],
        (rng) => {
          const a = rng.int(2, 8);
          const b = rng.int(1, 5);
          return {
            prompt: `Un bateau avance de ${a} km vers l’est, puis le courant le déplace de ${b} km vers l’est et 3 km vers le nord. De combien de km vers l’est s’est-il déplacé en tout ?`,
            answer: num(a + b, 'km'),
            traps: traps(r(a + b), [[a + b + 3, 'Le déplacement vers le nord est dans une autre direction.']]),
            hint: 'Additionne les déplacements vers l’est seulement.',
            steps: [`Vers l’est : ${a} + ${b}.`, `= **${a + b} km**.`],
            targetSeconds: 25,
          };
        },
      ),
      S(
        'm3-boss-vecteurs-chasles',
        'Problème : l’itinéraire',
        'Découvrir et utiliser la relation de Chasles',
        ['→AB + →BC + →CD = →AD : seuls le départ et l’arrivée comptent.'],
        (rng) => {
          const pts = distinct(rng, 4, () => rng.pick(['A', 'B', 'C', 'D', 'E', 'F']));
          const [p, q, s, t] = pts;
          return {
            prompt: `Simplifie →${p}${q} + →${q}${s} + →${s}${t}.`,
            ...choice(rng, `→${p}${t}`, [
              { label: `→${t}${p}`, why: 'Le départ est ' + String(p) + '.' },
              { label: `→${p}${s}`, why: 'Il reste un vecteur à ajouter.' },
            ]),
            hint: 'Applique Chasles deux fois.',
            steps: [
              `→${p}${q} + →${q}${s} = →${p}${s}, puis →${p}${s} + →${s}${t} = →${p}${t}.`,
              `Résultat : **→${p}${t}**.`,
            ],
            targetSeconds: 30,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-vecteurs-piege',
        'Piège : →AB = →CD veut-il dire ABCD parallélogramme ?',
        'Définir et utiliser la translation : définition ponctuelle avec parallélogramme',
        [
          '→AB = →DC ⟺ ABCD parallélogramme. Avec →AB = →CD, c’est ABDC qui est un parallélogramme (attention à l’ordre !).',
        ],
        (rng) => ({
          prompt: 'Si →AB = →CD, quel quadrilatère est un parallélogramme ?',
          ...choice(rng, 'ABDC', [
            { label: 'ABCD', why: 'Pour ABCD, il faudrait →AB = →DC.' },
            { label: 'ACBD', why: 'Suis les extrémités dans l’ordre : A → B, puis D, puis C.' },
          ]),
          hint: '→AB = →DC ⟺ ABCD parallélogramme. Ici le 2e vecteur va de C vers D.',
          steps: ['→AB = →CD : on lit A, B, puis D, puis C.', 'C’est **ABDC** qui est un parallélogramme.'],
          targetSeconds: 30,
        }),
      ),
    ],
  ),
);
