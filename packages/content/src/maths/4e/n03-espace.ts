import { choice, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import type { QuestionDraft } from '../../types.ts';
import { tenth } from './commun.ts';
import { notion, rounded, SENS } from './n03.ts';

/** Lot ma-4e-n03 : pyramides, cônes et volumes (5 niveaux). */

const unit = (x: number) => r(Math.round(x));

// ——— Reconnaître pyramides et cônes ———

const WHY = {
  Pyramide: 'Une pyramide a une base polygonale et des faces latérales triangulaires qui se rejoignent en un sommet.',
  Cône: 'Un cône a une base en disque et une seule pointe.',
  Cylindre: 'Un cylindre a deux bases en disque identiques et pas de pointe.',
  'Prisme droit': 'Un prisme droit a deux bases identiques et des faces latérales rectangulaires, sans pointe.',
} as const;
type Name = keyof typeof WHY;
const A: Record<Name, string> = {
  Pyramide: 'une pyramide',
  Cône: 'un cône',
  Cylindre: 'un cylindre',
  'Prisme droit': 'un prisme droit',
};

const options = (names: readonly Name[]) => names.map((label) => ({ label, why: WHY[label] }));

export const reconnaitre = notion(
  'm4-pyramide-cone',
  'Reconnaître pyramides et cônes',
  'Reconnaitre des solides (pyramide, cône de révolution)',
  [
    'Une **pyramide** a une **base** polygonale et des faces latérales triangulaires qui se rejoignent au **sommet**.',
    'Un **cône** a une base en **disque** et un sommet. Une pyramide à base de n côtés a n faces latérales.',
  ],
  [SENS.solides, SENS.louvre],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const bank: readonly (readonly [Name, string])[] = [
        ['Pyramide', 'Il a une base carrée et quatre faces triangulaires qui se rejoignent en un sommet.'],
        ['Pyramide', 'Il a une base en triangle et trois faces triangulaires qui se rejoignent en un sommet.'],
        ['Cône', 'Il a une base en disque et se termine en pointe, comme un cornet de glace.'],
        ['Cône', 'Il a une base en disque et une pointe, comme un chapeau de fête.'],
        ['Cylindre', 'Il a deux disques identiques reliés par une surface courbe, comme une boîte de conserve.'],
      ];
      const [name, text] = rng.pick(bank);
      return {
        prompt: `Choisis le nom du solide décrit. ${text}`,
        ...choice(rng, name, options((['Pyramide', 'Cône', 'Cylindre'] as const).filter((n) => n !== name))),
        hint: 'Regarde la forme de la base, puis cherche s’il y a une pointe.',
        steps: [
          'Repère la forme de la base dans la description.',
          'Cherche s’il y a une pointe (un sommet) ou deux bases.',
          `Associe : c’est **${A[name]}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      if (rng.int(0, 1) === 0) {
        const bank: readonly (readonly [Name, string])[] = [
          ['Pyramide', 'Il a une seule base, qui est un polygone, et des faces latérales triangulaires.'],
          ['Prisme droit', 'Il a deux bases polygonales identiques et des faces latérales rectangulaires.'],
          ['Cône', 'Il a une seule base, qui est un disque, et un sommet.'],
          ['Cylindre', 'Il a deux bases qui sont des disques identiques.'],
        ];
        const [name, text] = rng.pick(bank);
        const names: readonly Name[] = ['Pyramide', 'Prisme droit', 'Cône', 'Cylindre'];
        return {
          prompt: `Choisis le nom du solide décrit. ${text}`,
          ...choice(rng, name, options(names.filter((n) => n !== name))),
          hint: 'Compte les bases, puis regarde si elles sont polygonales ou en disque.',
          steps: [
            'Compte les bases : une seule ou deux ?',
            'Repère leur forme : polygone ou disque ?',
            `Associe : c’est **${A[name]}**.`,
          ],
          targetSeconds: 25,
        };
      }
      return {
        prompt: 'Choisis la nature des faces latérales d’une pyramide.',
        ...choice(rng, 'des triangles', [
          { label: 'des rectangles', why: 'Les faces latérales rectangulaires sont celles d’un prisme droit.' },
          { label: 'des disques', why: 'Un disque est la base d’un cône, pas une face de pyramide.' },
          { label: 'des carrés', why: 'La base peut être un carré, mais les faces latérales se rejoignent en pointe.' },
        ]),
        hint: 'Les faces latérales se rejoignent toutes au sommet.',
        steps: [
          'Imagine la pyramide du Louvre : repère les faces qui montent vers la pointe.',
          'Observe leur forme : elles se resserrent vers le sommet.',
          'Conclus : ce sont **des triangles**.',
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const n = rng.int(3, 8);
      const q = rng.pick(['faces latérales', 'faces en tout', 'arêtes', 'sommets'] as const);
      const a = q === 'faces latérales' ? n : q === 'arêtes' ? 2 * n : n + 1;
      return {
        prompt: `Une pyramide a pour base un polygone à ${n} côtés. Combien a-t-elle de ${q} ?`,
        answer: num(a),
        traps: traps(r(a), [
          q === 'arêtes'
            ? [n + 1, 'Compte aussi les arêtes qui montent vers le sommet.']
            : q === 'faces en tout'
              ? [n, 'Pense à la base.']
              : q === 'sommets'
                ? [n, 'Compte aussi le sommet de la pyramide.']
                : [n + 1, 'La base n’est pas une face latérale.'],
          q === 'arêtes'
            ? [n, 'Il y a des arêtes sur la base et des arêtes latérales.']
            : q === 'faces latérales'
              ? [2 * n, 'Il y a une seule face latérale par côté de la base.']
              : [n + 2, 'Il n’y a qu’une base (ou qu’un sommet) en plus.'],
        ]),
        hint: 'Une face latérale par côté de la base ; une arête latérale par sommet de la base.',
        steps: [
          `Compte pour la base : ${n} côtés, donc ${n} sommets et ${n} arêtes.`,
          `Ajoute ce qui monte : ${n} faces latérales, ${n} arêtes latérales et 1 sommet.`,
          `Conclus : **${a}** ${q}.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const n = rng.int(3, 9);
      const q = rng.pick(['arêtes', 'faces en tout', 'sommets'] as const);
      const x = q === 'arêtes' ? 2 * n : n + 1;
      return {
        prompt: `Une pyramide a ${x} ${q}. Combien de côtés a sa base ?`,
        answer: num(n),
        traps: traps(r(n), [
          [
            x,
            q === 'arêtes'
              ? 'C’est le nombre d’arêtes, pas de côtés de la base.'
              : 'Retire la base (ou le sommet) du total.',
          ],
          [
            q === 'arêtes' ? x - 1 : x - 2,
            q === 'arêtes'
              ? 'Il faut diviser le total par 2 : la moitié des arêtes sont celles de la base.'
              : 'Retire un seul élément : la base ou le sommet.',
          ],
        ]),
        hint: 'Pars d’une base à n côtés et compte ce que la pyramide ajoute.',
        steps: [
          q === 'arêtes'
            ? 'Rappelle-toi : une base à n côtés donne n arêtes de base et n arêtes latérales.'
            : 'Rappelle-toi : une base à n côtés donne n faces latérales, plus la base, et n sommets, plus le sommet.',
          q === 'arêtes' ? `Divise le total par 2 : ${x} ÷ 2.` : `Soustrais 1 au total : ${x} − 1.`,
          `Conclus : la base a **${n}** côtés.`,
        ],
        targetSeconds: 30,
      };
    }
    const n = rng.int(3, 6);
    const b = rng.int(4, 10);
    const l = rng.int(6, 14);
    return {
      prompt: `Pour une maquette en bois, on colle une baguette sur chaque arête d’une pyramide. La base a ${n} côtés de ${b} cm et chaque arête latérale mesure ${l} cm. Calcule la longueur totale de baguettes, en cm.`,
      answer: num(n * (b + l), 'cm'),
      traps: traps(r(n * (b + l)), [
        [n * b, 'Il faut aussi les arêtes qui montent vers le sommet.'],
        [n * l, 'Il faut aussi les arêtes de la base.'],
        [b + l, `Il y a ${n} arêtes de base et ${n} arêtes latérales.`],
      ]),
      hint: 'Compte les arêtes de la base, puis celles qui montent vers le sommet.',
      steps: [
        `Compte les arêtes : ${n} sur la base et ${n} latérales.`,
        `Calcule les longueurs : ${n} × ${b} = ${n * b} cm et ${n} × ${l} = ${n * l} cm.`,
        `Additionne : **${n * (b + l)} cm**.`,
      ],
      targetSeconds: 45,
    };
  },
);

// ——— Volume d’une pyramide ———

export const volumePyramide = notion(
  'm4-volume-pyramide',
  'Volume d’une pyramide',
  'Connaitre le volume de la pyramide et du cône de révolution',
  [
    'Le **volume** d’une **pyramide** vaut l’**aire** de sa **base** × sa **hauteur** ÷ 3.',
    'C’est le tiers du volume d’un **prisme droit** de même base et de même hauteur.',
  ],
  [SENS.volumePyramideCone, SENS.louvre],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      if (rng.int(0, 1) === 0) {
        return {
          prompt: 'Choisis la formule du volume d’une pyramide.',
          ...choice(rng, 'aire de la base × hauteur ÷ 3', [
            {
              label: 'aire de la base × hauteur',
              why: 'C’est la formule d’un prisme : la pyramide en occupe le tiers.',
            },
            { label: 'aire de la base × hauteur ÷ 2', why: 'On divise par 3, pas par 2.' },
          ]),
          hint: 'Une pyramide occupe une partie seulement du prisme de même base et même hauteur.',
          steps: [
            'Rappelle-toi : la pyramide est plus « petite » que le prisme de même base.',
            'Pense au tiers : on divise le calcul du prisme par 3.',
            'Choisis : **aire de la base × hauteur ÷ 3**.',
          ],
          targetSeconds: 20,
        };
      }
      return {
        prompt: 'Une pyramide et un prisme droit ont la même base et la même hauteur. Choisis la phrase juste.',
        ...choice(rng, 'La pyramide a un volume 3 fois plus petit.', [
          {
            label: 'La pyramide a le même volume.',
            why: 'La pyramide se resserre vers le sommet : elle occupe moins de place.',
          },
          { label: 'La pyramide a un volume 2 fois plus petit.', why: 'Le rapport est 3, pas 2.' },
        ]),
        hint: 'Rappelle-toi la division qui apparaît dans la formule de la pyramide.',
        steps: [
          'Rappelle-toi la formule : aire de la base × hauteur ÷ 3.',
          'Compare avec le prisme : aire de la base × hauteur.',
          'Conclus : la pyramide est **3 fois plus petite**.',
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const h = rng.int(3, 12);
      if (rng.int(0, 1) === 0) {
        const base = 2 * rng.int(6, 30);
        return {
          prompt: `Une pyramide a une base d’aire ${base} cm^2 et une hauteur de ${h} cm. Choisis le calcul de son volume.`,
          ...choice(rng, `${base} × ${h} ÷ 3`, [
            { label: `${base} × ${h}`, why: 'Tu as calculé le volume d’un prisme : il manque la division par 3.' },
            { label: `${base} × ${h} ÷ 2`, why: 'On divise par 3, pas par 2.' },
            { label: `${base} × ${h} × 3`, why: 'On divise par 3 : la pyramide est plus petite que le prisme.' },
          ]),
          hint: 'Volume = aire de la base × hauteur, puis une division.',
          steps: [
            'Repère l’aire de la base et la hauteur dans l’énoncé.',
            'Multiplie-les entre elles.',
            `Divise le résultat par 3 : c’est **${base} × ${h} ÷ 3**.`,
          ],
          targetSeconds: 25,
        };
      }
      const c = rng.int(3, 12);
      return {
        prompt: `Une pyramide a une base carrée de ${c} cm de côté et une hauteur de ${h} cm. Choisis le calcul de son volume.`,
        ...choice(rng, `${c} × ${c} × ${h} ÷ 3`, [
          { label: `${c} × ${h} ÷ 3`, why: 'L’aire de la base carrée est côté × côté.' },
          { label: `${c} × ${c} × ${h}`, why: 'Tu as calculé le volume d’un prisme : il manque la division par 3.' },
          { label: `${c} × ${c} × ${h} ÷ 2`, why: 'On divise par 3, pas par 2.' },
        ]),
        hint: 'Calcule d’abord l’aire du carré de la base.',
        steps: [
          'Calcule l’aire de la base : côté × côté.',
          'Multiplie-la par la hauteur.',
          `Divise le résultat par 3 : c’est **${c} × ${c} × ${h} ÷ 3**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const c = rng.int(2, 9);
      const h = 3 * rng.int(1, 6);
      const base = c * c;
      const v = (base * h) / 3;
      return {
        prompt: `Une pyramide a une base carrée de ${c} cm de côté et une hauteur de ${h} cm. Calcule son volume en cm^3.`,
        answer: num(v, 'cm^3'),
        traps: traps(r(v), [
          [base * h, 'N’oublie pas de diviser par 3.'],
          [(c * h) / 3, 'L’aire de la base carrée est côté × côté.'],
        ]),
        hint: 'Volume = aire de la base × hauteur ÷ 3.',
        steps: [
          `Calcule l’aire de la base : ${c} × ${c} = ${base} cm^2.`,
          `Multiplie par la hauteur : ${base} × ${h} = ${base * h}.`,
          `Divise par 3 : **${v} cm^3**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      for (;;) {
        const a = rng.int(3, 12);
        const b = rng.int(2, 12);
        const h = rng.int(3, 15);
        if ((a * b * h) % 6 !== 0) continue;
        const v = (a * b * h) / 6;
        return {
          prompt: `Une pyramide a pour base un triangle rectangle dont les côtés de l’angle droit mesurent ${a} cm et ${b} cm. Sa hauteur est ${h} cm. Calcule son volume en cm^3.`,
          answer: num(v, 'cm^3'),
          traps: traps(r(v), [
            [(a * b * h) / 3, 'L’aire d’un triangle rectangle est (côté × côté) ÷ 2.'],
            [(a * b * h) / 2, 'Tu as calculé le volume d’un prisme : divise aussi par 3.'],
            [a * b * h, 'Il faut diviser par 2 pour l’aire du triangle, puis par 3.'],
          ]),
          hint: 'Calcule d’abord l’aire du triangle de la base.',
          steps: [
            `Calcule l’aire de la base : ${a} × ${b} ÷ 2 = ${(a * b) / 2} cm^2.`,
            `Multiplie par la hauteur : ${(a * b) / 2} × ${h} = ${(a * b * h) / 2}.`,
            `Divise par 3 : **${v} cm^3**.`,
          ],
          targetSeconds: 50,
        };
      }
    }
    const c = rng.int(3, 8);
    const k = rng.int(1, 4);
    const h = 3 * k;
    const v = c * c * k;
    const what = rng.pick(['Un presse-papier en verre', 'Une bougie décorative', 'Un porte-crayon'] as const);
    return {
      prompt: `${what} a la forme d’une pyramide à base carrée de ${c} cm de côté. Son volume est ${v} cm^3. Calcule sa hauteur en cm.`,
      answer: num(h, 'cm'),
      traps: traps(r(h), [
        [v / (c * c), 'Rappelle-toi la division par 3 de la formule : la hauteur est 3 fois plus grande.'],
        [(3 * v) / c, 'L’aire de la base carrée est côté × côté.'],
        [3 * v, 'Il faut aussi diviser par l’aire de la base.'],
      ]),
      hint: 'Dans la formule V = B × h ÷ 3, cherche ce qui multiplie h.',
      steps: [
        `Calcule l’aire de la base : ${c} × ${c} = ${c * c} cm^2.`,
        `Multiplie le volume par 3 : ${v} × 3 = ${3 * v}.`,
        `Divise par l’aire de la base : ${3 * v} ÷ ${c * c} = **${h} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
  { advice: 'calculatrice' },
);

// ——— Volume d’un cône ———

export const volumeCone = notion(
  'm4-volume-cone',
  'Volume d’un cône',
  'Connaitre le volume de la pyramide et du cône de révolution',
  [
    'Le **volume** d’un **cône** vaut π × r × r × h ÷ 3 : l’**aire** du **disque** de base, × la **hauteur**, ÷ 3.',
    'C’est le tiers du volume d’un **cylindre** de même base et de même hauteur.',
  ],
  [SENS.volumePyramideCone],
  (rng, level): QuestionDraft => {
    const rad = rng.int(2, 9);
    const h = rng.int(3, 15);
    const exact = (Math.PI * rad * rad * h) / 3;
    const approx = (3.14 * rad * rad * h) / 3;
    if (level === 1) {
      if (rng.int(0, 1) === 0) {
        return {
          prompt: 'Choisis la formule du volume d’un cône de rayon r et de hauteur h.',
          ...choice(rng, 'π × r × r × h ÷ 3', [
            { label: 'π × r × r × h', why: 'C’est la formule d’un cylindre : le cône en occupe le tiers.' },
            { label: '2 × π × r × h ÷ 3', why: 'L’aire du disque de base est π × r × r, pas 2 × π × r.' },
          ]),
          hint: 'La base est un disque : cherche son aire, puis la division par 3.',
          steps: [
            'Rappelle-toi l’aire du disque de base : π × r × r.',
            'Multiplie-la par la hauteur h.',
            'Divise par 3 : choisis **π × r × r × h ÷ 3**.',
          ],
          targetSeconds: 25,
        };
      }
      return {
        prompt: 'Un cône et un cylindre ont la même base et la même hauteur. Choisis la phrase juste.',
        ...choice(rng, 'Le cône a un volume 3 fois plus petit.', [
          { label: 'Le cône a le même volume.', why: 'Le cône se resserre vers sa pointe : il occupe moins de place.' },
          { label: 'Le cône a un volume 2 fois plus petit.', why: 'Le rapport est 3, pas 2.' },
        ]),
        hint: 'Rappelle-toi la division qui apparaît dans la formule du cône.',
        steps: [
          'Rappelle-toi la formule du cône : aire du disque × hauteur ÷ 3.',
          'Compare avec le cylindre : aire du disque × hauteur.',
          'Conclus : le cône est **3 fois plus petit**.',
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      return {
        prompt: `Un cône a un rayon de base de ${rad} cm et une hauteur de ${h} cm. Choisis le calcul de son volume.`,
        ...choice(rng, `π × ${rad} × ${rad} × ${h} ÷ 3`, [
          { label: `π × ${rad} × ${h} ÷ 3`, why: 'L’aire du disque est π × r × r : le rayon est multiplié deux fois.' },
          { label: `π × ${rad} × ${rad} × ${h}`, why: 'Tu as calculé le volume d’un cylindre : divise par 3.' },
          { label: `2 × π × ${rad} × ${h} ÷ 3`, why: 'Le calcul 2 × π × r donne le tour du disque, pas son aire.' },
        ]),
        hint: 'Calcule l’aire du disque de base, puis multiplie par la hauteur.',
        steps: [
          'Repère le rayon et la hauteur dans l’énoncé.',
          'Écris l’aire du disque : π × r × r, puis multiplie par la hauteur.',
          `Divise par 3 : c’est **π × ${rad} × ${rad} × ${h} ÷ 3**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      return {
        prompt: `Un cône a un rayon de base de ${rad} cm et une hauteur de ${h} cm. Calcule son volume en cm^3, arrondi à l’unité.`,
        answer: rounded(exact, approx, 'cm^3'),
        traps: traps(
          unit(exact),
          [
            [unit(exact * 3), 'N’oublie pas de diviser par 3.'],
            [unit((Math.PI * 2 * rad * h) / 3), 'L’aire de la base est π × r × r, pas 2 × π × r.'],
          ],
          [unit(approx)],
        ),
        hint: 'Aire de la base (π × r × r), × hauteur, ÷ 3.',
        steps: [
          `Calcule l’aire de la base : π × ${rad} × ${rad} ≈ ${fmt(tenth(Math.PI * rad * rad))} cm^2.`,
          `Multiplie par la hauteur : ≈ ${fmt(tenth(Math.PI * rad * rad * h))}.`,
          `Divise par 3 : **${fmt(unit(exact))} cm^3**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 4) {
      const d = 2 * rad;
      return {
        prompt: `Un cône a un diamètre de base de ${d} cm et une hauteur de ${h} cm. Calcule son volume en cm^3, arrondi à l’unité.`,
        answer: rounded(exact, approx, 'cm^3'),
        traps: traps(
          unit(exact),
          [
            [unit(exact * 4), 'Le diamètre n’est pas le rayon : divise-le par 2 avant de calculer.'],
            [unit(exact * 3), 'N’oublie pas de diviser par 3.'],
          ],
          [unit(approx)],
        ),
        hint: 'La formule utilise le rayon : cherche-le à partir du diamètre.',
        steps: [
          `Calcule le rayon : ${d} ÷ 2 = ${rad} cm.`,
          `Calcule l’aire de la base : π × ${rad} × ${rad} ≈ ${fmt(tenth(Math.PI * rad * rad))} cm^2.`,
          `Multiplie par la hauteur, puis divise par 3 : **${fmt(unit(exact))} cm^3**.`,
        ],
        targetSeconds: 60,
      };
    }
    const rr = rng.int(2, 6);
    const hh = rng.int(3, 12);
    const cyl = Math.PI * rr * rr * hh;
    const good = (2 * cyl) / 3;
    const good314 = (2 * 3.14 * rr * rr * hh) / 3;
    const piece = rng.pick([
      'un bloc de plâtre cylindrique',
      'un pot de cire cylindrique',
      'un bloc de terre cuite cylindrique',
    ] as const);
    return {
      prompt: `Un artisan creuse un trou conique dans ${piece} (rayon ${rr} cm, hauteur ${hh} cm). Le trou a la même base et la même hauteur que le cylindre. Calcule le volume restant en cm^3, arrondi à l’unité.`,
      answer: rounded(good, good314, 'cm^3'),
      traps: traps(
        unit(good),
        [
          [unit(cyl / 3), 'C’est le volume du trou : il faut le retirer du cylindre.'],
          [unit(cyl), 'Il faut retirer le volume du trou.'],
        ],
        [unit(good314)],
      ),
      hint: 'Calcule le volume du cylindre, puis retire celui du cône.',
      steps: [
        `Calcule le volume du cylindre : π × ${rr} × ${rr} × ${hh} ≈ ${fmt(tenth(cyl))} cm^3.`,
        'Enlève le trou : le cône est le tiers du cylindre, il reste donc les deux tiers.',
        `Calcule 2 × ${fmt(tenth(cyl))} ÷ 3 : **${fmt(unit(good))} cm^3**.`,
      ],
      targetSeconds: 70,
    };
  },
  { advice: 'calculatrice' },
);

// ——— Volumes : prisme et cylindre ———

export const volumesUsuels = notion(
  'm4-volumes-usuels',
  'Volumes : prisme et cylindre',
  'Connaitre et utiliser les formules du volume d’un cube, d’un pavé, d’un prisme, d’un cylindre (automatisme)',
  [
    'Pour un **prisme droit** et un **cylindre**, le **volume** vaut l’**aire** de la **base** × la **hauteur**.',
    'On ne divise par 3 que pour la pyramide et le cône.',
  ],
  [SENS.volumesUsuels],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      if (rng.int(0, 1) === 0) {
        return {
          prompt: 'Choisis la formule du volume d’un prisme droit.',
          ...choice(rng, 'aire de la base × hauteur', [
            {
              label: 'aire de la base × hauteur ÷ 3',
              why: 'On divise par 3 pour une pyramide, pas pour un prisme droit.',
            },
            {
              label: 'périmètre de la base × hauteur',
              why: 'Ce calcul donne l’aire des faces latérales, pas le volume.',
            },
          ]),
          hint: 'Imagine des tranches identiques à la base, empilées sur la hauteur.',
          steps: [
            'Imagine le prisme coupé en tranches identiques à la base.',
            'Multiplie l’aire d’une tranche par le nombre de couches : la hauteur.',
            'Choisis : **aire de la base × hauteur**.',
          ],
          targetSeconds: 20,
        };
      }
      return {
        prompt: 'Choisis la formule du volume d’un cylindre de rayon r et de hauteur h.',
        ...choice(rng, 'π × r × r × h', [
          { label: 'π × r × r × h ÷ 3', why: 'On divise par 3 pour un cône, pas pour un cylindre.' },
          { label: '2 × π × r × h', why: 'Ce calcul donne l’aire de la surface courbe, pas le volume.' },
        ]),
        hint: 'La base est un disque : cherche son aire, puis multiplie par la hauteur.',
        steps: [
          'Rappelle-toi l’aire du disque de base : π × r × r.',
          'Multiplie-la par la hauteur h.',
          'Choisis : **π × r × r × h**.',
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      if (rng.int(0, 1) === 0) {
        const a = rng.int(3, 10);
        const b = 2 * rng.int(2, 6);
        const h = rng.int(4, 15);
        return {
          prompt: `Un prisme droit a pour base un triangle rectangle dont les côtés de l’angle droit mesurent ${a} cm et ${b} cm. Sa hauteur est ${h} cm. Choisis le calcul de son volume.`,
          ...choice(rng, `(${a} × ${b} ÷ 2) × ${h}`, [
            { label: `${a} × ${b} × ${h}`, why: 'L’aire d’un triangle rectangle est (côté × côté) ÷ 2.' },
            {
              label: `(${a} × ${b} ÷ 2) × ${h} ÷ 3`,
              why: 'On divise par 3 pour une pyramide, pas pour un prisme droit.',
            },
            { label: `(${a} + ${b}) × ${h}`, why: 'L’aire de la base est un produit, pas une somme.' },
          ]),
          hint: 'Calcule d’abord l’aire du triangle de la base.',
          steps: [
            'Repère la base : un triangle rectangle.',
            'Calcule son aire : côté × côté ÷ 2.',
            `Multiplie par la hauteur : c’est **(${a} × ${b} ÷ 2) × ${h}**.`,
          ],
          targetSeconds: 30,
        };
      }
      const rad = rng.int(2, 8);
      const h = rng.int(3, 15);
      return {
        prompt: `Un cylindre a un rayon de ${rad} cm et une hauteur de ${h} cm. Choisis le calcul de son volume.`,
        ...choice(rng, `π × ${rad} × ${rad} × ${h}`, [
          { label: `π × ${rad} × ${h}`, why: 'L’aire du disque est π × r × r : le rayon est multiplié deux fois.' },
          { label: `2 × π × ${rad} × ${h}`, why: 'Ce calcul donne l’aire de la surface courbe, pas le volume.' },
          { label: `π × ${rad} × ${rad} × ${h} ÷ 3`, why: 'On divise par 3 pour un cône, pas pour un cylindre.' },
        ]),
        hint: 'Calcule l’aire du disque de base, puis multiplie par la hauteur.',
        steps: [
          'Repère la base : un disque de rayon r.',
          'Écris son aire : π × r × r.',
          `Multiplie par la hauteur : c’est **π × ${rad} × ${rad} × ${h}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      if (rng.int(0, 1) === 1) {
        const rad = rng.int(2, 8);
        const h = rng.int(3, 15);
        const exact = Math.PI * rad * rad * h;
        return {
          prompt: `Calcule le volume d’un cylindre de rayon ${rad} cm et de hauteur ${h} cm, arrondi à l’unité (en cm^3).`,
          figure: { kind: 'solid', solid: 'cylindre', labels: [`${rad} cm`, `${h} cm`] },
          answer: rounded(exact, 3.14 * rad * rad * h, 'cm^3'),
          traps: traps(
            unit(exact),
            [[unit(exact / 3), 'On ne divise par 3 que pour les cônes et les pyramides.']],
            [unit(3.14 * rad * rad * h)],
          ),
          hint: 'Volume = π × r × r × h.',
          steps: [
            `Calcule l’aire de la base : π × ${rad} × ${rad} ≈ ${fmt(tenth(Math.PI * rad * rad))} cm^2.`,
            `Multiplie par la hauteur : ${fmt(tenth(Math.PI * rad * rad))} × ${h}.`,
            `Note le résultat arrondi : **${fmt(unit(exact))} cm^3**.`,
          ],
          targetSeconds: 40,
        };
      }
      const a = rng.int(3, 10);
      const b = 2 * rng.int(2, 6);
      const h = rng.int(4, 15);
      const v = (a * b * h) / 2;
      return {
        prompt: `Un prisme droit a pour base un triangle rectangle dont les côtés de l’angle droit mesurent ${a} cm et ${b} cm. Sa hauteur est ${h} cm. Calcule son volume en cm^3.`,
        figure: { kind: 'solid', solid: 'prisme', labels: [`${b} cm`, `${a} cm`, `${h} cm`] },
        answer: num(v, 'cm^3'),
        traps: traps(r(v), [
          [a * b * h, 'L’aire du triangle rectangle est (côté × côté) ÷ 2.'],
          [r(v, 3), 'Un prisme n’est pas une pyramide : pas de ÷ 3.'],
        ]),
        hint: 'Aire du triangle de base, puis × hauteur du prisme.',
        steps: [
          `Calcule l’aire de la base : ${a} × ${b} ÷ 2 = ${(a * b) / 2} cm^2.`,
          `Multiplie par la hauteur : ${(a * b) / 2} × ${h}.`,
          `Note le résultat : **${v} cm^3**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const sizes = [20, 25, 30, 40, 50, 60, 80];
      const cube = rng.int(0, 2) === 0;
      for (;;) {
        const a = rng.pick(sizes);
        const b = cube ? a : rng.pick(sizes);
        const h = cube ? a : rng.pick(sizes);
        const v = a * b * h;
        if (v % 1000 !== 0) continue;
        return {
          prompt: cube
            ? `Un bac a la forme d’un cube de ${a} cm d’arête. Calcule le nombre de litres d’eau qu’il contient quand il est plein.`
            : `Un aquarium a la forme d’un pavé droit de ${a} cm de long, ${b} cm de large et ${h} cm de haut. Calcule le nombre de litres d’eau qu’il contient quand il est plein.`,
          answer: num(v / 1000, 'L'),
          traps: traps(r(v / 1000), [
            [v, 'Ce nombre est un volume en cm^3 : convertis-le en litres.'],
            [r(v, 100), '1 L vaut 1 000 cm^3, pas 100.'],
            [r(v, 10000), '1 L vaut 1 000 cm^3, pas 10 000.'],
          ]),
          hint: '1 L = 1 dm^3 = 1 000 cm^3.',
          steps: [
            cube
              ? `Calcule le volume : ${a} × ${a} × ${a} = ${v} cm^3.`
              : `Calcule le volume : ${a} × ${b} × ${h} = ${v} cm^3.`,
            'Rappelle-toi : 1 L = 1 000 cm^3.',
            `Divise par 1 000 : **${v / 1000} L**.`,
          ],
          targetSeconds: 50,
        };
      }
    }
    for (;;) {
      const rad = rng.int(2, 4);
      const h = rng.int(3, 8);
      const v = Math.PI * rad * rad * h;
      const bottles = Math.floor(v / 1.5);
      if (bottles !== Math.floor((3.14 * rad * rad * h) / 1.5) || v / 1.5 - bottles < 0.05) continue;
      const what = rng.pick(['bidon', 'fût', 'réservoir'] as const);
      return {
        prompt: `Un ${what} cylindrique de ${rad} dm de rayon et de ${h} dm de hauteur est plein d’eau. On remplit des bouteilles de 1,5 L. Calcule le nombre de bouteilles pleines.`,
        answer: num(bottles),
        traps: traps(r(bottles), [
          [bottles + 1, 'Une bouteille doit être pleine : arrondis vers le bas.'],
          [Math.round(v), 'C’est le nombre de litres, pas le nombre de bouteilles.'],
          [Math.floor(v * 1.5), 'Il faut diviser par 1,5, pas multiplier.'],
        ]),
        hint: '1 dm^3 = 1 L : calcule d’abord le volume du cylindre en dm^3.',
        steps: [
          `Calcule le volume : π × ${rad} × ${rad} × ${h} ≈ ${fmt(tenth(v))} dm^3, soit ${fmt(tenth(v))} L.`,
          `Divise par 1,5 : ${fmt(tenth(v))} ÷ 1,5 ≈ ${fmt(tenth(v / 1.5))}.`,
          `Garde les bouteilles pleines : **${bottles}**.`,
        ],
        targetSeconds: 70,
      };
    }
  },
  { advice: 'calculatrice' },
);
