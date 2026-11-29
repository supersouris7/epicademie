import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, saisie } from './outils.ts';

// ——— Décrire un mouvement : forme, point de vue, distance, durée, conversions (programme du cycle 3) ———

const DROITE = 'en ligne droite (rectiligne)';
const CERCLE = 'en cercle (circulaire)';
const IMMOBILE = 'il ne bouge pas';

const CAS: readonly { scene: string; bon: string; why: string }[] = [
  {
    scene: 'Un train roule sur une voie toute droite, par rapport au quai.',
    bon: DROITE,
    why: 'Par rapport au quai, le train avance tout droit.',
  },
  {
    scene: 'Un point peint sur une toupie tourne, par rapport à son axe.',
    bon: CERCLE,
    why: 'Autour de l’axe, le point dessine un rond.',
  },
  {
    scene: 'Une bille suit une règle droite, par rapport au sol.',
    bon: DROITE,
    why: 'Par rapport au sol, la bille avance tout droit.',
  },
  {
    scene: 'Le bout d’une aiguille d’horloge avance, par rapport au centre du cadran.',
    bon: CERCLE,
    why: 'Autour du centre, le bout de l’aiguille dessine un rond.',
  },
  {
    scene: 'Un ascenseur monte bien droit, par rapport à l’immeuble.',
    bon: DROITE,
    why: 'Par rapport à l’immeuble, l’ascenseur monte tout droit.',
  },
  {
    scene: 'Une cabine de grande roue tourne, par rapport au centre de la roue.',
    bon: CERCLE,
    why: 'Autour du centre, la cabine dessine un rond.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  const { answer, traps: tr } = choice(
    rng,
    c.bon,
    [DROITE, CERCLE, IMMOBILE]
      .filter((x) => x !== c.bon)
      .map((x) => ({
        label: x,
        why: x === IMMOBILE ? 'Pas encore : par rapport à ce repère, l’objet change de place.' : `Pas encore. ${c.why}`,
      })),
  );
  return {
    prompt: `${c.scene} Choisis son mouvement.`,
    answer,
    traps: tr,
    hint: 'Imagine le trait laissé par l’objet : droit ou rond ?',
    steps: [
      'Imagine le trait que l’objet laisse derrière lui.',
      `Regarde ce trait. ${c.why}`,
      `Choisis le mouvement : **${c.bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const FIXE = 'ne bouge pas';
const TOUT_DROIT = 'avance en ligne droite';
const EN_ROND = 'tourne en cercle';

const POINTS_DE_VUE: readonly { q: string; sujet: 'tu' | 'il' | 'elle'; bon: string; why: string }[] = [
  {
    q: 'Tu es assis dans un train sur une voie droite. Par rapport au quai, que fais-tu ?',
    sujet: 'tu',
    bon: TOUT_DROIT,
    why: 'Le train s’éloigne tout droit du quai, et toi aussi.',
  },
  {
    q: 'Tu es assis dans un train qui roule. Par rapport à ton voisin assis, que fais-tu ?',
    sujet: 'tu',
    bon: FIXE,
    why: 'Ton voisin voyage avec toi : tu restes à la même place près de lui.',
  },
  {
    q: 'Un manège tourne. Par rapport au centre du manège, que fait Lou, assise sur un cheval ?',
    sujet: 'elle',
    bon: EN_ROND,
    why: 'Lou fait le tour du centre.',
  },
  {
    q: 'Un manège tourne. Par rapport à son cheval, que fait Lou, bien assise dessus ?',
    sujet: 'elle',
    bon: FIXE,
    why: 'Lou reste toujours à la même place sur son cheval.',
  },
  {
    q: 'Un ascenseur monte. Par rapport à l’immeuble, que fait le sac posé dedans ?',
    sujet: 'il',
    bon: TOUT_DROIT,
    why: 'Le sac monte tout droit avec l’ascenseur.',
  },
  {
    q: 'Un ascenseur monte. Par rapport au sol de l’ascenseur, que fait le sac posé dessus ?',
    sujet: 'il',
    bon: FIXE,
    why: 'Le sac reste à la même place sur le sol de l’ascenseur.',
  },
];

/** « tu avances en ligne droite », « elle ne bouge pas »… */
const conjugue = (sujet: 'tu' | 'il' | 'elle', verbe: string) =>
  `${sujet} ${sujet === 'tu' ? verbe.replace(/^(ne bouge|avance|tourne)/, '$1s') : verbe}`;

const niveau2 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(POINTS_DE_VUE);
  const bon = conjugue(c.sujet, c.bon);
  const { answer, traps: tr } = choice(
    rng,
    bon,
    [FIXE, TOUT_DROIT, EN_ROND]
      .filter((x) => x !== c.bon)
      .map((x) => ({ label: conjugue(c.sujet, x), why: `Pas encore. ${c.why}` })),
  );
  return {
    prompt: c.q,
    answer,
    traps: tr,
    hint: 'Regarde le repère après « par rapport à ». Bouge-t-il avec l’objet ?',
    steps: [
      'Repère les mots après « par rapport à » : c’est le point de vue.',
      `Compare avec ce repère. ${c.why}`,
      `Choisis la réponse : **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const TEMPS = [
  { q: 'Un robot part à 9 h 10 et s’arrête à 9 h 35.', depart: 10, arrivee: 35 },
  { q: 'Un escargot mécanique part à 14 h 05 et s’arrête à 14 h 20.', depart: 5, arrivee: 20 },
  { q: 'Une voiture télécommandée part à 11 h 15 et s’arrête à 11 h 50.', depart: 15, arrivee: 50 },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const c = rng.pick(CAS);
    const mot = c.bon === DROITE ? 'rectiligne' : 'circulaire';
    const autre = c.bon === DROITE ? 'circulaire' : 'rectiligne';
    const { answer, traps: tr } = saisie(
      [mot, `mouvement ${mot}`, `un mouvement ${mot}`],
      [autre, `mouvement ${autre}`].map((x) => [x, `Pas encore. ${c.why}`] as const),
    );
    return {
      prompt: `${c.scene} Écris le bon mot : rectiligne ou circulaire ?`,
      answer,
      traps: tr,
      hint: 'Imagine le trait laissé par l’objet : droit ou rond ?',
      steps: [
        'Imagine le trait que l’objet laisse derrière lui.',
        `Regarde ce trait. ${c.why}`,
        `Écris le mot : **${mot}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (t === 1) {
    const x = rng.pick(TEMPS);
    const d = x.arrivee - x.depart;
    return {
      prompt: `${x.q} Calcule la durée du déplacement, en minutes.`,
      answer: num(d, 'min'),
      traps: traps(r(d), [
        [x.arrivee, 'Pas encore : c’est la minute d’arrivée. Enlève la minute de départ.'],
        [x.arrivee + x.depart, 'Pas encore : n’ajoute pas. La durée se trouve avec une soustraction.'],
      ]),
      hint: 'Compte le temps entre le départ et l’arrivée.',
      steps: [
        'Repère la minute de départ et la minute d’arrivée.',
        `Soustrais : ${x.arrivee} − ${x.depart}.`,
        `Écris la durée : **${d} min**.`,
      ],
      targetSeconds: 30,
    };
  }
  const conv = rng.pick([
    { v: 3, de: 'km', vers: 'm', k: 1000 },
    { v: 4, de: 'm', vers: 'cm', k: 100 },
    { v: 2, de: 'h', vers: 'min', k: 60 },
    { v: 5, de: 'min', vers: 's', k: 60 },
    { v: 7, de: 'km', vers: 'm', k: 1000 },
    { v: 6, de: 'm', vers: 'cm', k: 100 },
  ]);
  const bon = conv.v * conv.k;
  return {
    prompt: `Convertis : ${conv.v} ${conv.de} = ? ${conv.vers}`,
    answer: num(bon, conv.vers),
    traps: traps(r(bon), [
      [conv.v, `Pas encore : ${conv.v} ${conv.de} ne vaut pas ${conv.v} ${conv.vers}.`],
      [
        conv.v * (conv.k === 60 ? 100 : conv.k === 100 ? 1000 : 100),
        `Pas encore : 1 ${conv.de} vaut ${conv.k} ${conv.vers}.`,
      ],
    ]),
    hint: `Cherche combien de ${conv.vers} il y a dans 1 ${conv.de}.`,
    steps: [
      `Retiens : 1 ${conv.de} = ${conv.k} ${conv.vers}.`,
      `Multiplie : ${conv.v} × ${conv.k}.`,
      `Écris le résultat : **${bon} ${conv.vers}**.`,
    ],
    targetSeconds: 30,
  };
};

/** Conversions : grande unité, petite unité, nombre de petites dans une grande. */
const UNITES = [
  ['km', 'm', 1000],
  ['m', 'cm', 100],
  ['cm', 'mm', 10],
  ['h', 'min', 60],
  ['min', 's', 60],
] as const;

const ecrit = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = UNITES.map(([grande, petite, k]) => {
      const v = rng.int(2, 5);
      return [`${v} ${grande}`, `${ecrit(v * k)} ${petite}`] as const;
    });
    return {
      prompt: `Associe chaque mesure à la mesure égale : ${paires.map((p) => p[0]).join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Regarde les unités. Cherche combien de petites tiennent dans une grande.',
      steps: [
        'Repère l’unité de chaque mesure.',
        'Retiens : 1 km = 1 000 m, 1 m = 100 cm, 1 cm = 10 mm. Puis 1 h = 60 min, 1 min = 60 s.',
        'Multiplie, puis relie chaque mesure à la mesure **égale**.',
      ],
      targetSeconds: 60,
    };
  }
  const [grande, petite, k] = rng.pick(UNITES.filter((u) => u[2] !== 10));
  const v = rng.int(2, 4);
  const reste = k === 1000 ? rng.pick([200, 500]) : rng.pick([15, 20, 40]);
  const bon = v * k + reste;
  return {
    prompt: `Convertis en ${petite} : ${v} ${grande} ${reste} ${petite}.`,
    answer: num(bon, petite),
    traps: traps(r(bon), [
      [v + reste, `Pas encore : change d’abord les ${grande} en ${petite}, puis ajoute.`],
      [Number(`${v}${reste}`), `Pas encore : ne colle pas les nombres. 1 ${grande} vaut ${k} ${petite}.`],
      [v * k, `Pas encore : ajoute aussi les ${reste} ${petite} qui restent.`],
    ]),
    hint: 'Convertis d’abord la grande unité. Ajoute ensuite la petite.',
    steps: [
      `Convertis la grande unité : ${v} × ${k} = ${v * k}.`,
      `Ajoute ce qui reste : ${v * k} + ${reste}.`,
      `Écris le résultat : **${bon} ${petite}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const depart = rng.pick([40, 60, 80]);
  const longueur = rng.pick([200, 300, 400]);
  const arrivee = depart + longueur;
  const h0 = rng.pick([10, 14]);
  const m0 = rng.pick([5, 10, 20]);
  const duree = rng.pick([2, 3, 4]);
  const fig = {
    kind: 'document' as const,
    title: 'Un robot dans la classe',
    lines: [
      'Un robot roule en ligne droite sur le sol de la classe.',
      'Une gomme est posée sur lui et ne glisse pas.',
      `Il part de la marque ${depart} cm et s’arrête à la marque ${arrivee} cm.`,
      `Il part à ${h0} h ${String(m0).padStart(2, '0')} et s’arrête à ${h0} h ${String(m0 + duree).padStart(2, '0')}.`,
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    const metres = longueur / 100;
    return {
      prompt: 'Lis le texte. Calcule la distance parcourue par le robot, en mètres.',
      figure: fig,
      answer: num(metres, 'm'),
      traps: traps(r(metres), [
        [longueur, 'Pas encore : ce nombre est en centimètres. Convertis-le en mètres.'],
        [arrivee, 'Pas encore : c’est la marque d’arrivée. Enlève la marque de départ.'],
      ]),
      hint: 'Trouve d’abord la distance en cm. Change ensuite d’unité.',
      steps: [
        `Soustrais les marques : ${arrivee} − ${depart} = ${longueur} cm.`,
        'Rappelle-toi que 100 cm font 1 m.',
        `Écris la distance : **${metres} m**.`,
      ],
      targetSeconds: 50,
    };
  }
  if (t === 1) {
    const secondes = duree * 60;
    return {
      prompt: 'Lis le texte. Calcule la durée du déplacement du robot, en secondes.',
      figure: fig,
      answer: num(secondes, 's'),
      traps: traps(r(secondes), [
        [duree, 'Pas encore : c’est la durée en minutes. Convertis-la en secondes.'],
        [(m0 + duree) * 60, 'Pas encore : enlève d’abord la minute de départ.'],
      ]),
      hint: 'Trouve d’abord la durée en minutes. Change ensuite d’unité.',
      steps: [
        `Soustrais les minutes : ${m0 + duree} − ${m0} = ${duree} min.`,
        `Multiplie par 60 : ${duree} × 60.`,
        `Écris la durée : **${secondes} s**.`,
      ],
      targetSeconds: 50,
    };
  }
  const options = [FIXE, TOUT_DROIT, EN_ROND];
  const sens = rng.int(0, 1) === 0;
  const reperes = sens ? ['au robot', 'au sol'] : ['au sol', 'au robot'];
  return {
    prompt: 'Lis le texte. Complète ce que fait la gomme selon le point de vue.',
    figure: fig,
    answer: {
      kind: 'cloze',
      parts: [`Par rapport ${reperes[0]}, la gomme `, `. Par rapport ${reperes[1]}, la gomme `, '.'],
      blanks: [
        { mode: 'list', options, correct: sens ? 0 : 1 },
        { mode: 'list', options, correct: sens ? 1 : 0 },
      ],
    },
    hint: 'Pour chaque phrase, regarde si le repère bouge avec la gomme.',
    steps: [
      'Observe le robot : il emporte la gomme avec lui.',
      'Compare avec le robot : la gomme reste à la même place.',
      'Compare avec le sol : elle **avance en ligne droite**.',
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const mouvement: Skill = {
  id: 'pcm1-mouvement',
  title: 'Décrire un mouvement',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Décris un **mouvement** **par rapport à** un repère : c’est le **point de vue**.',
      'Il est **rectiligne** en ligne droite, ou **circulaire** en cercle.',
      'Mesure la **distance** et la **durée** : 1 km = 1 000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 h = 60 min, 1 min = 60 s.',
    ],
    source: `${PROGRAMME} : « Observer et identifier le mouvement rectiligne ou circulaire d’un objet, en précisant le point de vue » ; « Mesurer une distance lors du déplacement d’un objet » ; « Mesurer une durée, comme intervalle entre deux instants » ; « Effectuer des conversions d’unités de distance et de temps ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'Mesurer des distances et des durées, cela se travaille aussi avec les mathématiques.',
      source: PROGRAMME,
      citation:
        'En lien avec l’enseignement des mathématiques sont proposées des activités de mesure de distances, de durées',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
