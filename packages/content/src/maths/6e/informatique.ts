import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Block, Trap } from '../../types.ts';
import { bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, nth, qcm } from './commun.ts';

// ——— Pensée informatique ———

type Move = 'haut' | 'bas' | 'gauche' | 'droite';
const DELTA: Record<Move, readonly [number, number]> = { haut: [0, 1], bas: [0, -1], gauche: [-1, 0], droite: [1, 0] };
/** Dans le sens des aiguilles d’une montre. */
const CAPS: readonly Move[] = ['haut', 'droite', 'bas', 'gauche'];
const LIM = 5;

const vers = (d: Move) => (d === 'haut' || d === 'bas' ? `vers le ${d}` : `vers la ${d}`);
interface Step {
  readonly d: Move;
  readonly k: number;
}
interface Pt {
  readonly x: number;
  readonly y: number;
}
const move = (p: Pt, s: Step, sign = 1): Pt => ({
  x: p.x + sign * DELTA[s.d][0] * s.k,
  y: p.y + sign * DELTA[s.d][1] * s.k,
});
const run = (start: Pt, steps: readonly Step[]) => steps.reduce((p, s) => move(p, s), start);
const inside = (p: Pt) => Math.abs(p.x) <= LIM && Math.abs(p.y) <= LIM;
const same = (a: Pt, b: Pt) => a.x === b.x && a.y === b.y;
const ecrire = (steps: readonly Step[]) => steps.map((s) => `avancer de ${s.k} ${vers(s.d)}`).join(', puis ');

const grille = (points: readonly (Pt & { name: string; color?: 'accent' })[], pick = false) => ({
  kind: 'grid' as const,
  xMin: -LIM,
  xMax: LIM,
  yMin: -LIM,
  yMax: LIM,
  axes: false,
  points,
  ...(pick ? { pick: true } : {}),
});

/** Chemin tiré au hasard qui reste sur le quadrillage et ne revient pas à son départ. */
function chemin(rng: Rng, count: number): { start: Pt; steps: Step[]; end: Pt } {
  for (;;) {
    const start = { x: rng.int(-3, 3), y: rng.int(-3, 3) };
    const steps = Array.from({ length: count }, () => ({ d: rng.pick(CAPS), k: rng.int(1, 3) }));
    let p: Pt = start;
    const ok = steps.every((s) => inside((p = move(p, s))));
    if (ok && !same(p, start)) return { start, steps, end: p };
  }
}

/** Positions d’erreurs typiques, sur le quadrillage et différentes de la bonne. */
const pointTraps = (good: Pt, list: readonly (readonly [Pt, string])[]): Trap[] => {
  const out: Trap[] = [];
  for (const [p, why] of list) {
    const seen = out.some((t) => 'point' in t && same(t.point, p));
    if (inside(p) && !same(p, good) && !seen) out.push({ point: p, why });
  }
  return out;
};

const sequence = cinqNiveaux(
  S(
    'm6-sequence',
    'Exécuter une séquence d’instructions',
    'Produire et exécuter une séquence d’instructions',
    [
      'Une **instruction** est un ordre précis donné à un robot.',
      'Exécute les instructions une par une, dans l’ordre écrit.',
      'Exemple : « avancer de 2 vers la droite » déplace le robot de 2 cases.',
    ],
    (rng, level) => {
      if (level <= 2) {
        const count = level === 1 ? 2 : 3;
        for (;;) {
          const { start, steps, end } = chemin(rng, count);
          const last = nth(steps, count - 1);
          const others = [
            run(start, steps.slice(0, -1)),
            move(run(start, steps.slice(0, -1)), last, -1),
            move(run(start, steps.slice(1)), nth(steps, 0), -1),
            move(end, last),
            { x: end.y, y: end.x },
          ].filter(
            (p, i, all) => inside(p) && !same(p, end) && !same(p, start) && all.findIndex((q) => same(p, q)) === i,
          );
          if (others.length < level + 1) continue;
          const shown = rng.shuffle([end, ...others.slice(0, level + 1)]);
          const names = shown.map((_, i) => nth('ABCD', i));
          const label = (i: number) => `Le point ${names[i]}`;
          const good = label(shown.findIndex((p) => same(p, end)));
          const why = 'Refais le trajet en suivant chaque instruction, dans l’ordre.';
          return {
            prompt: `Le robot part de R. Programme : ${ecrire(steps)}. Choisis le point d’arrivée.`,
            figure: grille([
              { name: 'R', ...start, color: 'accent' },
              ...shown.map((p, i) => ({ name: nth(names, i), ...p })),
            ]),
            ...choice(
              rng,
              good,
              shown.map((_, i) => ({ label: label(i), why })),
              true,
            ),
            hint: 'Suis le trajet avec ton doigt, une instruction après l’autre.',
            steps: [
              'Pars du point R avec ton doigt.',
              `Suis les ${count} instructions du programme, une par une.`,
              `Regarde où tu t’arrêtes : **${good}**.`,
            ],
            targetSeconds: 30,
          };
        }
      }
      if (level === 3) {
        const { start, steps, end } = chemin(rng, 4);
        return {
          prompt: `Le robot part de R. Programme : ${ecrire(steps)}. Touche son point d’arrivée.`,
          figure: grille([{ name: 'R', ...start, color: 'accent' }], true),
          answer: { kind: 'point', x: end.x, y: end.y },
          traps: pointTraps(end, [
            [run(start, steps.slice(0, -1)), 'Tu as oublié la dernière instruction.'],
            [run(start, steps.slice(1)), 'Tu as oublié la première instruction.'],
          ]),
          hint: 'Avance une instruction à la fois, et retiens où tu es.',
          steps: [
            `Pars de R et fais la première instruction : ${ecrire(steps.slice(0, 1))}.`,
            `Continue avec la deuxième : ${ecrire(steps.slice(1, 2))}.`,
            `Fais la troisième : ${ecrire(steps.slice(2, 3))}. Termine avec la quatrième : ${ecrire(steps.slice(3))}.`,
            'Touche le nœud où tu t’arrêtes : **le nœud entouré en vert**.',
          ],
          targetSeconds: 45,
        };
      }
      if (level === 4) {
        const { start, steps, end } = chemin(rng, 3);
        return {
          prompt: `Le robot a suivi ce programme : ${ecrire(steps)}. Il est arrivé en F. Touche son point de départ.`,
          figure: grille([{ name: 'F', ...end, color: 'accent' }], true),
          answer: { kind: 'point', x: start.x, y: start.y },
          traps: pointTraps(start, [
            [run(end, steps), 'Pour revenir au départ, il faut avancer dans les sens opposés.'],
            [steps.slice(1).reduce((p, s) => move(p, s, -1), end), 'Il reste à annuler la première instruction.'],
            [steps.slice(0, -1).reduce((p, s) => move(p, s, -1), end), 'Il reste à annuler la dernière instruction.'],
          ]),
          hint: 'Remonte le programme depuis la fin, en faisant chaque déplacement à l’envers.',
          steps: [
            'Pars du point F, l’arrivée.',
            `Fais la dernière instruction à l’envers : avance de ${nth(steps, 2).k} ${vers(nth(CAPS, (CAPS.indexOf(nth(steps, 2).d) + 2) % 4))}.`,
            'Continue en remontant jusqu’à la première instruction.',
            'Touche le nœud trouvé : **le nœud entouré en vert**.',
          ],
          targetSeconds: 70,
        };
      }
      for (;;) {
        const start = { x: rng.int(-3, 3), y: rng.int(-3, 3) };
        const heading = rng.int(0, 3);
        const turns = [rng.pick(['droite', 'gauche'] as const), rng.pick(['droite', 'gauche'] as const)];
        const lengths = [rng.int(1, 3), rng.int(1, 3), rng.int(1, 3)];
        let cap = heading;
        let p: Pt = start;
        const done: Step[] = [];
        const visited: Pt[] = [];
        lengths.forEach((k, i) => {
          if (i > 0) cap = (cap + (turns[i - 1] === 'droite' ? 1 : 3)) % 4;
          const step = { d: nth(CAPS, cap), k };
          done.push(step);
          p = move(p, step);
          visited.push(p);
        });
        if (!visited.every(inside) || same(p, start)) continue;
        const end = p;
        const robot = rng.pick([
          'Un robot aspirateur',
          'Un robot de rangement',
          'Un robot jouet',
          'Un robot jardinier',
        ]);
        const text = `avancer de ${lengths[0]}, tourner à ${turns[0]}, avancer de ${lengths[1]}, tourner à ${turns[1]}, avancer de ${lengths[2]}`;
        return {
          prompt: `${robot} part de R, tourné ${vers(nth(CAPS, heading))} du quadrillage. Programme : ${text}. Chaque virage fait un quart de tour. Touche son arrivée.`,
          figure: grille([{ name: 'R', ...start, color: 'accent' }], true),
          answer: { kind: 'point', x: end.x, y: end.y },
          traps: pointTraps(end, [
            [run(start, done.slice(0, -1)), 'Tu as oublié le dernier déplacement.'],
            [
              run(start, [
                nth(done, 0),
                nth(done, 1),
                { d: nth(CAPS, (CAPS.indexOf(nth(done, 2).d) + 2) % 4), k: nth(done, 2).k },
              ]),
              'Droite et gauche se comptent à partir de la direction du robot.',
            ],
            [
              run(
                start,
                lengths.map((k) => ({ d: nth(CAPS, heading), k })),
              ),
              'Le robot change de direction à chaque virage.',
            ],
          ]),
          hint: 'Mets-toi à la place du robot : sa droite change quand il tourne.',
          steps: [
            `Pars de R et avance de ${lengths[0]} ${vers(nth(done, 0).d)}.`,
            `Fais le virage à ${turns[0]}, puis avance de ${lengths[1]} ${vers(nth(done, 1).d)}.`,
            `Fais le virage à ${turns[1]}, puis avance de ${lengths[2]} ${vers(nth(done, 2).d)}.`,
            'Touche le nœud d’arrivée : **le nœud entouré en vert**.',
          ],
          targetSeconds: 90,
        };
      }
    },
  ),
);

const repeter = cinqNiveaux(
  S(
    'm6-repeter',
    'Répéter une séquence',
    'Répéter à la main une séquence d’instructions pour accomplir une tâche imposée',
    [
      'Une boucle « répéter » refait les mêmes **instructions** plusieurs fois.',
      'Toutes les instructions placées dans la boucle sont refaites à chaque tour.',
      'Exemple : « répéter 4 fois : avancer de 2 » fait avancer de 8.',
    ],
    (rng, level) => {
      const times = rng.int(3, 8);
      if (level === 1) {
        const step = rng.int(2, 9);
        return {
          prompt: `Un robot suit : « répéter ${times} fois : avancer de ${step} pas ». Choisis le nombre de pas faits.`,
          ...qcm(rng, 3, `${times * step} pas`, [
            [`${times + step} pas`, `Les ${step} pas sont refaits ${times} fois : on multiplie.`],
            [`${step} pas`, 'C’est un seul tour de boucle.'],
          ]),
          hint: 'Compte les pas d’un tour, puis le nombre de tours.',
          steps: [
            `Lis un tour : ${step} pas.`,
            `Compte les tours : ${times}.`,
            `Multiplie ${times} × ${step} : **${times * step} pas**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const a = rng.int(2, 6);
        const b = rng.int(1, 5);
        const res = times * (a + b);
        return {
          prompt: `Un robot suit : « répéter ${times} fois : avancer de ${a} pas, puis avancer de ${b} pas ». Choisis le total de pas.`,
          ...qcm(rng, 4, `${res} pas`, [
            [`${times * a + b} pas`, 'La deuxième instruction est aussi dans la boucle.'],
            [`${a + b} pas`, 'C’est un seul tour de boucle.'],
            [`${times * a} pas`, 'N’oublie pas la deuxième instruction.'],
            [`${a + times * b} pas`, 'La première instruction est aussi dans la boucle.'],
          ]),
          hint: 'Un tour contient les deux instructions.',
          steps: [
            `Additionne les pas d’un tour : ${a} + ${b} = ${a + b}.`,
            `Compte les tours : ${times}.`,
            `Multiplie ${times} × ${a + b} : **${res} pas**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level <= 4) {
        const start = rng.int(2, 15);
        const up = rng.int(4, 9);
        const down = level === 4 ? rng.int(1, 3) : 0;
        const after = level === 4 ? rng.int(2, 9) : 0;
        const body: Block[] = [{ op: 'change', variable: 'score', by: String(up) }];
        if (down) body.push({ op: 'change', variable: 'score', by: `−${down}` });
        const program: Block[] = [
          { op: 'set', variable: 'score', expr: String(start) },
          { op: 'repeat', times, body },
          ...(after ? [{ op: 'change' as const, variable: 'score', by: String(after) }] : []),
          { op: 'say', expr: 'score' },
        ];
        const res = start + times * (up - down) + after;
        return {
          prompt: down
            ? 'Suis le programme jusqu’au bout. Écris le nombre annoncé par le lutin.'
            : 'Exécute ce programme. Écris le nombre dit par le lutin à la fin.',
          figure: { kind: 'blocks', program },
          answer: num(res),
          traps: traps(r(res), [
            [start + up - down + after, `La boucle fait ${times} tours, pas un seul.`],
            [times * (up - down) + after, `N’oublie pas la valeur de départ (${start}).`],
            ...(level === 4
              ? ([
                  [start + times * (up - down + after), 'Le dernier ajout est après la boucle : il se fait une fois.'],
                  [start + times * up + after, 'Le retrait est aussi dans la boucle.'],
                ] as const)
              : []),
          ]),
          hint: 'Repère ce qui est dans la boucle et ce qui est dehors.',
          steps: [
            `Commence avec score = ${start}.`,
            down ? `Calcule un tour : ${up} − ${down} = ${up - down} de plus.` : `Calcule un tour : ${up} de plus.`,
            `Multiplie par ${times} tours : ${times} × ${up - down} = ${times * (up - down)}.`,
            `Additionne : ${start} + ${times * (up - down)}${after ? ` + ${after}` : ''} = **${res}**.`,
          ],
          targetSeconds: level === 3 ? 35 : 60,
        };
      }
      const step = rng.int(3, 12);
      const done = rng.int(2, 20);
      const goal = done + times * step;
      const scene = rng.pick([
        { text: `Lou a ${done} € et veut ${goal} €. Chaque semaine, elle ajoute ${step} €.`, what: 'semaines' },
        { text: `Un robot a rangé ${done} livres sur ${goal}. À chaque tour, il en range ${step}.`, what: 'tours' },
        {
          text: `Un ascenseur de chantier est à ${done} m et doit atteindre ${goal} m. Chaque montée fait ${step} m.`,
          what: 'montées',
        },
        { text: `Un compteur affiche ${done} et doit afficher ${goal}. Chaque appui ajoute ${step}.`, what: 'appuis' },
        { text: `Tom a lu ${done} pages d’un livre de ${goal} pages. Chaque soir, il en lit ${step}.`, what: 'soirs' },
      ]);
      const res = r(times);
      return {
        prompt: `${scene.text} Calcule le nombre de ${scene.what} nécessaires.`,
        answer: num(res),
        traps: traps(res, [
          [goal - done, 'C’est ce qui manque. Cherche combien de répétitions le donnent.'],
          [r(goal, step), `Une partie est déjà faite (${done}) : retire-la d’abord.`],
          [times + 1, 'Un tour de trop dépasse le but.'],
        ]),
        hint: 'Cherche d’abord ce qui reste à faire.',
        steps: [
          `Calcule ce qui manque : ${goal} − ${done} = ${times * step}.`,
          `Cherche combien de fois ${step} entre dans ${times * step}.`,
          `Divise : il faut **${times}** ${scene.what}.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

const sens = (dx: number) => (dx > 0 ? 'droite' : 'gauche');
const hauteur = (dy: number) => (dy > 0 ? 'haut' : 'bas');
const cases = (n: number) => `${n} case${n > 1 ? 's' : ''}`;

/** Écart non nul, qui garde le point d’arrivée sur le quadrillage. */
const ecart = (rng: Rng, from: number) => {
  for (;;) {
    const v = rng.int(-4, 4);
    if (v !== 0 && Math.abs(from + v) <= LIM) return v;
  }
};

const nombre = (n: number) => ({ mode: 'text' as const, accepted: [String(n)] });
const liste = (options: readonly string[], good: string) => ({
  mode: 'list' as const,
  options,
  correct: options.indexOf(good),
});

const instructions = cinqNiveaux(
  S(
    'm6-instructions',
    'Écrire un chemin',
    'Programmer la construction d’un chemin simple',
    [
      'Écris un chemin avec des **instructions** précises : un nombre de cases et une direction.',
      'Compte d’abord vers la droite ou la gauche, puis vers le haut ou le bas.',
    ],
    (rng, level) => {
      const start = { x: rng.int(-1, 1), y: rng.int(-1, 1) };
      const dx = ecart(rng, start.x);
      let dy = ecart(rng, start.y);
      while (Math.abs(dy) === Math.abs(dx)) dy = ecart(rng, start.y);
      const end = { x: start.x + dx, y: start.y + dy };
      const figure = grille([
        { name: 'R', ...start, color: 'accent' },
        { name: 'T', ...end },
      ]);
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const prog = (a: number, h: string, b: number, v: string) => `${a} vers la ${h}, puis ${b} vers le ${v}`;
      const reperer = [
        `Compte de R à T, de côté : ${cases(ax)} vers la ${sens(dx)}.`,
        `Compte ensuite : ${cases(ay)} vers le ${hauteur(dy)}.`,
      ];
      if (level <= 2) {
        const good = prog(ax, sens(dx), ay, hauteur(dy));
        const wrong: [string, string][] = [
          [prog(ax, sens(-dx), ay, hauteur(dy)), 'Regarde de quel côté se trouve T.'],
          [prog(ay, sens(dx), ax, hauteur(dy)), 'Tu as échangé les deux nombres de cases.'],
        ];
        if (level === 2) wrong.push([prog(ax, sens(dx), ay, hauteur(-dy)), 'Regarde si T est plus haut ou plus bas.']);
        return {
          prompt:
            level === 1
              ? 'Choisis le programme qui mène le robot de R à T.'
              : 'Observe bien R et T. Choisis le seul programme juste.',
          figure,
          ...qcm(rng, level === 1 ? 3 : 4, good, wrong),
          hint: 'Compte les cases de côté, puis vers le haut ou le bas.',
          steps: [...reperer, `Choisis le programme : **${good}**.`],
          targetSeconds: 30,
        };
      }
      if (level === 3) {
        return {
          prompt: 'Complète le programme qui mène le robot de R à T.',
          figure,
          answer: {
            kind: 'cloze',
            parts: ['Avancer de ', ' vers la ', ', puis de ', ' vers le ', '.'],
            blanks: [
              nombre(ax),
              liste(['droite', 'gauche'], sens(dx)),
              nombre(ay),
              liste(['haut', 'bas'], hauteur(dy)),
            ],
          },
          traps: [],
          hint: 'Compte les intervalles entre les points, pas les points.',
          steps: [...reperer, `Écris : **${prog(ax, sens(dx), ay, hauteur(dy))}**.`],
          targetSeconds: 45,
        };
      }
      if (level === 4) {
        const heading = rng.int(0, 3);
        const cap = nth(CAPS, heading);
        const right = nth(CAPS, (heading + 1) % 4);
        for (;;) {
          const from = { x: rng.int(-1, 1), y: rng.int(-1, 1) };
          const a = rng.int(1, 4);
          const b = rng.int(1, 4);
          const turn = rng.pick(['droite', 'gauche'] as const);
          const side = turn === 'droite' ? right : nth(CAPS, (heading + 3) % 4);
          const goal = run(from, [
            { d: cap, k: a },
            { d: side, k: b },
          ]);
          if (!inside(goal)) continue;
          return {
            prompt: `Le robot R regarde ${vers(cap)} du quadrillage. Il avance, tourne d’un quart de tour, puis avance jusqu’à T. Complète son programme.`,
            figure: grille([
              { name: 'R', ...from, color: 'accent' },
              { name: 'T', ...goal },
            ]),
            answer: {
              kind: 'cloze',
              parts: ['Avancer de ', ', tourner à ', ', avancer de ', '.'],
              blanks: [nombre(a), liste(['droite', 'gauche'], turn), nombre(b)],
            },
            traps: [],
            hint: 'Imagine que tu regardes dans le même sens que le robot.',
            steps: [
              `Avance ${vers(cap)} jusqu’au niveau de T : ${cases(a)}.`,
              `Imagine que tu es le robot : T est à ta ${turn}.`,
              `Compte les dernières cases : ${b}.`,
              `Écris : **${a}, ${turn}, ${b}**.`,
            ],
            targetSeconds: 70,
          };
        }
      }
      for (;;) {
        const key = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
        const from = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
        const goal = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
        const legs = [key.x - from.x, key.y - from.y, goal.x - key.x, goal.y - key.y] as const;
        if (legs.includes(0) || same(from, goal)) continue;
        const [a, b, c, d] = legs;
        const scene = rng.pick([
          { first: 'prendre la clé C', last: 'ouvrir la porte T' },
          { first: 'charger un colis en C', last: 'le livrer en T' },
          { first: 'remplir son arrosoir en C', last: 'arroser la plante en T' },
          { first: 'ramasser un ballon en C', last: 'le ranger en T' },
        ]);
        const H = ['droite', 'gauche'];
        const V = ['haut', 'bas'];
        return {
          prompt: `Le robot R doit d’abord ${scene.first}, puis ${scene.last}. Complète son programme : de côté d’abord, puis vers le haut ou le bas.`,
          figure: grille([
            { name: 'R', ...from, color: 'accent' },
            { name: 'C', ...key },
            { name: 'T', ...goal },
          ]),
          answer: {
            kind: 'cloze',
            parts: [
              'Jusqu’à C : ',
              ' vers la ',
              ' et ',
              ' vers le ',
              '. Puis jusqu’à T : ',
              ' vers la ',
              ' et ',
              ' vers le ',
              '.',
            ],
            blanks: [
              nombre(Math.abs(a)),
              liste(H, sens(a)),
              nombre(Math.abs(b)),
              liste(V, hauteur(b)),
              nombre(Math.abs(c)),
              liste(H, sens(c)),
              nombre(Math.abs(d)),
              liste(V, hauteur(d)),
            ],
          },
          traps: [],
          hint: 'Fais deux trajets l’un après l’autre. Repars de C pour le second.',
          steps: [
            `Trace d’abord de R à C : ${prog(Math.abs(a), sens(a), Math.abs(b), hauteur(b))}.`,
            'Pars maintenant du point C, et non de R.',
            `Trace ensuite de C à T : ${prog(Math.abs(c), sens(c), Math.abs(d), hauteur(d))}.`,
            `Écris les deux trajets : **${prog(Math.abs(a), sens(a), Math.abs(b), hauteur(b))}**, puis **${prog(Math.abs(c), sens(c), Math.abs(d), hauteur(d))}**.`,
          ],
          targetSeconds: 100,
        };
      }
    },
  ),
);

export const informatique = C(
  'm6-informatique',
  'informatique',
  'Pensée informatique',
  [sequence, repeter, instructions],
  bossOf(
    [
      S(
        'm6-boss-info-tirelire',
        'Problème : la tirelire',
        'Répéter à la main une séquence d’instructions pour accomplir une tâche imposée',
        ['Suis le programme bloc par bloc ; la boucle répète son contenu.'],
        (rng) => {
          const start = rng.int(5, 30);
          const weeks = rng.int(3, 10);
          const add = rng.int(2, 6);
          const res = start + weeks * add;
          return {
            prompt: `Ce programme calcule l’argent de ${rng.pick(NAMES)} après ${weeks} semaines. Que dit le lutin ?`,
            figure: {
              kind: 'blocks',
              program: [
                { op: 'set', variable: 'argent', expr: String(start) },
                { op: 'repeat', times: weeks, body: [{ op: 'change', variable: 'argent', by: String(add) }] },
                { op: 'say', expr: 'argent' },
              ],
            },
            answer: num(res),
            traps: traps(r(res), [[weeks * add, `N’oublie pas les ${start} € du départ.`]]),
            hint: `Départ : ${start}. Chaque tour : + ${add}.`,
            steps: [
              `${weeks} tours de boucle : + ${weeks} × ${add} = + ${weeks * add}.`,
              `${start} + ${weeks * add} = **${res}**.`,
            ],
            targetSeconds: 35,
          };
        },
      ),
      S(
        'm6-boss-info-carre',
        'Problème : tracer un carré',
        'Programmer la construction d’un chemin simple',
        ['Pour tracer un carré : répéter 4 fois « avancer, tourner d’un quart de tour ».'],
        (rng) => {
          const side = rng.int(20, 100);
          return {
            prompt: `Un robot répète 4 fois : « avancer de ${side} pas, tourner de 90° ». Quelle distance a-t-il parcourue en tout, en pas ?`,
            answer: num(4 * side),
            traps: traps(r(4 * side), [[side, 'Le programme est répété 4 fois.']]),
            hint: `Chaque répétition avance de ${side} pas.`,
            steps: [`4 répétitions de ${side} pas.`, `4 × ${side} = **${4 * side} pas** (il a tracé un carré).`],
            targetSeconds: 25,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-info-piege',
        'Piège : l’ordre des instructions',
        'Identifier une instruction ou une séquence d’instructions',
        ['L’ordre compte : « ajouter 3 puis multiplier par 2 » ne donne pas la même chose que l’inverse.'],
        (rng) => {
          const x = rng.int(2, 9);
          const res = (x + 3) * 2;
          return {
            prompt: `Programme : choisir ${x}, ajouter 3, puis multiplier par 2. Quel résultat ?`,
            answer: num(res),
            traps: traps(r(res), [[x * 2 + 3, 'Respecte l’ordre : on ajoute 3 **d’abord**.']]),
            hint: 'Fais les étapes dans l’ordre écrit.',
            steps: [`${x} + 3 = ${x + 3}.`, `${x + 3} × 2 = **${res}**.`],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
