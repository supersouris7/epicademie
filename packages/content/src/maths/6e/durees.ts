import { num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { AnswerSpec, QuestionDraft } from '../../types.ts';
import { bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, qcm } from './commun.ts';

/** Heures et minutes écrites « 2 h 05 » / « 45 min ». */
const hm = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, '0')}`;
};
// ——— Durées (lot ma-6e-n04 : 5 niveaux par notion) ———

const deux = (n: number) => String(n).padStart(2, '0');
/** Horaire de référence « 14 h 05 ». */
const heure = (min: number) => `${Math.floor(min / 60)} h ${deux(min % 60)}`;
/** Réponse à deux cases (heures et minutes, ou minutes et secondes). */
const deuxCases = (grand: number, uniteG: string, petit: number, uniteP: string): AnswerSpec => ({
  kind: 'cloze',
  parts: ['', ` ${uniteG} `, ` ${uniteP}`],
  blanks: [
    { mode: 'text', accepted: [String(grand)] },
    { mode: 'text', accepted: [...new Set([String(petit), deux(petit)])] },
  ],
});

const convertirDurees = cinqNiveaux(
  S(
    'm6-convertir-durees',
    'Convertir des durées',
    'Convertir des durées',
    [
      '1 jour = 24 h, 1 h = 60 min et 1 min = 60 s : les durées ne vont pas de 100 en 100.',
      'Un quart d’heure dure 15 min, une demi-heure 30 min et trois quarts d’heure 45 min.',
    ],
    (rng, level) => {
      if (level === 1) {
        const n = rng.int(2, 9);
        const [grand, petit] = rng.pick([
          ['h', 'min'],
          ['min', 's'],
        ] as const);
        const good = `${n * 60} ${petit}`;
        return {
          prompt: `Choisis la durée égale à ${n} ${grand}.`,
          ...qcm(rng, 3, good, [
            [`${n * 100} ${petit}`, 'Les durées se comptent par 60, pas par 100.'],
            [`${n * 30} ${petit}`, 'Tu as compté 30 à chaque fois : il en faut 60.'],
          ]),
          hint: `Rappelle-toi combien de ${petit} contient 1 ${grand}.`,
          steps: [`Retiens que 1 ${grand} = 60 ${petit}.`, `Multiplie 60 par ${n}.`, `Écris la durée : **${good}**.`],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const h = rng.int(1, 5);
        const m = rng.int(1, 11) * 5;
        const total = h * 60 + m;
        return {
          prompt: `Choisis la durée égale à ${h} h ${deux(m)} min.`,
          ...qcm(rng, 4, `${total} min`, [
            [`${h * 100 + m} min`, 'Une heure vaut 60 min, pas 100.'],
            [`${h + m} min`, 'Convertis les heures en minutes avant d’ajouter.'],
            [`${h * 60} min`, 'Tu as oublié les minutes restantes.'],
            [`${total + 60} min`, 'Tu as compté une heure de trop.'],
          ]),
          hint: 'Traite les heures à part, puis ajoute les minutes.',
          steps: [
            `Convertis les heures : ${h} × 60 = ${h * 60} min.`,
            `Ajoute les ${m} min.`,
            `Écris le total : **${total} min**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const [grand, petit, nomPetit] = rng.pick([
          ['h', 'min', 'minutes'],
          ['min', 's', 'secondes'],
        ] as const);
        const n = rng.int(2, 8);
        const m = rng.int(3, 58);
        const total = n * 60 + m;
        return {
          prompt: `Convertis ${n} ${grand} ${m} ${petit} en ${nomPetit}.`,
          answer: num(total, petit),
          traps: traps(r(total), [
            [n * 100 + m, 'Chaque grande unité vaut 60 petites, pas 100.'],
            [n * 60, 'Ajoute aussi ce qui restait après la grande unité.'],
          ]),
          hint: 'Convertis la grande unité, puis ajoute le reste.',
          steps: [
            `Convertis : ${n} ${grand} = ${n * 60} ${petit}.`,
            `Ajoute le reste : ${n * 60} + ${m}.`,
            `Écris le total : **${total} ${petit}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 0) {
          const total = rng.int(2, 5) * 60 + rng.int(1, 59);
          const [h, m] = [Math.floor(total / 60), total % 60];
          return {
            prompt: `Convertis ${total} min en heures et minutes.`,
            answer: deuxCases(h, 'h', m, 'min'),
            hint: 'Cherche combien d’heures entières contient ce nombre de minutes.',
            steps: [
              `Cherche les paquets de 60 : ${h} × 60 = ${h * 60}.`,
              `Calcule le reste : ${total} − ${h * 60} = ${m}.`,
              `Écris la durée : **${h} h ${m} min**.`,
            ],
            targetSeconds: 45,
          };
        }
        const n = rng.int(1, 6);
        const part = rng.pick([
          { dec: '25', min: 15 },
          { dec: '5', min: 30 },
          { dec: '75', min: 45 },
        ]);
        const total = n * 60 + part.min;
        return {
          prompt: `Convertis ${n},${part.dec} h en minutes.`,
          answer: num(total, 'min'),
          traps: traps(r(total), [
            [n * 60 + Number(part.dec), `0,${part.dec} h est une fraction d’heure, pas ${part.dec} min.`],
            [n * 100 + Number(part.dec.padEnd(2, '0')), 'Une heure vaut 60 min, pas 100.'],
          ]),
          hint: 'La partie après la virgule est une fraction d’une heure de 60 min.',
          steps: [
            `Convertis les heures entières : ${n} × 60 = ${n * 60} min.`,
            `Calcule la partie décimale : 0,${part.dec} × 60 = ${part.min} min.`,
            `Additionne : **${total} min**.`,
          ],
          targetSeconds: 45,
        };
      }
      const activite = rng.pick([
        'un tour de piste',
        'une chanson',
        'une vidéo de sciences',
        'un morceau de piano',
        'un relais de natation',
      ]);
      const fois = rng.int(3, 6);
      const min = rng.int(1, 3);
      let s = rng.int(4, 11) * 5;
      // Il doit rester des secondes, et les secondes doivent former au moins une minute.
      while ((fois * s) % 60 === 0) s = rng.int(4, 11) * 5;
      const total = fois * (min * 60 + s);
      const [m, reste] = [Math.floor(total / 60), total % 60];
      return {
        prompt: `${rng.pick(NAMES)} enchaîne ${fois} fois ${activite} de ${min} min ${s} s. Écris la durée totale en minutes et secondes.`,
        answer: deuxCases(m, 'min', reste, 's'),
        hint: 'Calcule les secondes à part : au-delà de 60, elles forment des minutes.',
        steps: [
          `Multiplie : ${fois} × ${min} min = ${fois * min} min, et ${fois} × ${s} s = ${fois * s} s.`,
          `Transforme les secondes : ${fois * s} s = ${Math.floor((fois * s) / 60)} min ${(fois * s) % 60} s.`,
          `Additionne les minutes : **${m} min ${reste} s**.`,
        ],
        targetSeconds: 75,
      };
    },
    { mental: true },
  ),
);

/** Bulle guidée : ajouter des minutes (moins d’une heure) à un horaire. */
const ajouterMinutes = (de: number, min: number) => {
  const avant = 60 - (de % 60);
  return min > avant
    ? `Ajoute les ${min} min : ${avant} min jusqu’à ${Math.floor(de / 60) + 1} h, puis ${min - avant} min.`
    : `Ajoute les ${min} min à ${heure(de)}.`;
};
/** Bulle guidée : retirer des minutes (moins d’une heure) à un horaire. */
const retirerMinutes = (de: number, min: number) => {
  const apres = de % 60;
  return apres > 0 && min > apres
    ? `Enlève les ${min} min : ${apres} min jusqu’à ${Math.floor(de / 60)} h, puis ${min - apres} min.`
    : `Enlève les ${min} min à ${heure(de)}.`;
};

/** Variantes acceptées pour un horaire écrit au clavier (la première est la référence). */
const clockAnswers = (min: number) => {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const heures = [...new Set([String(h), deux(h)])];
  const forms = heures.flatMap((x) => [
    ...[...new Set([deux(m), String(m)])].flatMap((y) => [
      `${x} h ${y}`,
      `${x}h${y}`,
      `${x} h ${y} min`,
      `${x}h${y}min`,
      `${x} h${y}`,
      `${x}h ${y}`,
    ]),
    `${x}:${deux(m)}`,
    ...(m === 0 ? [`${x} h`, `${x}h`] : []),
  ]);
  return [...new Set(forms)];
};

/** Réponse « horaire » avec ses erreurs typiques (jamais égales à une écriture juste). */
const horaire = (min: number, faux: readonly (readonly [string, string])[]) => {
  const accepted = clockAnswers(min);
  return {
    answer: { kind: 'text', accepted } as const,
    traps: faux.filter(([text]) => !accepted.includes(text)).map(([text, why]) => ({ text, why })),
  };
};

const calculerHoraires = cinqNiveaux(
  S(
    'm6-horaires',
    'Calculer un horaire ou une durée',
    'Effectuer des calculs sur des horaires et des durées',
    [
      'Un **horaire** dit quand ; une **durée** dit combien de temps.',
      'Passe par l’heure ronde : de 9 h 50 à 10 h 15, compte 10 min puis 15 min.',
    ],
    (rng, level) => {
      const depart = (minMin: number, maxMin: number, heureMin = 7) =>
        rng.int(heureMin, 18) * 60 + rng.int(minMin, maxMin) * 5;
      const qui = rng.pick([
        'Le cours de judo',
        'La séance de lecture',
        'L’atelier théâtre',
        'Le match',
        'La répétition',
      ]);
      if (level === 1) {
        const debut = depart(1, 5);
        const dur = rng.int(3, 11 - (debut % 60) / 5) * 5;
        const fin = debut + dur;
        const good = heure(fin);
        return {
          prompt: `${qui} commence à ${heure(debut)} et dure ${dur} min. Choisis l’heure de fin.`,
          ...qcm(rng, 3, good, [
            [heure(fin + 60), 'La durée est plus courte qu’une heure : l’heure ne change pas ici.'],
            [heure(debut - dur), 'On cherche la fin : ajoute la durée au début.'],
          ]),
          hint: 'Ajoute les minutes de la durée aux minutes du début.',
          steps: [
            `Garde l’heure : ${Math.floor(debut / 60)} h.`,
            `Ajoute les minutes : ${debut % 60} + ${dur} = ${fin % 60}.`,
            `Lis l’heure de fin : **${good}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const debut = depart(7, 11);
        const m = debut % 60;
        const dur = rng.int((65 - m) / 5, 11) * 5;
        const fin = debut + dur;
        const h = Math.floor(debut / 60);
        const good = heure(fin);
        return {
          prompt: `${qui} commence à ${heure(debut)} et dure ${dur} min. Choisis l’heure de fin.`,
          ...qcm(rng, 4, good, [
            [`${h} h ${m + dur}`, 'Après 59 minutes, on passe à l’heure suivante.'],
            [heure(fin - 60), 'Tu as oublié de changer d’heure.'],
            [heure(fin + 60), 'Tu as ajouté une heure de trop.'],
            [heure(debut - dur), 'On cherche la fin : avance au lieu de reculer.'],
          ]),
          hint: 'Avance d’abord jusqu’à l’heure ronde.',
          steps: [
            `Avance jusqu’à ${h + 1} h : il faut ${60 - m} min.`,
            `Calcule ce qui reste : ${dur} − ${60 - m} = ${dur - (60 - m)} min.`,
            `Ajoute ce reste à ${h + 1} h : **${good}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 3) {
        const debut = depart(1, 11);
        const dur = rng.int(1, 2) * 60 + rng.int(1, 11) * 5;
        const fin = debut + dur;
        const h = Math.floor(dur / 60);
        const apres = debut + h * 60;
        const trajet = rng.pick(['en car', 'en train', 'en bateau', 'à vélo']);
        return {
          prompt: `Un voyage ${trajet} commence à ${heure(debut)} et dure ${h} h ${deux(dur % 60)} min. Écris l’heure d’arrivée.`,
          ...horaire(fin, [
            [
              `${Math.floor(debut / 60) + h} h ${deux((debut % 60) + (dur % 60))}`,
              'Après 59 minutes, passe à l’heure suivante.',
            ],
            [heure(fin - 60), 'Vérifie les heures : il en manque une.'],
            [heure(apres), 'Il reste les minutes de la durée à ajouter.'],
          ]),
          hint: 'Ajoute d’abord les heures, puis les minutes.',
          steps: [
            `Ajoute les heures : ${heure(debut)} + ${h} h = ${heure(apres)}.`,
            ajouterMinutes(apres, dur % 60),
            `Écris l’arrivée : **${heure(fin)}**.`,
          ],
          targetSeconds: 45,
        };
      }
      if (level === 4) {
        const debut = depart(7, 11, 10);
        let dur = rng.int(15, 35) * 5;
        // Jamais « 2 h 00 min » : il doit rester des minutes à retirer.
        while (dur % 60 === 0) dur = rng.int(15, 35) * 5;
        const fin = debut + dur;
        const ronde = Math.ceil(debut / 60) * 60;
        if (rng.int(0, 1) === 0) {
          const naif = Math.floor(fin / 60) * 100 + (fin % 60) - Math.floor(debut / 60) * 100 - (debut % 60);
          return {
            prompt: `Un film commence à ${heure(debut)} et finit à ${heure(fin)}. Calcule sa durée en minutes.`,
            answer: num(dur, 'min'),
            traps: traps(r(dur), [
              [naif, 'Une heure vaut 60 min : ne soustrais pas comme des nombres décimaux.'],
              [dur + 60, 'Tu as compté une heure de trop.'],
            ]),
            hint: 'Compte par bonds en passant par des heures rondes.',
            steps: [
              `Avance de ${heure(debut)} à ${heure(ronde)} : ${ronde - debut} min.`,
              `Continue de ${heure(ronde)} à ${heure(fin)} : ${fin - ronde} min.`,
              `Additionne les deux bonds : **${dur} min**.`,
            ],
            targetSeconds: 60,
          };
        }
        return {
          prompt: `Un spectacle dure ${Math.floor(dur / 60)} h ${deux(dur % 60)} min et finit à ${heure(fin)}. Écris l’heure de début.`,
          ...horaire(debut, [
            [heure(fin + dur), 'Le début est avant la fin : recule au lieu d’avancer.'],
            [heure(debut + 60), 'Vérifie les heures : tu as reculé d’une heure de moins.'],
          ]),
          hint: 'Recule depuis la fin : les heures, puis les minutes.',
          steps: [
            `Recule de ${Math.floor(dur / 60)} h depuis ${heure(fin)}.`,
            retirerMinutes(fin - Math.floor(dur / 60) * 60, dur % 60),
            `Écris le début : **${heure(debut)}**.`,
          ],
          targetSeconds: 60,
        };
      }
      const rendezVous = rng.int(9, 18) * 60 + rng.int(0, 3) * 15;
      const trajet = rng.int(5, 9) * 5;
      const prepa = rng.int(4, 9) * 5;
      const depuis = rendezVous - trajet - prepa;
      const lieu = rng.pick(['à la piscine', 'à la médiathèque', 'à la gare', 'au gymnase', 'au musée']);
      return {
        prompt: `${rng.pick(NAMES)} doit être ${lieu} à ${heure(rendezVous)}. Il faut ${prepa} min pour se préparer puis ${trajet} min de trajet. À quelle heure faut-il commencer à se préparer, au plus tard ?`,
        ...horaire(depuis, [
          [heure(rendezVous - trajet), 'Tu as oublié le temps de préparation.'],
          [heure(rendezVous + trajet + prepa), 'Il faut être prêt avant le rendez-vous : recule.'],
        ]),
        hint: 'Pars de l’heure du rendez-vous et remonte le temps.',
        steps: [
          `Additionne les deux durées : ${prepa} + ${trajet} = ${prepa + trajet} min.`,
          `Recule de ${prepa + trajet} min depuis ${heure(rendezVous)}.`,
          `Écris l’heure de début : **${heure(depuis)}**.`,
        ],
        targetSeconds: 75,
      };
    },
  ),
);

/** Faits à connaître (programme : jour, heure, minute, seconde, année bissextile ou non, siècle, millénaire). */
const FAITS = [
  {
    q: 'd’heures dans un jour',
    indice: 'Imagine une horloge et suis sa petite aiguille toute une journée.',
    rappel: 'Compte deux tours de 12 heures sur l’horloge.',
    good: 24,
    faux: [12, 60],
    u: 'h',
    why: 'Un jour contient 24 h : le jour et la nuit.',
  },
  {
    q: 'de minutes dans une heure',
    indice: 'Imagine le tour complet de la grande aiguille.',
    rappel: 'Compte sur le cadran 12 fois 5 minutes.',
    good: 60,
    faux: [100, 24],
    u: 'min',
    why: 'Une heure contient 60 min : on ne compte pas par 100.',
  },
  {
    q: 'de secondes dans une minute',
    indice: 'Imagine le tour complet de l’aiguille des secondes.',
    rappel: 'Compte sur le cadran 12 fois 5 secondes.',
    good: 60,
    faux: [100, 24],
    u: 's',
    why: 'Une minute contient 60 s : on ne compte pas par 100.',
  },
  {
    q: 'de jours dans une année non bissextile',
    indice: 'Pense aux douze mois du calendrier, avec un février court.',
    rappel: 'Additionne 7 mois de 31 jours, 4 de 30 et février de 28.',
    good: 365,
    faux: [366, 360],
    u: 'jours',
    why: 'Sans jour en plus, une année compte 365 jours.',
  },
  {
    q: 'de jours dans une année bissextile',
    indice: 'Pense à ce qui change en février ces années-là.',
    rappel: 'Pars de 365 jours et ajoute le 29 février.',
    good: 366,
    faux: [365, 364],
    u: 'jours',
    why: 'Une année bissextile a un jour de plus que 365.',
  },
  {
    q: 'd’années dans un siècle',
    indice: 'Compare le siècle avec le millénaire, qui est plus long.',
    rappel: 'Compte dix fois dix ans.',
    good: 100,
    faux: [10, 1000],
    u: 'ans',
    why: 'Un siècle, c’est cent ans.',
  },
  {
    q: 'd’années dans un millénaire',
    indice: 'Pense qu’un millénaire réunit plusieurs siècles.',
    rappel: 'Compte dix siècles de cent ans.',
    good: 1000,
    faux: [100, 10000],
    u: 'ans',
    why: 'Un millénaire, c’est mille ans.',
  },
] as const;

/** Niveau 5 : jours, siècles et millénaires en situation. */
function dureeEnSituation(rng: Rng): QuestionDraft {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const siecles = rng.int(2, 6);
    const annee = 2026 - siecles * 100 - rng.int(5, 90);
    const quoi = rng.pick(['Un pont', 'Une église', 'Un moulin', 'Une halle', 'Une fontaine']);
    return {
      prompt: `${quoi} date de ${annee}. En 2026, combien de siècles entiers se sont écoulés depuis ?`,
      answer: num(siecles),
      traps: traps(r(siecles), [
        [2026 - annee, 'Ce nombre est en années. On demande des siècles entiers.'],
        [siecles + 1, 'Le dernier siècle n’est pas terminé : ne le compte pas.'],
      ]),
      hint: 'Calcule d’abord le nombre d’années écoulées.',
      steps: [
        `Soustrais les deux dates : 2026 − ${annee} = ${2026 - annee} ans.`,
        `Cherche les paquets de 100 ans : ${siecles} paquets entiers.`,
        `Réponds : **${siecles}** siècles entiers.`,
      ],
      targetSeconds: 60,
    };
  }
  if (kind === 1) {
    const bissextile = rng.int(0, 1) === 0;
    const jours = bissextile ? 366 : 365;
    const par = rng.int(2, 9);
    const qui = rng.pick(NAMES);
    const [verbe, quoi] = rng.pick([
      ['lit', 'pages'],
      ['fait', 'minutes d’exercice'],
      ['apprend', 'mots d’anglais'],
      ['nage', 'longueurs de bassin'],
    ] as const);
    return {
      prompt: `${qui} ${verbe} ${par} ${quoi} chaque jour d’une année ${bissextile ? '' : 'non '}bissextile. Calcule le total sur l’année.`,
      answer: num(par * jours),
      traps: traps(r(par * jours), [
        [par * (bissextile ? 365 : 366), 'Vérifie le nombre de jours de cette année.'],
        [par * 12, 'On compte chaque jour, pas chaque mois.'],
      ]),
      hint: 'Trouve d’abord le nombre de jours de cette année.',
      steps: [
        `Retiens le nombre de jours de cette année : ${jours}.`,
        `Multiplie par ${par} : ${par} × ${jours}.`,
        `Écris le total : **${fmt(par * jours)}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const millenaires = rng.int(1, 3);
  const siecles = rng.int(2, 9);
  const total = millenaires * 1000 + siecles * 100;
  const objet = rng.pick(['Une poterie', 'Une statuette', 'Une pièce de monnaie', 'Une épée ancienne']);
  return {
    prompt: `${objet} est vieille de ${millenaires} millénaire${millenaires > 1 ? 's' : ''} et ${siecles} siècles. Écris son âge en années.`,
    answer: num(total, 'ans'),
    traps: traps(r(total), [
      [millenaires * 100 + siecles * 10, 'Un siècle vaut 100 ans et un millénaire 1 000 ans.'],
      [(millenaires + siecles) * 100, 'Un millénaire vaut 1 000 ans, pas 100.'],
    ]),
    hint: 'Convertis chaque unité en années avant d’additionner.',
    steps: [
      `Convertis les millénaires : ${millenaires} × ${fmt(1000)} = ${fmt(millenaires * 1000)} ans.`,
      `Convertis les siècles : ${siecles} × 100 = ${siecles * 100} ans.`,
      `Additionne : **${fmt(total)} ans**.`,
    ],
    targetSeconds: 45,
  };
}

const problemesDurees = cinqNiveaux(
  S(
    'm6-problemes-durees',
    'Jours, années, siècles',
    'Résoudre des problèmes impliquant des horaires et des durées',
    [
      'Une année compte 365 jours, ou 366 si c’est une année **bissextile**.',
      'Un **siècle** dure 100 ans et un **millénaire** dure 1 000 ans.',
    ],
    (rng, level) => {
      if (level === 1) {
        const f = rng.pick(FAITS);
        const good = `${fmt(f.good)} ${f.u}`;
        return {
          prompt: `Choisis le nombre ${f.q}.`,
          ...qcm(
            rng,
            3,
            good,
            f.faux.map((v) => [`${fmt(v)} ${f.u}`, f.why] as const),
          ),
          hint: f.indice,
          steps: [`Repère ce qu’on demande : le nombre ${f.q}.`, f.rappel, `Réponds : **${good}**.`],
          targetSeconds: 12,
        };
      }
      const UNITS = [
        { nom: 'siècles', vaut: 100, en: 'ans' },
        { nom: 'millénaires', vaut: 1000, en: 'ans' },
        { nom: 'jours', vaut: 24, en: 'h' },
        { nom: 'semaines', vaut: 7, en: 'jours' },
      ] as const;
      if (level === 2) {
        const u = rng.pick(UNITS);
        const n = rng.int(2, 9);
        const good = `${fmt(n * u.vaut)} ${u.en}`;
        return {
          prompt: `Choisis la durée égale à ${n} ${u.nom}.`,
          ...qcm(rng, 4, good, [
            [`${fmt(n * u.vaut * 10)} ${u.en}`, 'Ton résultat est dix fois trop grand.'],
            [`${fmt(n + u.vaut)} ${u.en}`, 'Répète la même durée : multiplie.'],
            [`${fmt(u.vaut)} ${u.en}`, `Tu as la valeur d’une seule unité : répète-la ${n} fois.`],
            [`${fmt((n * u.vaut) / 2)} ${u.en}`, 'Ton résultat est deux fois trop petit.'],
          ]),
          hint: 'Cherche la valeur d’une seule unité, puis répète-la.',
          steps: [
            `Cherche la valeur d’une unité : ${fmt(u.vaut)} ${u.en}.`,
            `Multiplie par ${n}.`,
            `Écris la durée : **${good}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const u = rng.pick(UNITS);
        const n = rng.int(3, 25);
        const m = rng.int(1, u.vaut === 7 ? 6 : u.vaut === 24 ? 23 : 99);
        const total = n * u.vaut + m;
        const reste = u.en === 'ans' ? 'ans' : u.en;
        return {
          prompt: `Écris en ${reste === 'h' ? 'heures' : reste === 'ans' ? 'années' : 'jours'} : ${n} ${u.nom} et ${m} ${reste}.`,
          answer: num(total, u.en),
          traps: traps(r(total), [
            [n * u.vaut, 'Ajoute aussi le reste donné dans l’énoncé.'],
            [n + m, 'Convertis d’abord la grande unité.'],
          ]),
          hint: 'Convertis la grande unité, puis ajoute le reste.',
          steps: [
            `Convertis : ${n} × ${fmt(u.vaut)} = ${fmt(n * u.vaut)}.`,
            `Ajoute le reste : ${fmt(n * u.vaut)} + ${m}.`,
            `Écris le total : **${fmt(total)} ${u.en}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 0) {
          const u = rng.pick(UNITS);
          const n = rng.int(3, 30);
          const total = n * u.vaut;
          return {
            prompt: `Écris le nombre de ${u.nom} dans ${fmt(total)} ${u.en === 'h' ? 'heures' : u.en === 'ans' ? 'années' : 'jours'}.`,
            answer: num(n),
            traps: traps(r(n), [
              [total * u.vaut, 'On passe à une unité plus grande : divise.'],
              [total - u.vaut, 'Cherche combien de paquets égaux il y a : divise.'],
            ]),
            hint: 'Demande-toi combien de fois la grande unité tient dans la durée.',
            steps: [
              `Rappelle-toi la valeur d’une unité : ${fmt(u.vaut)}.`,
              `Divise : ${fmt(total)} ÷ ${fmt(u.vaut)} = ${n}.`,
              `Réponds : **${n}** ${u.nom}.`,
            ],
            targetSeconds: 35,
          };
        }
        // Années qui se suivent : une bissextile sur 2 à 4 ans, deux sur 5 à 7 ans.
        const bissextiles = rng.int(1, 2);
        const ordinaires = (bissextiles === 1 ? rng.int(2, 4) : rng.int(5, 7)) - bissextiles;
        const total = ordinaires * 365 + bissextiles * 366;
        return {
          prompt: `Calcule le nombre de jours de ${ordinaires + bissextiles} années qui se suivent, dont ${bissextiles} bissextile${bissextiles > 1 ? 's' : ''}.`,
          answer: num(total, 'jours'),
          traps: traps(r(total), [
            [(ordinaires + bissextiles) * 365, 'Une année bissextile compte un jour de plus.'],
            [(ordinaires + bissextiles) * 366, 'Seules les années bissextiles ont 366 jours.'],
          ]),
          hint: 'Sépare les deux sortes d’années.',
          steps: [
            `Compte les autres années : ${ordinaires} × 365 = ${fmt(ordinaires * 365)}.`,
            `Compte les années bissextiles : ${bissextiles} × 366 = ${bissextiles * 366}.`,
            `Additionne : **${fmt(total)} jours**.`,
          ],
          targetSeconds: 60,
        };
      }
      return dureeEnSituation(rng);
    },
    { mental: true },
  ),
);

export const durees = C(
  'm6-durees',
  'grandeurs',
  'Horaires et durées',
  [convertirDurees, calculerHoraires, problemesDurees],
  bossOf(
    [
      S(
        'm6-boss-durees-entrainement',
        'Problème : l’entraînement',
        'Résoudre des problèmes impliquant des horaires et des durées',
        ['Total = durée d’une séance × nombre de séances, puis on convertit en heures et minutes.'],
        (rng) => {
          const per = rng.pick([45, 50, 75, 90]);
          const n = rng.int(2, 5);
          const total = per * n;
          return {
            prompt: `${rng.pick(NAMES)} s’entraîne ${n} fois par semaine, ${per} min à chaque fois. Combien de minutes par semaine ?`,
            answer: num(total, 'min'),
            traps: traps(r(total), [[per + n, 'C’est une multiplication : la même durée plusieurs fois.']]),
            hint: `${per} min, ${n} fois.`,
            steps: [`${per} × ${n} = ${total} min.`, `Soit ${hm(total)} : **${total} min**.`],
            targetSeconds: 35,
          };
        },
      ),
      S(
        'm6-boss-durees-train',
        'Problème : le train',
        'Effectuer des calculs sur des horaires et des durées',
        ['Pour une durée qui passe une heure ronde : compte jusqu’à l’heure ronde, puis le reste.'],
        (rng) => {
          const dep = rng.int(8, 16) * 60 + rng.int(7, 11) * 5;
          const dur = rng.int(5, 20) * 5 + 60;
          const arr = dep + dur;
          return {
            prompt: `Un train part à ${hm(dep)} et arrive à ${hm(arr)}. Combien de minutes dure le trajet ?`,
            answer: num(dur, 'min'),
            traps: traps(r(dur), [
              [
                Math.floor(arr / 60) * 100 + (arr % 60) - Math.floor(dep / 60) * 100 - (dep % 60),
                'Une heure, c’est 60 min, pas 100.',
              ],
            ]),
            hint: `De ${hm(dep)} à ${hm(Math.ceil(dep / 60) * 60)}, puis jusqu’à ${hm(arr)}.`,
            steps: [
              `De ${hm(dep)} à ${hm(Math.ceil(dep / 60) * 60)} : ${Math.ceil(dep / 60) * 60 - dep} min. Puis jusqu’à ${hm(arr)} : ${arr - Math.ceil(dep / 60) * 60} min.`,
              `En tout : **${dur} min** (${hm(dur)}).`,
            ],
            targetSeconds: 50,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-durees-piege',
        'Piège : 1,5 h',
        'Convertir des durées',
        ['1,5 h, c’est 1 h et une **demi**-heure : 1 h 30, pas 1 h 50 !'],
        (rng) => {
          const h = rng.int(1, 4);
          return {
            prompt: `Combien de minutes dans ${h},5 h ?`,
            answer: num(h * 60 + 30, 'min'),
            traps: traps(r(h * 60 + 30), [
              [h * 60 + 50, '0,5 h, c’est une demi-heure : 30 min.'],
              [h * 100 + 50, '1 h = 60 min, et 0,5 h = 30 min.'],
            ]),
            hint: '0,5 h, c’est la moitié d’une heure.',
            steps: [`${h} h = ${h * 60} min et 0,5 h = 30 min.`, `${h * 60} + 30 = **${h * 60 + 30} min**.`],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
